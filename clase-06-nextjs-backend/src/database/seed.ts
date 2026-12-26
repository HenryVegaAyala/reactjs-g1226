import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { getModelToken } from '@nestjs/mongoose';
import type { Model } from 'mongoose';
import { AppModule } from '../app.module.js';
import { Job } from '../jobs/job.schema.js';
import { Application } from '../applications/application.schema.js';
import { Candidate } from '../candidates/candidate.schema.js';
import * as data from './seed-data.js';

/**
 * Initial data. Only creates what is missing: it can be run again without duplicates,
 * and it never deletes or overwrites existing documents.
 */
const logger = new Logger('Seed');
const app = await NestFactory.createApplicationContext(AppModule, {
  logger: ['error', 'warn', 'log'],
});

try {
  const options = { strict: false };
  const candidates = app.get<Model<Candidate>>(
    getModelToken(Candidate.name),
    options,
  );
  const jobs = app.get<Model<Job>>(getModelToken(Job.name), options);
  const applications = app.get<Model<Application>>(
    getModelToken(Application.name),
    options,
  );
  const created = { candidates: 0, jobs: 0, applications: 0 };

  for (const item of data.candidates) {
    if (await candidates.exists({ email: item.email })) continue;
    await candidates.create(item);
    created.candidates++;
  }

  for (const item of data.jobs) {
    if (await jobs.exists({ _id: item._id })) continue;
    await jobs.create(item);
    created.jobs++;
  }

  for (const { email, jobId, ...item } of data.applications) {
    const candidate = await candidates.findOne({ email }).orFail();
    const job = await jobs.findById(jobId).orFail();
    const references = { candidate: candidate._id, job: job._id };
    if (await applications.exists(references)) continue;
    await applications.create({ ...item, ...references });
    created.applications++;
  }

  logger.log(
    `Created: ${created.candidates} candidates, ${created.jobs} jobs, ${created.applications} applications`,
  );
} finally {
  await app.close();
}
