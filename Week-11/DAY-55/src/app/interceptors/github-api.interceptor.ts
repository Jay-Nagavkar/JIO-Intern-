import {
  HttpErrorResponse,
  type HttpInterceptorFn,
  HttpResponse
} from '@angular/common/http';
import { inject } from '@angular/core';
import { finalize, tap } from 'rxjs';
import { RequestTelemetry } from '../services/request-telemetry';

const GITHUB_API_ORIGIN = 'https://api.github.com';

function extractEndpointPath(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl);
    return `${parsed.pathname}${parsed.search}`;
  } catch {
    return rawUrl;
  }
}

export const githubApiInterceptor: HttpInterceptorFn = (req, next) => {
  if (!req.url.startsWith(GITHUB_API_ORIGIN)) {
    return next(req);
  }

  const telemetry = inject(RequestTelemetry);
  const startedAt = performance.now();
  const endpoint = extractEndpointPath(req.url);
  let resolvedStatus: number | 'CANCELLED' = 'CANCELLED';

  const authorizedReq = req.clone({
    setHeaders: {
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28'
    }
  });

  return next(authorizedReq).pipe(
    tap({
      next: (event) => {
        if (event instanceof HttpResponse) {
          resolvedStatus = event.status;
        }
      },
      error: (error: unknown) => {
        if (error instanceof HttpErrorResponse) {
          resolvedStatus = error.status;
        }
      }
    }),
    finalize(() => {
      const durationMs = Math.max(1, Math.round(performance.now() - startedAt));
      telemetry.record({
        method: authorizedReq.method,
        endpoint,
        status: resolvedStatus,
        durationMs
      });
    })
  );
};