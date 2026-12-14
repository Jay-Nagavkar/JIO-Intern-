import { ChangeDetectionStrategy, Component, effect, inject, input, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { IssuePriority, IssueStatus } from '../models/issue.model';
import { IssueStore } from '../services/issue-store';
import { StatusBadge } from '../shared/status-badge';

@Component({
  selector: 'app-issue-detail-page',
  imports: [RouterLink, ReactiveFormsModule, StatusBadge],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="top-bar">
      <a class="btn" routerLink="/issues">&larr; Back to Issues</a>
      @if (store.selectedIssue(); as item) {
        <div class="actions">
          <a class="btn btn-primary" [routerLink]="['/issues', item.id, 'edit']">Edit Issue</a>
          @if (!confirmingDelete()) {
            <button type="button" class="btn btn-danger" (click)="confirmingDelete.set(true)">
              Delete
            </button>
          } @else {
            <button type="button" class="btn btn-danger" (click)="confirmDelete(item.id)">
              Confirm Delete
            </button>
            <button type="button" class="btn" (click)="confirmingDelete.set(false)">Cancel</button>
          }
        </div>
      }
    </div>

    @if (store.loading()) {
      <div class="card loading-box" aria-busy="true">
        <p>Loading issue {{ id() }}...</p>
      </div>
    } @else if (store.error(); as err) {
      <section class="error-box" role="alert">
        <p>{{ err }}</p>
        <div class="actions">
          <button type="button" class="btn" (click)="store.loadIssueById(id())">Retry</button>
          <a class="btn" routerLink="/issues">Return to Issues</a>
        </div>
      </section>
    } @else if (store.selectedIssue(); as item) {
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

        <section class="transitions" aria-label="Quick transitions">
          <div class="transition-field">
            <label for="detail-status">Status</label>
            <select
              id="detail-status"
              [value]="item.status"
              (change)="onStatusChange(item.id, $event)"
            >
              <option value="open">Open</option>
              <option value="in-progress">In Progress</option>
              <option value="in-review">In Review</option>
              <option value="done">Done</option>
            </select>
          </div>

          <div class="transition-field">
            <label for="detail-priority">Priority</label>
            <select
              id="detail-priority"
              [value]="item.priority"
              (change)="onPriorityChange(item.id, $event)"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
            </select>
          </div>
        </section>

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

          <form class="comment-form" (submit)="submitComment($event, item.id)">
            <label for="comment-body" class="visually-hidden">Add a comment</label>
            <textarea
              id="comment-body"
              rows="2"
              placeholder="Write a comment..."
              [formControl]="commentControl"
            ></textarea>
            <button
              type="submit"
              class="btn btn-primary"
              [disabled]="commentControl.invalid || submittingComment()"
            >
              Post Comment
            </button>
          </form>
        </section>
      </article>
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
      flex-wrap: wrap;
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

    .transitions {
      display: flex;
      flex-wrap: wrap;
      gap: var(--space-4);
    }

    .transition-field {
      display: flex;
      flex-direction: column;
      gap: var(--space-1);
    }

    .transition-field label {
      font-size: var(--text-xs);
      font-weight: 600;
      color: var(--text-secondary);
    }

    .transition-field select {
      padding: var(--space-2) var(--space-3);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-md);
      background-color: var(--bg-surface);
      font-size: var(--text-sm);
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

    .comment-form {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: var(--space-2);
      margin-top: var(--space-2);
    }

    .comment-form textarea {
      width: 100%;
      padding: var(--space-2) var(--space-3);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-md);
      background-color: var(--bg-surface);
      font-size: var(--text-sm);
    }

    .empty-text,
    .loading-box {
      color: var(--text-secondary);
      font-size: var(--text-sm);
      padding: var(--space-5);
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
  protected readonly store = inject(IssueStore);
  private readonly router = inject(Router);

  protected readonly confirmingDelete = signal(false);
  protected readonly submittingComment = signal(false);
  protected readonly commentControl = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, Validators.minLength(2)],
  });

  constructor() {
    effect(() => {
      const currentId = this.id();
      this.confirmingDelete.set(false);
      this.store.loadIssueById(currentId);
    });
  }

  protected onStatusChange(id: string, event: Event): void {
    const status = (event.target as HTMLSelectElement).value as IssueStatus;
    this.store.updateIssue(id, { status }).subscribe();
  }

  protected onPriorityChange(id: string, event: Event): void {
    const priority = (event.target as HTMLSelectElement).value as IssuePriority;
    this.store.updateIssue(id, { priority }).subscribe();
  }

  protected submitComment(event: Event, id: string): void {
    event.preventDefault();
    const body = this.commentControl.value.trim();
    if (!body) {
      return;
    }
    this.submittingComment.set(true);
    this.store.addComment(id, 'Jay', body).subscribe({
      next: () => {
        this.commentControl.reset('');
        this.submittingComment.set(false);
      },
      error: () => {
        this.submittingComment.set(false);
      },
    });
  }

  protected confirmDelete(id: string): void {
    this.store.deleteIssue(id).subscribe({
      next: () => {
        void this.router.navigate(['/issues']);
      },
    });
  }
}
