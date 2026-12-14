import { computed, effect, inject, Injectable, signal } from '@angular/core';
import { catchError, EMPTY, finalize, Observable, tap } from 'rxjs';
import { CreateIssueDto, Issue, SprintSummary, UpdateIssueDto } from '../models/issue.model';
import { IssueApiService, IssueFilterRequest } from './issue-api.service';

export interface AuditEntry {
  readonly id: string;
  readonly action: string;
  readonly issueId: string;
  readonly detail: string;
  readonly timestamp: string;
}

const AUDIT_STORAGE_KEY = 'trackit-audit-v1';

function readAuditFromStorage(): readonly AuditEntry[] {
  try {
    const raw = localStorage.getItem(AUDIT_STORAGE_KEY);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed as AuditEntry[];
      }
    }
  } catch {
    return [];
  }
  return [];
}

function extractErrorMessage(err: unknown): string {
  if (typeof err === 'object' && err !== null && 'error' in err) {
    const inner = (err as { error?: { message?: string } }).error;
    if (inner?.message) {
      return inner.message;
    }
  }
  if (err instanceof Error && err.message) {
    return err.message;
  }
  return 'Request failed. Please try again.';
}

@Injectable({ providedIn: 'root' })
export class IssueStore {
  private readonly api = inject(IssueApiService);

  private readonly _issues = signal<readonly Issue[]>([]);
  private readonly _selectedIssue = signal<Issue | null>(null);
  private readonly _loading = signal(false);
  private readonly _error = signal<string | null>(null);
  private readonly _activityLog = signal<readonly AuditEntry[]>(readAuditFromStorage());

  readonly issues = this._issues.asReadonly();
  readonly selectedIssue = this._selectedIssue.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();
  readonly activityLog = this._activityLog.asReadonly();

  readonly openCount = computed(
    () => this._issues().filter((issue) => issue.status === 'open').length,
  );

  readonly summary = computed<SprintSummary>(() => {
    const list = this._issues();
    return {
      total: list.length,
      open: list.filter((i) => i.status === 'open').length,
      inProgress: list.filter((i) => i.status === 'in-progress').length,
      inReview: list.filter((i) => i.status === 'in-review').length,
      done: list.filter((i) => i.status === 'done').length,
      critical: list.filter((i) => i.priority === 'critical').length,
    };
  });

  readonly recentIssues = computed(() => this._issues().slice(0, 5));

  constructor() {
    effect(() => {
      try {
        localStorage.setItem(AUDIT_STORAGE_KEY, JSON.stringify(this._activityLog()));
      } catch {
        return;
      }
    });
  }

  fetchIssuesStream(filters?: IssueFilterRequest): Observable<readonly Issue[]> {
    this._loading.set(true);
    this._error.set(null);

    return this.api.getIssues(filters).pipe(
      tap((items) => {
        this._issues.set(items);
      }),
      catchError((err: unknown) => {
        this._error.set(extractErrorMessage(err));
        return EMPTY;
      }),
      finalize(() => {
        this._loading.set(false);
      }),
    );
  }

  loadIssues(filters?: IssueFilterRequest): void {
    this.fetchIssuesStream(filters).subscribe();
  }

  loadIssueById(id: string): void {
    this._loading.set(true);
    this._error.set(null);
    this._selectedIssue.set(null);

    this.api
      .getIssueById(id)
      .pipe(
        tap((issue) => {
          this._selectedIssue.set(issue);
        }),
        catchError((err: unknown) => {
          this._error.set(extractErrorMessage(err));
          return EMPTY;
        }),
        finalize(() => {
          this._loading.set(false);
        }),
      )
      .subscribe();
  }

  createIssue(dto: CreateIssueDto): Observable<Issue> {
    this._error.set(null);
    return this.api.createIssue(dto).pipe(
      tap((created) => {
        this._issues.update((list) => [created, ...list]);
        this.recordAudit('CREATE', created.id, `Created "${created.title}"`);
      }),
      catchError((err: unknown) => {
        this._error.set(extractErrorMessage(err));
        return EMPTY;
      }),
    );
  }

  updateIssue(id: string, dto: UpdateIssueDto): Observable<Issue> {
    this._error.set(null);
    return this.api.updateIssue(id, dto).pipe(
      tap((updated) => {
        this._issues.update((list) => list.map((item) => (item.id === id ? updated : item)));
        if (this._selectedIssue()?.id === id) {
          this._selectedIssue.set(updated);
        }
        this.recordAudit('UPDATE', id, `Updated "${updated.title}"`);
      }),
      catchError((err: unknown) => {
        this._error.set(extractErrorMessage(err));
        return EMPTY;
      }),
    );
  }

  addComment(id: string, author: string, body: string): Observable<Issue> {
    this._error.set(null);
    return this.api.addComment(id, author, body).pipe(
      tap((updated) => {
        this._issues.update((list) => list.map((item) => (item.id === id ? updated : item)));
        if (this._selectedIssue()?.id === id) {
          this._selectedIssue.set(updated);
        }
        this.recordAudit('COMMENT', id, `${author} commented`);
      }),
      catchError((err: unknown) => {
        this._error.set(extractErrorMessage(err));
        return EMPTY;
      }),
    );
  }

  deleteIssue(id: string): Observable<void> {
    this._error.set(null);
    return this.api.deleteIssue(id).pipe(
      tap(() => {
        this._issues.update((list) => list.filter((item) => item.id !== id));
        if (this._selectedIssue()?.id === id) {
          this._selectedIssue.set(null);
        }
        this.recordAudit('DELETE', id, `Deleted issue ${id}`);
      }),
      catchError((err: unknown) => {
        this._error.set(extractErrorMessage(err));
        return EMPTY;
      }),
    );
  }

  clearError(): void {
    this._error.set(null);
  }

  private recordAudit(action: string, issueId: string, detail: string): void {
    const entry: AuditEntry = {
      id: `aud-${Date.now()}`,
      action,
      issueId,
      detail,
      timestamp: new Date().toISOString(),
    };
    this._activityLog.update((list) => [entry, ...list].slice(0, 40));
  }
}
