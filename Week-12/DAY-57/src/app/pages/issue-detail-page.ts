import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SEED_ISSUES } from '../data/seed-issues';
import { StatusBadge } from '../shared/status-badge';

@Component({
  selector: 'app-issue-detail-page',
  imports: [RouterLink, StatusBadge],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="top-bar">
      <a class="btn" routerLink="/issues">&larr; Back to Issues</a>
      @if (issue(); as item) {
        <div class="actions">
          <a class="btn btn-primary" [routerLink]="['/issues', item.id, 'edit']">Edit Issue</a>
        </div>
      }
    </div>

    @if (issue(); as item) {
      <article class="card detail-card">
        <header class="detail-head">
          <span class="issue-id">{{ item.id }}</span>
          <h1>{{ item.title }}</h1>
          <div class="badges">
            <app-status-badge [status]="item.status" />
            <span class="meta-pill">Priority: {{ item.priority }}</span>
            <span class="meta-pill">Category: {{ item.category }}</span>
            <span class="meta-pill">Assignee: {{ item.assignee || 'Unassigned' }}</span>
          </div>
        </header>

        <section class="detail-section">
          <h2>Description</h2>
          <p>{{ item.description }}</p>
        </section>

        @if (item.reproductionSteps) {
          <section class="detail-section">
            <h2>Reproduction Steps</h2>
            <p>{{ item.reproductionSteps }}</p>
          </section>
        }

        @if (item.severityJustification) {
          <section class="detail-section">
            <h2>Severity Justification</h2>
            <p>{{ item.severityJustification }}</p>
          </section>
        }

        <section class="detail-section">
          <h2>Comments ({{ item.comments.length }})</h2>
          <ul class="comment-list">
            @for (comment of item.comments; track comment.id) {
              <li class="comment-item">
                <strong>{{ comment.author }}</strong>
                <p>{{ comment.body }}</p>
              </li>
            } @empty {
              <li class="empty-text">No comments yet.</li>
            }
          </ul>
        </section>
      </article>
    } @else {
      <section class="error-box" role="alert">
        <p>Issue "{{ id() }}" was not found.</p>
        <a class="btn" routerLink="/issues">Return to Issues</a>
      </section>
    }
  `,
  styles: `
    .top-bar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: var(--space-3);
      margin-bottom: var(--space-4);
    }

    .actions {
      display: flex;
      gap: var(--space-2);
    }

    .detail-card {
      display: flex;
      flex-direction: column;
      gap: var(--space-5);
      padding: var(--space-6);
    }

    .detail-head {
      display: flex;
      flex-direction: column;
      gap: var(--space-2);
      padding-bottom: var(--space-4);
      border-bottom: 1px solid var(--border-color);
    }

    .issue-id {
      font-family: var(--font-mono);
      font-size: var(--text-xs);
      color: var(--text-secondary);
      font-weight: 600;
    }

    .badges {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--space-2);
    }

    .meta-pill {
      padding: 0.125rem var(--space-2);
      background-color: var(--bg-subtle);
      border-radius: var(--radius-sm);
      font-size: var(--text-xs);
      font-weight: 600;
      text-transform: capitalize;
    }

    .detail-section {
      display: flex;
      flex-direction: column;
      gap: var(--space-2);
    }

    .detail-section h2 {
      font-size: var(--text-base);
    }

    .comment-list {
      list-style: none;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: var(--space-3);
    }

    .comment-item {
      padding: var(--space-3);
      background-color: var(--bg-subtle);
      border-radius: var(--radius-md);
      font-size: var(--text-sm);
    }

    .empty-text {
      color: var(--text-secondary);
      font-size: var(--text-sm);
    }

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
  `,
})
export class IssueDetailPage {
  readonly id = input.required<string>();
  private readonly issues = signal(SEED_ISSUES);

  protected readonly issue = computed(() => this.issues().find((item) => item.id === this.id()));
}
