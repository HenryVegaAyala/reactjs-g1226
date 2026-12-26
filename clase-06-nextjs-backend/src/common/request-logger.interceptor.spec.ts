import {
  Controller,
  Get,
  Logger,
  NotFoundException,
  type INestApplication,
} from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { RequestLoggerInterceptor } from './request-logger.interceptor.js';

@Controller('demo')
class DemoController {
  @Get('ok')
  ok() {
    return { ok: true };
  }

  @Get('missing')
  missing() {
    throw new NotFoundException();
  }

  @Get('broken')
  broken() {
    throw new Error('boom');
  }
}

describe('RequestLoggerInterceptor', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [DemoController],
      providers: [
        { provide: APP_INTERCEPTOR, useClass: RequestLoggerInterceptor },
      ],
    }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterEach(() => vi.restoreAllMocks());
  afterAll(() => app.close());

  it.each([
    ['log', '/demo/ok?limit=5', 200],
    ['warn', '/demo/missing', 404],
    ['error', '/demo/broken', 500],
  ] as const)('uses %s for GET %s (%i)', async (level, url, status) => {
    const spy = vi
      .spyOn(Logger.prototype, level)
      .mockImplementation(() => undefined);

    await request(app.getHttpServer()).get(url).expect(status);

    await vi.waitFor(() =>
      expect(spy.mock.calls.map(([message]) => String(message))).toContainEqual(
        expect.stringMatching(/^GET \/demo\/\S+ \d{3} \d+ms$/),
      ),
    );
    expect(spy.mock.calls.flat().join('\n')).toContain(`GET ${url} ${status} `);
  });
});
