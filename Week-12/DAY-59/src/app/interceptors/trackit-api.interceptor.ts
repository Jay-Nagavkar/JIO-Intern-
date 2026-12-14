import { HttpErrorResponse, HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { finalize, tap } from 'rxjs';
import { RequestTelemetry } from '../services/request-telemetry';

let requestCounter = 0;

export const trackitApiInterceptor: HttpInterceptorFn = (req, next) => {
  const telemetry = inject(RequestTelemetry);
  requestCounter += 1;
  const requestId = `trk-${requestCounter}-${Date.now()}`;
  const startedAt = performance.now();

  const cloned = req.clone({
    setHeaders: {
      'X-TrackIt-Client': 'TrackIt-Web',
      'X-Request-Id': requestId,
    },
  });

  let completed = false;

  return next(cloned).pipe(
    tap({
      next: (event) => {
        if (event instanceof HttpResponse) {
          completed = true;
          telemetry.record({
            id: requestId,
            method: req.method,
            url: req.urlWithParams,
            status: String(event.status),
            durationMs: Math.round(performance.now() - startedAt),
            timestamp: new Date().toISOString(),
          });
        }
      },
      error: (err: unknown) => {
        completed = true;
        const status = err instanceof HttpErrorResponse ? String(err.status || 500) : 'ERR';
        telemetry.record({
          id: requestId,
          method: req.method,
          url: req.urlWithParams,
          status,
          durationMs: Math.round(performance.now() - startedAt),
          timestamp: new Date().toISOString(),
        });
      },
    }),
    finalize(() => {
      if (!completed) {
        telemetry.record({
          id: requestId,
          method: req.method,
          url: req.urlWithParams,
          status: 'CANCELLED',
          durationMs: Math.round(performance.now() - startedAt),
          timestamp: new Date().toISOString(),
        });
      }
    }),
  );
};
