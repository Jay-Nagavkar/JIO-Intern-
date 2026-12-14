import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-activity-telemetry-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="page-head" aria-labelledby="activity-title">
      <div>
        <h1 id="activity-title">Activity &amp; HTTP Telemetry</h1>
        <p class="subtitle">
          Live interceptor request logs and simulated API error controls will be wired on Day 58.
        </p>
      </div>
    </section>

    <div class="panels">
      <section class="card panel" aria-labelledby="audit-title">
        <h2 id="audit-title">Issue Mutation Audit Log</h2>
        <p class="empty-text">No mutations recorded yet in this session.</p>
      </section>

      <section class="card panel" aria-labelledby="telemetry-title">
        <h2 id="telemetry-title">HTTP Request Telemetry</h2>
        <p class="empty-text">Waiting for trackitApiInterceptor integration on Day 58.</p>
      </section>
    </div>
  `,
  styles: `
    .page-head {
      margin-bottom: var(--space-4);
    }

    .subtitle {
      color: var(--text-secondary);
      font-size: var(--text-sm);
    }

    .panels {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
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

    .empty-text {
      color: var(--text-secondary);
      font-size: var(--text-sm);
    }
  `,
})
export class ActivityTelemetryPage {}
