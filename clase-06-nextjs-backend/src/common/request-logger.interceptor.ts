import {
  Injectable,
  Logger,
  type CallHandler,
  type ExecutionContext,
  type NestInterceptor,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import type { Observable } from 'rxjs';

/**
 * Logs every call that reaches a controller. Bodies and headers are left out on
 * purpose: they carry personal data. Unknown routes never reach an interceptor.
 */
@Injectable()
export class RequestLoggerInterceptor implements NestInterceptor {
  private readonly logger = new Logger('HTTP');

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const http = context.switchToHttp();
    const { method, originalUrl } = http.getRequest<Request>();
    const res = http.getResponse<Response>();
    const start = performance.now();

    // On close, the status is final, even when an exception filter set it.
    res.once('close', () => {
      const ms = Math.round(performance.now() - start);
      const status = res.writableFinished ? res.statusCode : 'aborted';
      const line = `${method} ${originalUrl} ${status} ${ms}ms`;

      if (!res.writableFinished) this.logger.warn(line);
      else if (res.statusCode >= 500) this.logger.error(line);
      else if (res.statusCode >= 400) this.logger.warn(line);
      else this.logger.log(line);
    });

    return next.handle();
  }
}
