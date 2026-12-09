import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-loading-skeleton',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="skeleton-group" aria-hidden="true">
      @if (cards() > 0) {
        <div class="skeleton-cards">
          @for (item of cardItems(); track item) {
            <div class="skeleton-card">
              <div class="skeleton-line skeleton-line--short"></div>
              <div class="skeleton-line"></div>
              <div class="skeleton-line skeleton-line--medium"></div>
            </div>
          }
        </div>
      } @else {
        @for (item of lineItems(); track item) {
          <div
            class="skeleton-line"
            [class.skeleton-line--short]="$last && lineItems().length > 1"
          ></div>
        }
      }
    </div>
  `,
  styles: `
    .skeleton-group {
      display: flex;
      flex-direction: column;
      gap: var(--space-3);
    }

    .skeleton-cards {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
      gap: var(--space-4);
    }

    .skeleton-card {
      display: flex;
      flex-direction: column;
      gap: var(--space-2);
      padding: var(--space-4);
      background-color: var(--bg-surface);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-md);
    }

    .skeleton-line {
      height: 0.875rem;
      width: 100%;
      border-radius: var(--radius-sm);
      background: linear-gradient(
        90deg,
        var(--bg-subtle) 25%,
        var(--border-color) 50%,
        var(--bg-subtle) 75%
      );
      background-size: 200% 100%;
      animation: shimmer 1.4s infinite linear;
    }

    .skeleton-line--short {
      width: 45%;
    }

    .skeleton-line--medium {
      width: 70%;
    }

    @keyframes shimmer {
      0% {
        background-position: 200% 0;
      }
      100% {
        background-position: -200% 0;
      }
    }
  `,
})
export class LoadingSkeleton {
  readonly lines = input(3);
  readonly cards = input(0);

  protected readonly lineItems = computed(() =>
    Array.from({ length: Math.max(0, this.lines()) }, (_, i) => i),
  );
  protected readonly cardItems = computed(() =>
    Array.from({ length: Math.max(0, this.cards()) }, (_, i) => i),
  );
}
