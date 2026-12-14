import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Issue } from '../models/issue.model';
import { StatusBadge } from './status-badge';

@Component({
  selector: 'app-issue-card',
  imports: [RouterLink, StatusBadge],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <article class="issue-card card">
      <div class="issue-top">
        <span class="issue-id">{{ issue().id }}</span>
        <div class="issue-badges">
          <app-status-badge [status]="issue().status" />
          <span class="priority-pill" [attr.data-priority]="issue().priority">
            {{ issue().priority }}
          </span>
        </div>
      </div>

      <h3 class="issue-title">
        <a [routerLink]="['/issues', issue().id]" (click)="openIssue.emit(issue().id)">
          {{ issue().title }}
        </a>
      </h3>

      <p class="issue-desc">{{ issue().description }}</p>

      <div class="issue-meta">
        <span>Category: {{ issue().category }}</span>
        <span>Assignee: {{ issue().assignee || 'Unassigned' }}</span>
        <a class="edit-link" [routerLink]="['/issues', issue().id, 'edit']">Edit</a>
      </div>
    </article>
  `,
  styles: `
    .issue-card {
      display: flex;
      flex-direction: column;
      gap: var(--space-2);
      padding: var(--space-4);
      min-width: 0;
    }

    .issue-top {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: var(--space-2);
    }

    .issue-id {
      font-family: var(--font-mono);
      font-size: var(--text-xs);
      color: var(--text-secondary);
      font-weight: 600;
    }

    .issue-badges {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--space-2);
    }

    .priority-pill {
      padding: 0.125rem var(--space-2);
      border-radius: var(--radius-sm);
      font-size: var(--text-xs);
      font-weight: 600;
      text-transform: capitalize;
    }

    .priority-pill[data-priority='low'] {
      background-color: var(--priority-low-bg);
      color: var(--priority-low-fg);
    }

    .priority-pill[data-priority='medium'] {
      background-color: var(--priority-medium-bg);
      color: var(--priority-medium-fg);
    }

    .priority-pill[data-priority='high'] {
      background-color: var(--priority-high-bg);
      color: var(--priority-high-fg);
    }

    .priority-pill[data-priority='critical'] {
      background-color: var(--priority-critical-bg);
      color: var(--priority-critical-fg);
    }

    .issue-title {
      font-size: var(--text-base);
      overflow-wrap: anywhere;
    }

    .issue-title a {
      color: var(--text-primary);
      text-decoration: none;
    }

    .issue-title a:hover {
      color: var(--accent);
      text-decoration: underline;
    }

    .issue-desc {
      font-size: var(--text-sm);
      color: var(--text-secondary);
      overflow-wrap: anywhere;
    }

    .issue-meta {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--space-3);
      padding-top: var(--space-2);
      border-top: 1px solid var(--bg-subtle);
      font-size: var(--text-xs);
      color: var(--text-secondary);
    }

    .edit-link {
      margin-left: auto;
      font-weight: 600;
      text-decoration: none;
    }

    .edit-link:hover {
      text-decoration: underline;
    }
  `,
})
export class IssueCard {
  readonly issue = input.required<Issue>();
  readonly openIssue = output<string>();
}
