import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { debounceTime, distinctUntilChanged, map, Subject, switchMap } from 'rxjs';
import { IssuePriority, IssueStatus } from '../models/issue.model';
import { IssueStore } from '../services/issue-store';
import { IssueCard } from '../shared/issue-card';
import { StatusBadge } from '../shared/status-badge';

type ViewMode = 'list' | 'board';

@Component({
  selector: 'app-issues-list-page',
  imports: [RouterLink, IssueCard, StatusBadge],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="page-head" aria-labelledby="issues-title">
      <div>
        <h1 id="issues-title">Issues Explorer</h1>
        <p class="subtitle">
          URL-synced search, status/priority filters, and live HTTP switchMap streams.
        </p>
      </div>
      <div class="head-actions">
        <div class="view-toggle" role="group" aria-label="View mode">
          <button
            type="button"
            class="btn"
            [class.btn-primary]="view() === 'list'"
            (click)="setView('list')"
          >
            List
          </button>
          <button
            type="button"
            class="btn"
            [class.btn-primary]="view() === 'board'"
            (click)="setView('board')"
          >
            Board
          </button>
        </div>
        <a class="btn btn-primary" routerLink="/issues/new">+ New Issue</a>
      </div>
    </section>

    <section class="card filters-bar" aria-label="Issue filters">
      <div class="field">
        <label for="search-input">Search</label>
        <input
          id="search-input"
          type="search"
          placeholder="Search title, ID, or description..."
          [value]="query()"
          (input)="onQueryInput($event)"
        />
      </div>

      <div class="field">
        <label for="status-select">Status</label>
        <select id="status-select" [value]="statusFilter()" (change)="onStatusChange($event)">
          <option value="all">All Statuses</option>
          <option value="open">Open</option>
          <option value="in-progress">In Progress</option>
          <option value="in-review">In Review</option>
          <option value="done">Done</option>
        </select>
      </div>

      <div class="field">
        <label for="priority-select">Priority</label>
        <select id="priority-select" [value]="priorityFilter()" (change)="onPriorityChange($event)">
          <option value="all">All Priorities</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
          <option value="critical">Critical</option>
        </select>
      </div>

      <div class="field field-actions">
        <button type="button" class="btn" (click)="clearFilters()">Clear Filters</button>
      </div>
    </section>

    @if (store.loading()) {
      <div class="card state-box" aria-busy="true" aria-live="polite">
        <div class="skeleton-line short"></div>
        <div class="skeleton-line"></div>
        <div class="skeleton-line"></div>
      </div>
    } @else if (store.error(); as err) {
      <div class="error-box" role="alert">
        <p>{{ err }}</p>
        <button type="button" class="btn" (click)="retry()">Retry</button>
      </div>
    } @else if (store.issues().length === 0) {
      <section class="card state-box empty-box" aria-live="polite">
        <h2>No matching issues</h2>
        <p>Try clearing your search or selecting a different status or priority.</p>
        <button type="button" class="btn btn-primary" (click)="clearFilters()">
          Clear Filters
        </button>
      </section>
    } @else if (view() === 'list') {
      <div class="issues-grid">
        @for (issue of store.issues(); track issue.id) {
          <app-issue-card [issue]="issue" />
        }
      </div>
    } @else {
      <div class="board-grid">
        @for (col of boardColumns(); track col.status) {
          <section class="card board-col" [attr.aria-label]="col.status">
            <header class="col-head">
              <app-status-badge [status]="col.status" />
              <span class="col-count">{{ col.items.length }}</span>
            </header>
            <div class="col-items">
              @for (item of col.items; track item.id) {
                <app-issue-card [issue]="item" />
              } @empty {
                <p class="col-empty">No issues</p>
              }
            </div>
          </section>
        }
      </div>
    }
  `,
  styles: `
    .page-head {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: var(--space-3);
      margin-bottom: var(--space-4);
    }

    .subtitle {
      color: var(--text-secondary);
      font-size: var(--text-sm);
    }

    .head-actions,
    .view-toggle {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--space-2);
    }

    .filters-bar {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
      gap: var(--space-3);
      padding: var(--space-4);
      margin-bottom: var(--space-4);
    }

    .field {
      display: flex;
      flex-direction: column;
      gap: var(--space-1);
    }

    .field label {
      font-size: var(--text-xs);
      font-weight: 600;
      color: var(--text-secondary);
    }

    .field input,
    .field select {
      padding: var(--space-2) var(--space-3);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-md);
      background-color: var(--bg-surface);
      font-size: var(--text-sm);
    }

    .field-actions {
      justify-content: flex-end;
    }

    .issues-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(290px, 1fr));
      gap: var(--space-4);
    }

    .board-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
      gap: var(--space-4);
      align-items: start;
    }

    .board-col {
      display: flex;
      flex-direction: column;
      gap: var(--space-3);
      padding: var(--space-3);
      background-color: var(--bg-subtle);
    }

    .col-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .col-count {
      font-size: var(--text-xs);
      font-weight: 700;
      color: var(--text-secondary);
    }

    .col-items {
      display: flex;
      flex-direction: column;
      gap: var(--space-3);
    }

    .col-empty {
      font-size: var(--text-xs);
      color: var(--text-secondary);
      text-align: center;
      padding: var(--space-4);
    }

    .state-box {
      display: flex;
      flex-direction: column;
      gap: var(--space-3);
      padding: var(--space-6);
    }

    .empty-box {
      align-items: center;
      text-align: center;
    }

    .empty-box p {
      color: var(--text-secondary);
      font-size: var(--text-sm);
    }

    .error-box {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: var(--space-3);
      padding: var(--space-4);
      background-color: var(--danger-bg);
      color: var(--danger-fg);
      border: 1px solid var(--danger);
      border-radius: var(--radius-md);
      font-size: var(--text-sm);
      font-weight: 500;
    }

    .skeleton-line {
      height: 1rem;
      width: 100%;
      border-radius: var(--radius-sm);
      background-color: var(--bg-subtle);
    }

    .skeleton-line.short {
      width: 40%;
    }
  `,
})
export class IssuesListPage {
  protected readonly store = inject(IssueStore);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly searchInput$ = new Subject<string>();

  protected readonly query = signal('');
  protected readonly statusFilter = signal<IssueStatus | 'all'>('all');
  protected readonly priorityFilter = signal<IssuePriority | 'all'>('all');
  protected readonly view = signal<ViewMode>('list');

  protected readonly boardColumns = computed(() => {
    const statuses: IssueStatus[] = ['open', 'in-progress', 'in-review', 'done'];
    const list = this.store.issues();
    return statuses.map((status) => ({
      status,
      items: list.filter((i) => i.status === status),
    }));
  });

  constructor() {
    this.searchInput$
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntilDestroyed())
      .subscribe((q) => {
        void this.router.navigate([], {
          relativeTo: this.route,
          queryParams: { q: q.trim() ? q.trim() : null },
          queryParamsHandling: 'merge',
        });
      });

    this.route.queryParamMap
      .pipe(
        map((params) => {
          const q = params.get('q') ?? '';
          const status = (params.get('status') as IssueStatus | null) ?? 'all';
          const priority = (params.get('priority') as IssuePriority | null) ?? 'all';
          const viewParam = params.get('view') === 'board' ? 'board' : 'list';
          this.query.set(q);
          this.statusFilter.set(status);
          this.priorityFilter.set(priority);
          this.view.set(viewParam);
          return { q, status, priority } as const;
        }),
        distinctUntilChanged(
          (a, b) => a.q === b.q && a.status === b.status && a.priority === b.priority,
        ),
        switchMap((filters) => this.store.fetchIssuesStream(filters)),
        takeUntilDestroyed(),
      )
      .subscribe();
  }

  protected onQueryInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.query.set(value);
    this.searchInput$.next(value);
  }

  protected onStatusChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value as IssueStatus | 'all';
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { status: value === 'all' ? null : value },
      queryParamsHandling: 'merge',
    });
  }

  protected onPriorityChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value as IssuePriority | 'all';
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { priority: value === 'all' ? null : value },
      queryParamsHandling: 'merge',
    });
  }

  protected setView(mode: ViewMode): void {
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { view: mode === 'list' ? null : mode },
      queryParamsHandling: 'merge',
    });
  }

  protected clearFilters(): void {
    this.query.set('');
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {},
    });
  }

  protected retry(): void {
    this.store.loadIssues({
      q: this.query(),
      status: this.statusFilter(),
      priority: this.priorityFilter(),
    });
  }
}
