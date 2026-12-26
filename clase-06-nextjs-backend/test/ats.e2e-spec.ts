import type { INestApplication } from '@nestjs/common';
import { getConnectionToken } from '@nestjs/mongoose';
import { Test } from '@nestjs/testing';
import type { Connection } from 'mongoose';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';

const UNKNOWN_ID = 'ffffffffffffffffffffffff';

describe('ATS (e2e)', () => {
  let app: INestApplication<App>;
  const http = () => request(app.getHttpServer());

  const createCandidate = async (email: string): Promise<string> => {
    const { body } = await http()
      .post('/candidates')
      .send({
        firstName: 'Ana',
        lastName: 'Torres',
        email,
        skills: ['React'],
      })
      .expect(201);
    return body.id;
  };

  const createJob = async (): Promise<string> => {
    const { body } = await http()
      .post('/jobs')
      .send({
        title: 'Backend',
        description: 'APIs',
        company: 'Demo',
        location: 'Lima',
        workMode: 'remote',
      })
      .expect(201);
    return body.id;
  };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  beforeEach(async () => {
    const connection = app.get<Connection>(getConnectionToken());
    if (!connection.name.startsWith('ats_e2e')) {
      throw new Error(`"${connection.name}" is not a test database`);
    }
    await Promise.all(
      Object.values(connection.collections).map((c) => c.deleteMany({})),
    );
  });

  afterAll(async () => {
    await app?.close();
  });

  it('candidate CRUD', async () => {
    const id = await createCandidate('Ana@Example.com');

    const { body } = await http().get(`/candidates/${id}`).expect(200);
    expect(body).toMatchObject({ id, email: 'ana@example.com' });
    expect(body).not.toHaveProperty('_id');

    const { body: updated } = await http()
      .patch(`/candidates/${id}`)
      .send({ firstName: 'Ana Maria' })
      .expect(200);
    expect(updated).toMatchObject({
      firstName: 'Ana Maria',
      lastName: 'Torres',
      skills: ['React'],
    });

    await http().delete(`/candidates/${id}`).expect(204);
    await http().get(`/candidates/${id}`).expect(404);
    await http().delete(`/candidates/${id}`).expect(404);
  });

  it('rejects duplicate emails on create and update', async () => {
    await createCandidate('a@example.com');
    const other = await createCandidate('b@example.com');
    await http()
      .post('/candidates')
      .send({ firstName: 'X', lastName: 'Y', email: 'A@example.com' })
      .expect(409);
    await http()
      .patch(`/candidates/${other}`)
      .send({ email: 'a@example.com' })
      .expect(409);
  });

  it('answers 400 to invalid data', async () => {
    const id = await createCandidate('a@example.com');
    await http().post('/candidates').send({ firstName: 'X' }).expect(400);
    await http().patch(`/candidates/${id}`).send({}).expect(400);
    await http()
      .patch(`/candidates/${id}`)
      .send({ firstName: null })
      .expect(400);
    await http().get('/candidates/abc').expect(400);
    await http().get('/jobs?status=other').expect(400);
  });

  it('paginates without repeating or skipping results', async () => {
    const ids = [
      await createCandidate('a@example.com'),
      await createCandidate('b@example.com'),
      await createCandidate('c@example.com'),
    ];
    const { body: p1 } = await http().get('/candidates?limit=2').expect(200);
    const { body: p2 } = await http()
      .get(`/candidates?limit=2&cursor=${p1.nextCursor}`)
      .expect(200);
    const seen = [...p1.items, ...p2.items].map((p: { id: string }) => p.id);
    expect(seen).toEqual(ids.toReversed());
    expect(p2.nextCursor).toBeNull();
  });

  it('publishes, edits, closes and deletes jobs', async () => {
    const id = await createJob();
    await http().post(`/jobs/${id}/close`).expect(409);

    const { body } = await http().post(`/jobs/${id}/publish`).expect(200);
    expect(body.status).toBe('published');
    expect(body.publishedAt).toEqual(expect.any(String));
    await http().post(`/jobs/${id}/publish`).expect(409);

    // The status cannot be changed through the generic PATCH.
    const { body: updated } = await http()
      .patch(`/jobs/${id}`)
      .send({ title: 'Backend Sr.', status: 'draft' })
      .expect(200);
    expect(updated).toMatchObject({
      title: 'Backend Sr.',
      status: 'published',
    });

    const { body: list } = await http()
      .get('/jobs?status=published')
      .expect(200);
    expect(list.items).toHaveLength(1);

    await http().post(`/jobs/${id}/close`).expect(200);
    await http().delete(`/jobs/${id}`).expect(204);
    await http().post(`/jobs/${id}/publish`).expect(404);
  });

  it('only allows applying to published jobs', async () => {
    const candidateId = await createCandidate('a@example.com');
    const jobId = await createJob();
    const apply = (dto: object) => http().post('/applications').send(dto);

    await apply({ candidateId, jobId }).expect(409);
    await apply({ candidateId, jobId: UNKNOWN_ID }).expect(404);
    await http().post(`/jobs/${jobId}/publish`).expect(200);
    await apply({ candidateId: UNKNOWN_ID, jobId }).expect(404);
    await apply({ candidateId, jobId }).expect(201);
    await http().post(`/jobs/${jobId}/close`).expect(200);
    const other = await createCandidate('b@example.com');
    await apply({ candidateId: other, jobId }).expect(409);
  });

  it('accepts one application per job even when requests are concurrent', async () => {
    const candidateId = await createCandidate('a@example.com');
    const jobId = await createJob();
    await http().post(`/jobs/${jobId}/publish`).expect(200);

    const responses = await Promise.all(
      Array.from({ length: 5 }, () =>
        http().post('/applications').send({ candidateId, jobId }),
      ),
    );
    expect(responses.map((r) => r.status).toSorted((a, b) => a - b)).toEqual([
      201, 409, 409, 409, 409,
    ]);
  });

  it('manages the application and protects its references', async () => {
    const candidateId = await createCandidate('a@example.com');
    const jobId = await createJob();
    await http().post(`/jobs/${jobId}/publish`).expect(200);
    const { body } = await http()
      .post('/applications')
      .send({ candidateId, jobId, message: 'Hello' })
      .expect(201);
    expect(body).toMatchObject({
      status: 'received',
      candidate: { id: candidateId, email: 'a@example.com' },
      job: { id: jobId, title: 'Backend' },
    });

    const { body: list } = await http()
      .get(`/applications?jobId=${jobId}&candidateId=${candidateId}`)
      .expect(200);
    expect(list.items).toHaveLength(1);

    const { body: updated } = await http()
      .patch(`/applications/${body.id}/status`)
      .send({ status: 'interview' })
      .expect(200);
    expect(updated.status).toBe('interview');
    await http()
      .patch(`/applications/${body.id}/status`)
      .send({ status: 'other' })
      .expect(400);

    await http().delete(`/candidates/${candidateId}`).expect(409);
    await http().delete(`/jobs/${jobId}`).expect(409);
    await http().delete(`/applications/${body.id}`).expect(204);
    await http().delete(`/candidates/${candidateId}`).expect(204);
    await http().delete(`/jobs/${jobId}`).expect(204);
  });
});
