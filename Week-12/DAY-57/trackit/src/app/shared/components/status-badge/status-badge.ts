import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import type { IssueStatus } from '../../../models';

interface StatusMeta {
  label: string;
  icon: string;
}

const STATUS_META: Record<IssueStatus, StatusMeta> = {
  open: { label: 'Open', icon: '○' },
  'in-progress': { label: 'In Progress', icon: '◐' },
  'in-review': { label: 'In Review', icon: '◎' },
  done: { label: 'Done', icon: '✓' },
};

@Component({
  selector: 'app-status-badge',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span class="badge" [attr.data-status]="status()">
      <span aria-hidden="true">{{ meta().icon }}</span>
      <span>{{ meta().label }}</span>
    </span>
  `,
  styles: `
    .badge {
      display: inline-flex;
      align-items: center;
      gap: var(--space-1);
      padding: 0.125rem var(--space-2);
      border-radius: var(--radius-full);
      font-size: var(--text-xs);
      font-weight: 600;
      line-height: 1.4;
      white-space: nowrap;
    }

    .badge[data-status='open'] {
      background-color: var(--status-open-bg);
      color: var(--status-open-fg);
    }

    .badge[data-status='in-progress'] {
      background-color: var(--status-progress-bg);
      color: var(--status-progress-fg);
    }

    .badge[data-status='in-review'] {
      background-color: var(--status-review-bg);
      color: var(--status-review-fg);
    }

    .badge[data-status='done'] {
      background-color: var(--status-done-bg);
      color: var(--status-done-fg);
    }
  `,
})
export class StatusBadge {
  readonly status = input.required<IssueStatus>();
  protected readonly meta = computed(() => STATUS_META[this.status()]);
}
