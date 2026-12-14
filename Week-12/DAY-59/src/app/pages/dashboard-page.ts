import { ChangeDetectionStrategy, Component, computed, inject, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IssueStatus } from '../models/issue.model';
import { IssueStore } from '../services/issue-store';
import { MetricCard } from '../shared/metric-card';
import { StatusBadge } from '../shared/status-badge';

@Component({
  selector: 'app-dashboard-page',
  imports: [RouterLink, MetricCard, StatusBadge],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="page-head" aria-labelledby="dash-title">
      <div>
        <h1 id="dash-title">Sprint Overview</h1>
        <p class="subtitle">TrackIt executive summary and current sprint health.</p>
      </div>
      <div class="head-actions">
        <a class="btn" routerLink="/issues">Browse Issues</a>
        <a class="btn btn-primary" routerLink="/issues/new">+ New Issue</a>
      </div>
    </section>

    @if (store.error(); as err) {
      <div class="error-box" role="alert">
        <p>{{ err }}</p>
        <button type="button" class="btn" (click)="store.loadIssues()">Retry</button>
      </div>
    } @else if (store.loading() && store.issues().length === 0) {
      <div class="card loading-box" aria-busy="true">
        <p>Loading sprint metrics...</p>
      </div>
    } @else {
      <section class="metrics-grid" aria-label="Sprint metrics">
        <app-metric-card
          label="Total Issues"
          [value]="store.summary().total"
          hint="Active sprint"
        />
        <app-metric-card label="Open" [value]="store.summary().open" hint="Needs triage" />
        <app-metric-card
          label="In Progress"
          [value]="store.summary().inProgress"
          hint="In flight"
        />
        <app-metric-card label="Critical" [value]="store.summary().critical" hint="High urgency" />
      </section>

      <div class="dash-panels">
        <section class="card panel" aria-labelledby="breakdown-title">
          <h2 id="breakdown-title">Status Breakdown</h2>
          <div class="bars">
            @for (row of breakdown(); track row.status) {
              <div class="bar-row">
                <app-status-badge [status]="row.status" />
                <div class="bar-track" aria-hidden="true">
                  <div class="bar-fill" [style.width.%]="row.pct"></div>
                </div>
                <span class="bar-count">{{ row.count }}</span>
              </div>
            }
          </div>
        </section>

        <section class="card panel" aria-labelledby="recent-title">
          <h2 id="recent-title">Recent Issues</h2>
          <ul class="recent-list">
            @for (issue of store.recentIssues(); track issue.id) {
              <li class="recent-item">
                <a [routerLink]="['/issues', issue.id]"
                  >{{ issue.id }} &middot; {{ issue.title }}</a
                >
                <app-status-badge [status]="issue.status" />
              </li>
            } @empty {
              <li class="empty-text">No issues recorded yet.</li>
            }
          </ul>
        </section>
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
      margin-bottom: var(--space-5);
    }

    .subtitle {
      color: var(--text-secondary);
      font-size: var(--text-sm);
    }

    .head-actions {
      display: flex;
      flex-wrap: wrap;
      gap: var(--space-2);
    }

    .metrics-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
      gap: var(--space-4);
      margin-bottom: var(--space-6);
    }

    .dash-panels {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: var(--space-4);
    }

    .panel {
      display: flex;
      flex-direction: column;
      gap: var(--space-4);
      padding: var(--space-4);
    }

    .panel h2 {
      font-size: var(--text-lg);
    }

    .bars {
      display: flex;
      flex-direction: column;
      gap: var(--space-3);
    }

    .bar-row {
      display: grid;
      grid-template-columns: 7rem 1fr auto;
      align-items: center;
      gap: var(--space-3);
    }

    .bar-track {
      height: 0.625rem;
      background-color: var(--bg-subtle);
      border-radius: var(--radius-full);
      overflow: hidden;
    }

    .bar-fill {
      height: 100%;
      background-color: var(--accent);
      border-radius: var(--radius-full);
    }

    .bar-count {
      font-size: var(--text-sm);
      font-weight: 600;
      min-width: 1.5rem;
      text-align: right;
    }

    .recent-list {
      list-style: none;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: var(--space-3);
    }

    .recent-item {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: var(--space-2);
      padding-bottom: var(--space-2);
      border-bottom: 1px solid var(--bg-subtle);
    }

    .recent-item a {
      font-size: var(--text-sm);
      font-weight: 500;
      text-decoration: none;
      overflow-wrap: anywhere;
    }

    .recent-item a:hover {
      text-decoration: underline;
    }

    .empty-text,
    .loading-box {
      color: var(--text-secondary);
      font-size: var(--text-sm);
      padding: var(--space-5);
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
    }
  `,
})
export class DashboardPage implements OnInit {
  protected readonly store = inject(IssueStore);

  protected readonly breakdown = computed(() => {
    const list = this.store.issues();
    const total = list.length || 1;
    const statuses: IssueStatus[] = ['open', 'in-progress', 'in-review', 'done'];
    return statuses.map((status) => {
      const count = list.filter((i) => i.status === status).length;
      return {
        status,
        count,
        pct: Math.round((count / total) * 100),
      };
    });
  });

  ngOnInit(): void {
    if (this.store.issues().length === 0) {
      this.store.loadIssues();
    }
  }
}
