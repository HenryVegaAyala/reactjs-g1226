import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PublicCacheService } from './public-cache.service.js';

const env = {
  CACHE_WEBHOOK_URL: 'http://web.test/api/webhooks/cache',
  WEBHOOK_SECRET: 'secret',
};

describe('PublicCacheService', () => {
  const fetchMock = vi.fn();
  const create = (values: Partial<typeof env>) =>
    new PublicCacheService({
      get: (key: keyof typeof env) => values[key],
    } as unknown as ConfigService<never, true>);

  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('calls the webhook with the secret and the area', async () => {
    fetchMock.mockResolvedValue(new Response('{}'));
    await create(env).invalidateJobs();

    expect(fetchMock).toHaveBeenCalledExactlyOnceWith(
      env.CACHE_WEBHOOK_URL,
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({ Authorization: 'Bearer secret' }),
        body: '{"areas":["trabajos"]}',
      }),
    );
  });

  it('does nothing when it is not configured', async () => {
    await create({}).invalidateJobs();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each([
    ['the web app is down', () => Promise.reject(new Error('refused'))],
    [
      'the webhook rejects the call',
      () => Promise.resolve(new Response('', { status: 401 })),
    ],
  ])('logs a warning and does not fail when %s', async (_, result) => {
    const warn = vi.spyOn(Logger.prototype, 'warn').mockReturnValue();
    fetchMock.mockImplementation(result);
    await expect(create(env).invalidateJobs()).resolves.toBeUndefined();
    expect(warn).toHaveBeenCalledOnce();
  });
});
