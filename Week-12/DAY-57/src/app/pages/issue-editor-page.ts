import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SEED_ISSUES } from '../data/seed-issues';

@Component({
  selector: 'app-issue-editor-page',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="top-bar">
      <a class="btn" routerLink="/issues">&larr; Back to Issues</a>
    </div>

    <section class="card editor-card" aria-labelledby="editor-title">
      <h1 id="editor-title">
        @if (isEditMode()) {
          Edit Issue {{ id() }}
        } @else {
          Create New Issue
        }
      </h1>
      <p class="subtitle">
        @if (isEditMode()) {
          Form layout ready for Day 58 reactive form hydration and validation.
        } @else {
          Form layout ready for Day 58 typed reactive form submission.
        }
      </p>

      <form class="editor-form">
        <div class="field">
          <label for="issue-title">Title</label>
          <input id="issue-title" type="text" [value]="existingIssue()?.title ?? ''" readonly />
        </div>

        <div class="field">
          <label for="issue-desc">Description</label>
          <textarea
            id="issue-desc"
            rows="4"
            [value]="existingIssue()?.description ?? ''"
            readonly
          ></textarea>
        </div>

        <div class="form-actions">
          <button type="button" class="btn btn-primary" disabled>Save (Day 58)</button>
          <a class="btn" routerLink="/issues">Cancel</a>
        </div>
      </form>
    </section>
  `,
  styles: `
    .top-bar {
      margin-bottom: var(--space-4);
    }

    .editor-card {
      display: flex;
      flex-direction: column;
      gap: var(--space-3);
      padding: var(--space-6);
      max-width: 720px;
    }

    .subtitle {
      color: var(--text-secondary);
      font-size: var(--text-sm);
    }

    .editor-form {
      display: flex;
      flex-direction: column;
      gap: var(--space-4);
      margin-top: var(--space-2);
    }

    .field {
      display: flex;
      flex-direction: column;
      gap: var(--space-1);
    }

    .field label {
      font-size: var(--text-sm);
      font-weight: 600;
    }

    .field input,
    .field textarea {
      padding: var(--space-2) var(--space-3);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-md);
      background-color: var(--bg-subtle);
    }

    .form-actions {
      display: flex;
      flex-wrap: wrap;
      gap: var(--space-2);
    }
  `,
})
export class IssueEditorPage {
  readonly id = input<string>();
  private readonly issues = signal(SEED_ISSUES);

  protected readonly isEditMode = computed(() => Boolean(this.id()));
  protected readonly existingIssue = computed(() => {
    const issueId = this.id();
    return issueId ? this.issues().find((item) => item.id === issueId) : undefined;
  });
}
