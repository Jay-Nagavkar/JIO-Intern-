import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  signal,
} from '@angular/core';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { IssueCategory, IssuePriority, IssueStatus } from '../models/issue.model';
import { IssueStore } from '../services/issue-store';

export function noWhitespaceValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = typeof control.value === 'string' ? control.value : '';
    return value.trim().length === 0 ? { whitespace: true } : null;
  };
}

export function criticalPriorityValidator(): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const priority = group.get('priority')?.value as IssuePriority | undefined;
    if (priority !== 'critical') {
      return null;
    }
    const repro = String(group.get('reproductionSteps')?.value ?? '').trim();
    const justification = String(group.get('severityJustification')?.value ?? '').trim();
    const errors: Record<string, boolean> = {};
    if (!repro) {
      errors['reproRequiredForCritical'] = true;
    }
    if (!justification) {
      errors['justificationRequiredForCritical'] = true;
    }
    return Object.keys(errors).length > 0 ? errors : null;
  };
}

interface IssueFormModel {
  title: FormControl<string>;
  description: FormControl<string>;
  status: FormControl<IssueStatus>;
  priority: FormControl<IssuePriority>;
  category: FormControl<IssueCategory>;
  assignee: FormControl<string>;
  reproductionSteps: FormControl<string>;
  severityJustification: FormControl<string>;
}

@Component({
  selector: 'app-issue-editor-page',
  imports: [RouterLink, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="top-bar">
      <a class="btn" [routerLink]="isEditMode() ? ['/issues', id()] : ['/issues']">
        &larr; Cancel Edit
      </a>
    </div>

    <section class="card editor-card" aria-labelledby="editor-title">
      <h1 id="editor-title">
        @if (isEditMode()) {
          Edit Issue {{ id() }}
        } @else {
          Create New Issue
        }
      </h1>

      @if (store.error(); as err) {
        <div class="error-box" role="alert">
          <p>{{ err }}</p>
        </div>
      }

      <form class="editor-form" [formGroup]="form" (ngSubmit)="onSubmit()">
        <div class="field">
          <label for="issue-title">Title *</label>
          <input
            id="issue-title"
            type="text"
            formControlName="title"
            [attr.aria-invalid]="showControlError('title')"
            aria-describedby="title-error"
          />
          @if (showControlError('title')) {
            <p id="title-error" class="field-error" role="alert">
              Title is required (5&ndash;100 non-whitespace characters).
            </p>
          }
        </div>

        <div class="field">
          <label for="issue-desc">Description *</label>
          <textarea
            id="issue-desc"
            rows="4"
            formControlName="description"
            [attr.aria-invalid]="showControlError('description')"
            aria-describedby="desc-error"
          ></textarea>
          @if (showControlError('description')) {
            <p id="desc-error" class="field-error" role="alert">
              Description must be at least 10 characters.
            </p>
          }
        </div>

        <div class="row-3">
          <div class="field">
            <label for="issue-status">Status *</label>
            <select id="issue-status" formControlName="status">
              <option value="open">Open</option>
              <option value="in-progress">In Progress</option>
              <option value="in-review">In Review</option>
              <option value="done">Done</option>
            </select>
          </div>

          <div class="field">
            <label for="issue-priority">Priority *</label>
            <select id="issue-priority" formControlName="priority">
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
            </select>
          </div>

          <div class="field">
            <label for="issue-category">Category *</label>
            <select id="issue-category" formControlName="category">
              <option value="bug">Bug</option>
              <option value="feature">Feature</option>
              <option value="task">Task</option>
            </select>
          </div>
        </div>

        <div class="field">
          <label for="issue-assignee">Assignee</label>
          <input
            id="issue-assignee"
            type="text"
            formControlName="assignee"
            placeholder="e.g. Ananya"
          />
        </div>

        <div class="field">
          <label for="issue-repro">
            Reproduction Steps
            @if (form.controls.priority.value === 'critical') {
              <span>* (Required for Critical)</span>
            }
          </label>
          <textarea
            id="issue-repro"
            rows="3"
            formControlName="reproductionSteps"
            [attr.aria-invalid]="showCriticalError('reproRequiredForCritical')"
            aria-describedby="repro-error"
          ></textarea>
          @if (showCriticalError('reproRequiredForCritical')) {
            <p id="repro-error" class="field-error" role="alert">
              Reproduction steps are required when priority is critical.
            </p>
          }
        </div>

        <div class="field">
          <label for="issue-severity">
            Severity Justification
            @if (form.controls.priority.value === 'critical') {
              <span>* (Required for Critical)</span>
            }
          </label>
          <textarea
            id="issue-severity"
            rows="2"
            formControlName="severityJustification"
            [attr.aria-invalid]="showCriticalError('justificationRequiredForCritical')"
            aria-describedby="severity-error"
          ></textarea>
          @if (showCriticalError('justificationRequiredForCritical')) {
            <p id="severity-error" class="field-error" role="alert">
              Severity justification is required when priority is critical.
            </p>
          }
        </div>

        <div class="form-actions">
          <button type="submit" class="btn btn-primary" [disabled]="submitting()">
            @if (isEditMode()) {
              Save Changes
            } @else {
              Create Issue
            }
          </button>
          <button type="button" class="btn" (click)="resetChanges()">Reset Changes</button>
          <a class="btn" [routerLink]="isEditMode() ? ['/issues', id()] : ['/issues']"
            >Cancel Edit</a
          >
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
      max-width: 760px;
    }

    .editor-form {
      display: flex;
      flex-direction: column;
      gap: var(--space-4);
    }

    .row-3 {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
      gap: var(--space-3);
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
    .field select,
    .field textarea {
      padding: var(--space-2) var(--space-3);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-md);
      background-color: var(--bg-surface);
      font-size: var(--text-sm);
    }

    .field-error {
      color: var(--danger-fg);
      font-size: var(--text-xs);
      font-weight: 600;
    }

    .error-box {
      padding: var(--space-3);
      background-color: var(--danger-bg);
      color: var(--danger-fg);
      border: 1px solid var(--danger);
      border-radius: var(--radius-md);
      font-size: var(--text-sm);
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
  protected readonly store = inject(IssueStore);
  private readonly router = inject(Router);

  protected readonly submitted = signal(false);
  protected readonly submitting = signal(false);
  protected readonly isEditMode = computed(() => Boolean(this.id()));

  protected readonly form = new FormGroup<IssueFormModel>(
    {
      title: new FormControl('', {
        nonNullable: true,
        validators: [
          Validators.required,
          Validators.minLength(5),
          Validators.maxLength(100),
          noWhitespaceValidator(),
        ],
      }),
      description: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, Validators.minLength(10), noWhitespaceValidator()],
      }),
      status: new FormControl<IssueStatus>('open', { nonNullable: true }),
      priority: new FormControl<IssuePriority>('medium', { nonNullable: true }),
      category: new FormControl<IssueCategory>('bug', { nonNullable: true }),
      assignee: new FormControl('', { nonNullable: true }),
      reproductionSteps: new FormControl('', { nonNullable: true }),
      severityJustification: new FormControl('', { nonNullable: true }),
    },
    { validators: criticalPriorityValidator() },
  );

  constructor() {
    effect(() => {
      const issueId = this.id();
      if (issueId) {
        const existing = this.store.issues().find((item) => item.id === issueId);
        if (existing) {
          this.hydrateForm(existing);
        } else {
          this.store.loadIssueById(issueId);
        }
      }
    });

    effect(() => {
      const selected = this.store.selectedIssue();
      if (selected && selected.id === this.id()) {
        this.hydrateForm(selected);
      }
    });
  }

  protected showControlError(name: keyof IssueFormModel): boolean {
    const ctrl = this.form.controls[name];
    return ctrl.invalid && (ctrl.touched || this.submitted());
  }

  protected showCriticalError(errorKey: string): boolean {
    return Boolean(this.form.errors?.[errorKey]) && (this.form.touched || this.submitted());
  }

  protected resetChanges(): void {
    const issueId = this.id();
    if (issueId) {
      const existing =
        this.store.issues().find((item) => item.id === issueId) ?? this.store.selectedIssue();
      if (existing) {
        this.hydrateForm(existing);
        this.submitted.set(false);
        return;
      }
    }
    this.form.reset({
      title: '',
      description: '',
      status: 'open',
      priority: 'medium',
      category: 'bug',
      assignee: '',
      reproductionSteps: '',
      severityJustification: '',
    });
    this.submitted.set(false);
  }

  protected onSubmit(): void {
    this.submitted.set(true);
    this.form.markAllAsTouched();
    if (this.form.invalid) {
      return;
    }

    const raw = this.form.getRawValue();
    const payload = {
      title: raw.title.trim(),
      description: raw.description.trim(),
      status: raw.status,
      priority: raw.priority,
      category: raw.category,
      assignee: raw.assignee.trim(),
      reproductionSteps: raw.reproductionSteps.trim(),
      severityJustification: raw.severityJustification.trim(),
    };

    this.submitting.set(true);
    const issueId = this.id();

    if (issueId) {
      this.store.updateIssue(issueId, payload).subscribe({
        next: (updated) => {
          this.submitting.set(false);
          void this.router.navigate(['/issues', updated.id]);
        },
        error: () => {
          this.submitting.set(false);
        },
      });
    } else {
      this.store.createIssue(payload).subscribe({
        next: (created) => {
          this.submitting.set(false);
          void this.router.navigate(['/issues', created.id]);
        },
        error: () => {
          this.submitting.set(false);
        },
      });
    }
  }

  private hydrateForm(issue: {
    title: string;
    description: string;
    status: IssueStatus;
    priority: IssuePriority;
    category: IssueCategory;
    assignee: string;
    reproductionSteps: string;
    severityJustification: string;
  }): void {
    this.form.patchValue({
      title: issue.title,
      description: issue.description,
      status: issue.status,
      priority: issue.priority,
      category: issue.category,
      assignee: issue.assignee,
      reproductionSteps: issue.reproductionSteps,
      severityJustification: issue.severityJustification,
    });
    this.form.markAsPristine();
  }
}
