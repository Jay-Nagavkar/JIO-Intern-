import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

@Component({
  selector: 'app-empty-state',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="empty-box" aria-label="Empty state">
      <p class="empty-icon" aria-hidden="true">&#9744;</p>
      <h2 class="empty-title">{{ title() }}</h2>
      <p class="empty-message">{{ message() }}</p>
      @if (actionLabel()) {
        <button type="button" class="empty-btn" (click)="action.emit()">
          {{ actionLabel() }}
        </button>
      }
    </section>
  `,
  styles: `
    .empty-box {
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      gap: var(--space-2);
      padding: var(--space-8) var(--space-4);
      background-color: var(--bg-surface);
      border: 1px dashed var(--border-color);
      border-radius: var(--radius-lg);
    }

    .empty-icon {
      font-size: var(--text-2xl);
      color: var(--text-secondary);
    }

    .empty-title {
      font-size: var(--text-lg);
      color: var(--text-primary);
    }

    .empty-message {
      max-width: 42ch;
      color: var(--text-secondary);
      font-size: var(--text-sm);
    }

    .empty-btn {
      margin-top: var(--space-2);
      padding: var(--space-2) var(--space-4);
      background-color: var(--accent);
      color: var(--text-inverse);
      border: none;
      border-radius: var(--radius-md);
      font-size: var(--text-sm);
      font-weight: 600;
    }

    .empty-btn:hover {
      background-color: var(--accent-hover);
    }
  `,
})
export class EmptyState {
  readonly title = input.required<string>();
  readonly message = input.required<string>();
  readonly actionLabel = input<string>();
  readonly action = output<void>();
}
