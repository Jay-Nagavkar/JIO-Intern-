import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-spinner',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span class="spinner-wrap" role="status">
      <span class="spinner-ring" aria-hidden="true"></span>
      <span class="visually-hidden">{{ label() }}</span>
    </span>
  `,
  styles: `
    .spinner-wrap {
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }

    .spinner-ring {
      width: 1.25rem;
      height: 1.25rem;
      border: 2px solid var(--border-color);
      border-top-color: var(--accent);
      border-radius: var(--radius-full);
      animation: spin 0.7s linear infinite;
    }

    @keyframes spin {
      to {
        transform: rotate(360deg);
      }
    }
  `,
})
export class Spinner {
  readonly label = input('Loading...');
}
