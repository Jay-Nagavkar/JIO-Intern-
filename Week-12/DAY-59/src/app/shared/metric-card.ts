import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-metric-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <article class="metric card">
      <p class="metric-label">{{ label() }}</p>
      <p class="metric-value">{{ value() }}</p>
      @if (hint()) {
        <p class="metric-hint">{{ hint() }}</p>
      }
    </article>
  `,
  styles: `
    .metric {
      display: flex;
      flex-direction: column;
      gap: var(--space-1);
      padding: var(--space-4);
    }

    .metric-label {
      font-size: var(--text-sm);
      color: var(--text-secondary);
      font-weight: 500;
    }

    .metric-value {
      font-size: var(--text-2xl);
      font-weight: 700;
      color: var(--text-primary);
    }

    .metric-hint {
      font-size: var(--text-xs);
      color: var(--text-secondary);
    }
  `,
})
export class MetricCard {
  readonly label = input.required<string>();
  readonly value = input.required<number>();
  readonly hint = input<string>('');
}
