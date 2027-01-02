import type { PublicCacheService } from '../cache/public-cache.service.js';
import { JobsService } from './jobs.service.js';

describe('JobsService cache invalidation', () => {
  const setup = (found: object | null) => {
    const invalidateJobs = vi.fn().mockResolvedValue(undefined);
    const jobs = {
      create: vi.fn().mockResolvedValue({}),
      findById: vi.fn().mockResolvedValue(found),
      findByIdAndUpdate: vi.fn().mockResolvedValue(found),
      findOneAndUpdate: vi.fn().mockResolvedValue(found),
      deleteOne: vi.fn().mockResolvedValue({ deletedCount: found ? 1 : 0 }),
    };
    const applications = { exists: vi.fn().mockResolvedValue(null) };
    const service = new JobsService(
      jobs as never,
      applications as never,
      { invalidateJobs } as unknown as PublicCacheService,
    );
    return { service, invalidateJobs };
  };

  const changes: [string, (service: JobsService) => Promise<unknown>][] = [
    ['update', (s) => s.update('1', {})],
    ['publish', (s) => s.publish('1')],
    ['close', (s) => s.close('1')],
    ['remove', (s) => s.remove('1')],
  ];

  it.each(changes)('%s clears the web cache', async (_, change) => {
    const { service, invalidateJobs } = setup({});
    await change(service);
    expect(invalidateJobs).toHaveBeenCalledOnce();
  });

  it.each(changes)('a failed %s does not clear it', async (_, change) => {
    const { service, invalidateJobs } = setup(null);
    await expect(change(service)).rejects.toThrow('Job not found');
    expect(invalidateJobs).not.toHaveBeenCalled();
  });

  it('creating a draft does not clear it', async () => {
    const { service, invalidateJobs } = setup({});
    await service.create({} as never);
    expect(invalidateJobs).not.toHaveBeenCalled();
  });
});
