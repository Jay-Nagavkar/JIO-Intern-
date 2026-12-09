import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import type { IssuePriority, IssueStatus } from '../../models';
import {
  EmptyState,
  ErrorState,
  LoadingSkeleton,
  PriorityBadge,
  Spinner,
  StatusBadge,
} from '../../shared/components';

// TEMPORARY: Remove this showcase page and its route on Day 59.
@Component({
  selector: 'app-ui-kit-page',
  imports: [LoadingSkeleton, Spinner, EmptyState, ErrorState, StatusBadge, PriorityBadge],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ui-kit">
      <header class="kit-header">
        <h1>UI Kit (Temporary Showcase)</h1>
        <p class="kit-note">
          Temporary route for visual &amp; keyboard testing. Will be removed on Day 59.
        </p>
        @if (lastEvent()) {
          <p class="kit-feedback" role="status">Last event: {{ lastEvent() }}</p>
        }
      </header>

      <section class="kit-section" aria-labelledby="badges-heading">
        <h2 id="badges-heading">Status &amp; Priority Badges</h2>
        <div class="badge-row">
          @for (s of statuses; track s) {
            <app-status-badge [status]="s" />
          }
        </div>
        <div class="badge-row">
          @for (p of priorities; track p) {
            <app-priority-badge [priority]="p" />
          }
        </div>
      </section>

      <section class="kit-section" aria-labelledby="loading-heading">
        <h2 id="loading-heading">Loading States</h2>
        <div class="inline-row">
          <app-spinner label="Loading issues" />
          <span>Inline Spinner</span>
        </div>
        <div aria-busy="true">
          <app-loading-skeleton [lines]="3" />
        </div>
        <div aria-busy="true">
          <app-loading-skeleton [cards]="3" />
        </div>
      </section>

      <section class="kit-section" aria-labelledby="empty-heading">
        <h2 id="empty-heading">Empty State</h2>
        <app-empty-state
          title="No matching issues"
          message="Try clearing your search or changing the active status filter."
          actionLabel="Clear filters"
          (action)="lastEvent.set('EmptyState action clicked')"
        />
      </section>

      <section class="kit-section" aria-labelledby="error-heading">
        <h2 id="error-heading">Error State</h2>
        <app-error-state
          message="Failed to load issues from the server."
          (retry)="lastEvent.set('ErrorState retry clicked')"
        />
      </section>
    </div>
  `,
  styles: `
    .ui-kit {
      display: flex;
      flex-direction: column;
      gap: var(--space-6);
    }

    .kit-header {
      display: flex;
      flex-direction: column;
      gap: var(--space-1);
    }

    .kit-note {
      color: var(--text-secondary);
      font-size: var(--text-sm);
    }

    .kit-feedback {
      padding: var(--space-2) var(--space-3);
      background-color: var(--accent-soft);
      border-radius: var(--radius-md);
      font-size: var(--text-sm);
      font-weight: 600;
    }

    .kit-section {
      display: flex;
      flex-direction: column;
      gap: var(--space-3);
      padding: var(--space-4);
      background-color: var(--bg-surface);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-lg);
    }

    .badge-row,
    .inline-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--space-2);
    }
  `,
})
export class UiKitPage {
  protected readonly statuses: IssueStatus[] = ['open', 'in-progress', 'in-review', 'done'];
  protected readonly priorities: IssuePriority[] = ['low', 'medium', 'high', 'critical'];
  protected readonly lastEvent = signal<string | null>(null);
}
