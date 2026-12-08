import { Component, effect, input, output, signal } from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import type {
  ColumnStatus,
  CreateTaskPayload,
  SprintTask,
  TaskCategory,
  TaskPriority,
  UpdateTaskPayload
} from '../../models/sprint.model';
import {
  highPriorityPolicyValidator,
  trimmedMinLengthValidator
} from '../../validators/sprint.validators';

interface TaskFormControls {
  title: FormControl<string>;
  category: FormControl<TaskCategory>;
  priority: FormControl<TaskPriority>;
  status: FormControl<ColumnStatus>;
  estimateHours: FormControl<number>;
  acceptanceNotes: FormControl<string>;
}

@Component({
  selector: 'app-task-composer',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './task-composer.html',
  styleUrl: './task-composer.css'
})
export class TaskComposer {
  readonly categories = input.required<readonly TaskCategory[]>();
  readonly editingTask = input<SprintTask | null>(null);

  readonly createTask = output<CreateTaskPayload>();
  readonly updateTask = output<UpdateTaskPayload>();
  readonly cancelEdit = output<void>();

  readonly submitted = signal<boolean>(false);
  readonly feedbackMessage = signal<string>('');

  readonly taskForm = new FormGroup<TaskFormControls>(
    {
      title: new FormControl<string>('', {
        nonNullable: true,
        validators: [
          Validators.required,
          trimmedMinLengthValidator(4),
          Validators.maxLength(80)
        ]
      }),
      category: new FormControl<TaskCategory>('Architecture', {
        nonNullable: true,
        validators: [Validators.required]
      }),
      priority: new FormControl<TaskPriority>('medium', {
        nonNullable: true,
        validators: [Validators.required]
      }),
      status: new FormControl<ColumnStatus>('backlog', {
        nonNullable: true,
        validators: [Validators.required]
      }),
      estimateHours: new FormControl<number>(2, {
        nonNullable: true,
        validators: [Validators.required, Validators.min(1), Validators.max(16)]
      }),
      acceptanceNotes: new FormControl<string>('', {
        nonNullable: true,
        validators: [Validators.maxLength(240)]
      })
    },
    {
      validators: [highPriorityPolicyValidator]
    }
  );

  constructor() {
    effect(() => {
      const target = this.editingTask();
      this.submitted.set(false);
      this.feedbackMessage.set('');

      if (target) {
        this.taskForm.reset({
          title: target.title,
          category: target.category,
          priority: target.priority,
          status: target.status,
          estimateHours: target.estimateHours,
          acceptanceNotes: target.acceptanceNotes
        });
      } else {
        this.taskForm.reset({
          title: '',
          category: 'Architecture',
          priority: 'medium',
          status: 'backlog',
          estimateHours: 2,
          acceptanceNotes: ''
        });
      }
    });
  }

  get isEditMode(): boolean {
    return this.editingTask() !== null;
  }

  shouldShowError(controlName: keyof TaskFormControls): boolean {
    const control = this.taskForm.controls[controlName];
    return control.invalid && (control.touched || control.dirty || this.submitted());
  }

  get titleErrorMessage(): string | null {
    if (!this.shouldShowError('title')) {
      return null;
    }
    const errors = this.taskForm.controls.title.errors;
    if (!errors) {
      return null;
    }
    if (errors['required'] || errors['whitespaceOnly']) {
      return 'Deliverable title is required and cannot be blank.';
    }
    if (errors['trimmedMinLength']) {
      return 'Title must contain at least 4 non-space characters.';
    }
    if (errors['maxlength']) {
      return 'Title cannot exceed 80 characters.';
    }
    return 'Please enter a valid deliverable title.';
  }

  get hoursErrorMessage(): string | null {
    if (!this.shouldShowError('estimateHours')) {
      return null;
    }
    const errors = this.taskForm.controls.estimateHours.errors;
    if (!errors) {
      return null;
    }
    if (errors['required']) {
      return 'Estimated effort hours are required.';
    }
    if (errors['min']) {
      return 'Estimate must be at least 1 hour.';
    }
    if (errors['max']) {
      return 'Estimate cannot exceed 16 hours per deliverable.';
    }
    return 'Enter a valid hour estimate.';
  }

  get notesErrorMessage(): string | null {
    if (!this.shouldShowError('acceptanceNotes')) {
      return null;
    }
    const errors = this.taskForm.controls.acceptanceNotes.errors;
    if (errors?.['maxlength']) {
      return 'Acceptance notes cannot exceed 240 characters.';
    }
    return null;
  }

  get policyErrorMessage(): string | null {
    const showGroupError =
      this.submitted() ||
      this.taskForm.controls.priority.touched ||
      this.taskForm.controls.estimateHours.touched ||
      this.taskForm.controls.acceptanceNotes.touched;

    if (!showGroupError || !this.taskForm.errors?.['highPriorityPolicy']) {
      return null;
    }

    return 'High-priority deliverables require at least 2 estimated hours and 15+ characters of acceptance notes.';
  }

  onSubmit(): void {
    this.submitted.set(true);
    this.feedbackMessage.set('');

    if (this.taskForm.invalid) {
      this.taskForm.markAllAsTouched();
      return;
    }

    const raw = this.taskForm.getRawValue();
    const cleanTitle = raw.title.trim();
    const cleanNotes = raw.acceptanceNotes.trim();
    const roundedHours = Math.round(raw.estimateHours);
    const activeEdit = this.editingTask();

    if (activeEdit) {
      this.updateTask.emit({
        id: activeEdit.id,
        title: cleanTitle,
        category: raw.category,
        priority: raw.priority,
        status: raw.status,
        estimateHours: roundedHours,
        acceptanceNotes: cleanNotes
      });
      this.feedbackMessage.set(`Saved updates to "${cleanTitle}".`);
    } else {
      this.createTask.emit({
        title: cleanTitle,
        category: raw.category,
        priority: raw.priority,
        estimateHours: roundedHours,
        acceptanceNotes: cleanNotes
      });
      this.resetForm();
      this.feedbackMessage.set(`Added "${cleanTitle}" to Backlog.`);
    }
  }

  resetForm(): void {
    this.submitted.set(false);
    this.feedbackMessage.set('');
    const activeEdit = this.editingTask();

    if (activeEdit) {
      this.taskForm.reset({
        title: activeEdit.title,
        category: activeEdit.category,
        priority: activeEdit.priority,
        status: activeEdit.status,
        estimateHours: activeEdit.estimateHours,
        acceptanceNotes: activeEdit.acceptanceNotes
      });
    } else {
      this.taskForm.reset({
        title: '',
        category: 'Architecture',
        priority: 'medium',
        status: 'backlog',
        estimateHours: 2,
        acceptanceNotes: ''
      });
    }
  }

  handleCancel(): void {
    this.submitted.set(false);
    this.feedbackMessage.set('');
    this.cancelEdit.emit();
  }
}