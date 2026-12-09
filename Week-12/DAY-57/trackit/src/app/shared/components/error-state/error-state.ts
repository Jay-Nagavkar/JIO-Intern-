import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

@Component({
  selector: 'app-error-state',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="error-box" role="alert">
      <div class="error-content">
        <span class="error-icon" aria-hidden="true">&#9888;</span>
        <p class="error-message">{{ message() }}</p>
      </div>
      <button type="button" class="retry-btn" (click)="retry.emit()">
        {{ retryLabel() }}
      </button>
    </div>
  `,
  styles: `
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

    .error-content {
      display: flex;
      align-items: center;
      gap: var(--space-2);
    }

    .error-icon {
      font-weight: 700;
    }

    .error-message {
      font-size: var(--text-sm);
      font-weight: 500;
    }

    .retry-btn {
      padding: var(--space-1) var(--space-3);
      background-color: var(--bg-surface);
      color: var(--text-primary);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-md);
      font-size: var(--text-sm);
      font-weight: 600;
    }

    .retry-btn:hover {
      border-color: var(--accent);
    }
  `,
})
export class ErrorState {
  readonly message = input.required<string>();
  readonly retryLabel = input('Retry');
  readonly retry = output<void>();
}
