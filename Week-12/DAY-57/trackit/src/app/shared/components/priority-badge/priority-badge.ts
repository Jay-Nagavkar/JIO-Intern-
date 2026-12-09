import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import type { IssuePriority } from '../../../models';

interface PriorityMeta {
  label: string;
  icon: string;
}

const PRIORITY_META: Record<IssuePriority, PriorityMeta> = {
  low: { label: 'Low', icon: '↓' },
  medium: { label: 'Medium', icon: '─' },
  high: { label: 'High', icon: '↑' },
  critical: { label: 'Critical', icon: '‼' },
};

@Component({
  selector: 'app-priority-badge',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span class="badge" [attr.data-priority]="priority()">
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
      border-radius: var(--radius-sm);
      font-size: var(--text-xs);
      font-weight: 600;
      line-height: 1.4;
      white-space: nowrap;
    }

    .badge[data-priority='low'] {
      background-color: var(--priority-low-bg);
      color: var(--priority-low-fg);
    }

    .badge[data-priority='medium'] {
      background-color: var(--priority-medium-bg);
      color: var(--priority-medium-fg);
    }

    .badge[data-priority='high'] {
      background-color: var(--priority-high-bg);
      color: var(--priority-high-fg);
    }

    .badge[data-priority='critical'] {
      background-color: var(--priority-critical-bg);
      color: var(--priority-critical-fg);
    }
  `,
})
export class PriorityBadge {
  readonly priority = input.required<IssuePriority>();
  protected readonly meta = computed(() => PRIORITY_META[this.priority()]);
}
