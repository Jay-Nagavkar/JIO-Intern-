import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found-page',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="card not-found" aria-labelledby="nf-title">
      <h1 id="nf-title">404 &mdash; Page Not Found</h1>
      <p>The route you requested does not exist in TrackIt.</p>
      <a class="btn btn-primary" routerLink="/">Back to Dashboard</a>
    </section>
  `,
  styles: `
    .not-found {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: var(--space-3);
      padding: var(--space-6);
      max-width: 520px;
    }

    .not-found p {
      color: var(--text-secondary);
      font-size: var(--text-sm);
    }
  `,
})
export class NotFoundPage {}
