import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Env } from '../config/env.js';

const TIMEOUT_MS = 5_000;

/** Tells the Next.js app that the jobs it has cached are out of date. */
@Injectable()
export class PublicCacheService {
  private readonly logger = new Logger(PublicCacheService.name);

  constructor(private readonly config: ConfigService<Env, true>) {}

  /**
   * Call it after the change is saved. It never rejects: the change is already done, and
   * the cached jobs expire on their own if the web app cannot be reached.
   */
  async invalidateJobs(): Promise<void> {
    const url = this.config.get('CACHE_WEBHOOK_URL', { infer: true });
    const secret = this.config.get('WEBHOOK_SECRET', { infer: true });
    if (!url || !secret) return;

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${secret}`,
          'Content-Type': 'application/json',
        },
        // "trabajos" covers every cached job, including the candidates' favorites.
        body: JSON.stringify({ areas: ['trabajos'] }),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
    } catch (error) {
      this.logger.warn(`Could not clear the web cache: ${String(error)}`);
    }
  }
}
