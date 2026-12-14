import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { IssueStore } from '../services/issue-store';
import { RequestTelemetry } from '../services/request-telemetry';

@Component({
  selector: 'app-activity-telemetry-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="page-head" aria-labelledby="activity-title">
      <div>
        <h1 id="activity-title">Activity &amp; HTTP Telemetry</h1>
        <p class="subtitle">
          Live HttpInterceptorFn request telemetry, mutation audit log, and API error simulator.
        </p>
      </div>
      <div class="head-actions">
        <button
          type="button"
          class="btn"
          [class.btn-danger]="telemetry.simulateError()"
          [attr.aria-pressed]="telemetry.simulateError()"
          (click)="telemetry.toggleSimulatedError()"
        >
          @if (telemetry.simulateError()) {
            Simulated API Error: ON
          } @else {
            Simulate API Error: OFF
          }
        </button>
        <button type="button" class="btn" (click)="telemetry.clear()">Clear Telemetry</button>
      </div>
    </section>

    <div class="panels">
      <section class="card panel" aria-labelledby="audit-title">
        <h2 id="audit-title">Issue Mutation Audit Log</h2>
        <ul class="log-list">
          @for (entry of store.activityLog(); track entry.id) {
            <li class="log-item">
              <span class="tag">{{ entry.action }}</span>
              <span class="detail">{{ entry.issueId }} &mdash; {{ entry.detail }}</span>
            </li>
          } @empty {
            <li class="empty-text">No mutations recorded yet in this session.</li>
          }
        </ul>
      </section>

      <section class="card panel" aria-labelledby="telemetry-title">
        <h2 id="telemetry-title">HTTP Request Telemetry</h2>
        <ul class="log-list">
          @for (req of telemetry.entries(); track req.id) {
            <li class="log-item">
              <span class="tag">{{ req.method }}</span>
              <span class="detail">{{ req.url }}</span>
              <span class="status-tag" [attr.data-ok]="req.status.startsWith('2')">
                {{ req.status }} &middot; {{ req.durationMs }}ms
              </span>
            </li>
          } @empty {
            <li class="empty-text">No HTTP requests recorded yet.</li>
          }
        </ul>
      </section>
    </div>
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

    .head-actions {
      display: flex;
      flex-wrap: wrap;
      gap: var(--space-2);
    }

    .panels {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: var(--space-4);
    }

    .panel {
      display: flex;
      flex-direction: column;
      gap: var(--space-3);
      padding: var(--space-4);
    }

    .panel h2 {
      font-size: var(--text-lg);
    }

    .log-list {
      list-style: none;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: var(--space-2);
    }

    .log-item {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--space-2);
      padding: var(--space-2);
      background-color: var(--bg-subtle);
      border-radius: var(--radius-md);
      font-size: var(--text-xs);
    }

    .tag {
      padding: 0.125rem var(--space-2);
      border-radius: var(--radius-sm);
      background-color: var(--accent-soft);
      color: var(--accent-hover);
      font-family: var(--font-mono);
      font-weight: 700;
    }

    .detail {
      flex: 1;
      overflow-wrap: anywhere;
    }

    .status-tag {
      padding: 0.125rem var(--space-2);
      border-radius: var(--radius-sm);
      background-color: var(--danger-bg);
      color: var(--danger-fg);
      font-family: var(--font-mono);
      font-weight: 600;
    }

    .status-tag[data-ok='true'] {
      background-color: var(--success-bg);
      color: var(--success-fg);
    }

    .empty-text {
      color: var(--text-secondary);
      font-size: var(--text-sm);
    }
  `,
})
export class ActivityTelemetryPage {
  protected readonly store = inject(IssueStore);
  protected readonly telemetry = inject(RequestTelemetry);
}
