import { HttpErrorResponse, HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { delay, of, switchMap, throwError, timer } from 'rxjs';
import { SEED_ISSUES } from '../data/seed-issues';
import { CreateIssueDto, IssueDto, UpdateIssueDto } from '../models/issue.model';
import { RequestTelemetry } from '../services/request-telemetry';

const STORAGE_KEY = 'trackit-issues-v1';
const SIMULATED_DELAY_MS = 220;

function readIssuesFromStorage(): IssueDto[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed as IssueDto[];
      }
    }
  } catch {
    return SEED_ISSUES.map((issue) => ({ ...issue, comments: [...issue.comments] }));
  }
  const initial = SEED_ISSUES.map((issue) => ({ ...issue, comments: [...issue.comments] }));
  writeIssuesToStorage(initial);
  return initial;
}

function writeIssuesToStorage(issues: readonly IssueDto[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(issues));
  } catch {
    return;
  }
}

export const mockBackendInterceptor: HttpInterceptorFn = (req, next) => {
  if (!req.url.startsWith('/api/issues')) {
    return next(req);
  }

  const telemetry = inject(RequestTelemetry);

  if (telemetry.simulateError()) {
    return timer(SIMULATED_DELAY_MS).pipe(
      switchMap(() =>
        throwError(
          () =>
            new HttpErrorResponse({
              status: 503,
              statusText: 'Service Unavailable',
              url: req.urlWithParams,
              error: { message: 'Simulated API failure enabled in Activity Telemetry.' },
            }),
        ),
      ),
    );
  }

  const issues = readIssuesFromStorage();

  if (req.method === 'GET' && req.url === '/api/issues') {
    const q = (req.params.get('q') ?? '').trim().toLowerCase();
    const status = req.params.get('status') ?? 'all';
    const priority = req.params.get('priority') ?? 'all';

    const filtered = issues.filter((item) => {
      const matchesQ =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q);
      const matchesStatus = status === 'all' || item.status === status;
      const matchesPriority = priority === 'all' || item.priority === priority;
      return matchesQ && matchesStatus && matchesPriority;
    });

    return of(new HttpResponse({ status: 200, body: filtered })).pipe(delay(SIMULATED_DELAY_MS));
  }

  const commentMatch = /^\/api\/issues\/([^/]+)\/comments$/.exec(req.url);
  if (req.method === 'POST' && commentMatch) {
    const id = commentMatch[1];
    const body = req.body as { author: string; body: string };
    const idx = issues.findIndex((item) => item.id === id);
    if (idx === -1) {
      return timer(SIMULATED_DELAY_MS).pipe(
        switchMap(() =>
          throwError(
            () =>
              new HttpErrorResponse({
                status: 404,
                statusText: 'Not Found',
                url: req.url,
              }),
          ),
        ),
      );
    }
    const existing = issues[idx];
    const updated: IssueDto = {
      ...existing,
      updatedAt: new Date().toISOString(),
      comments: [
        ...existing.comments,
        {
          id: `CMT-${Date.now()}`,
          author: body.author,
          body: body.body,
          createdAt: new Date().toISOString(),
        },
      ],
    };
    const nextList = [...issues];
    nextList[idx] = updated;
    writeIssuesToStorage(nextList);
    return of(new HttpResponse({ status: 201, body: updated })).pipe(delay(SIMULATED_DELAY_MS));
  }

  const idMatch = /^\/api\/issues\/([^/]+)$/.exec(req.url);
  if (idMatch) {
    const id = idMatch[1];
    const idx = issues.findIndex((item) => item.id === id);

    if (req.method === 'GET') {
      if (idx === -1) {
        return timer(SIMULATED_DELAY_MS).pipe(
          switchMap(() =>
            throwError(
              () => new HttpErrorResponse({ status: 404, statusText: 'Not Found', url: req.url }),
            ),
          ),
        );
      }
      return of(new HttpResponse({ status: 200, body: issues[idx] })).pipe(
        delay(SIMULATED_DELAY_MS),
      );
    }

    if (req.method === 'PUT') {
      if (idx === -1) {
        return timer(SIMULATED_DELAY_MS).pipe(
          switchMap(() =>
            throwError(
              () => new HttpErrorResponse({ status: 404, statusText: 'Not Found', url: req.url }),
            ),
          ),
        );
      }
      const patch = req.body as UpdateIssueDto;
      const updated: IssueDto = {
        ...issues[idx],
        ...patch,
        updatedAt: new Date().toISOString(),
      };
      const nextList = [...issues];
      nextList[idx] = updated;
      writeIssuesToStorage(nextList);
      return of(new HttpResponse({ status: 200, body: updated })).pipe(delay(SIMULATED_DELAY_MS));
    }

    if (req.method === 'DELETE') {
      if (idx === -1) {
        return timer(SIMULATED_DELAY_MS).pipe(
          switchMap(() =>
            throwError(
              () => new HttpErrorResponse({ status: 404, statusText: 'Not Found', url: req.url }),
            ),
          ),
        );
      }
      const nextList = issues.filter((item) => item.id !== id);
      writeIssuesToStorage(nextList);
      return of(new HttpResponse({ status: 204, body: null })).pipe(delay(SIMULATED_DELAY_MS));
    }
  }

  if (req.method === 'POST' && req.url === '/api/issues') {
    const dto = req.body as CreateIssueDto;
    const nextNumber =
      issues.reduce((max, item) => {
        const num = Number.parseInt(item.id.replace('TRK-', ''), 10);
        return Number.isNaN(num) ? max : Math.max(max, num);
      }, 100) + 1;
    const now = new Date().toISOString();
    const created: IssueDto = {
      id: `TRK-${nextNumber}`,
      title: dto.title,
      description: dto.description,
      status: dto.status,
      priority: dto.priority,
      category: dto.category,
      assignee: dto.assignee,
      reproductionSteps: dto.reproductionSteps,
      severityJustification: dto.severityJustification,
      comments: [],
      createdAt: now,
      updatedAt: now,
    };
    const nextList = [created, ...issues];
    writeIssuesToStorage(nextList);
    return of(new HttpResponse({ status: 201, body: created })).pipe(delay(SIMULATED_DELAY_MS));
  }

  return next(req);
};
