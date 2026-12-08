import { Component, input, output, signal } from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import type {
  CreateTaskPayload,
  TaskCategory,
  TaskPriority
} from '../../models/sprint.model';
import {
  highPriorityPolicyValidator,
  trimmedMinLengthValidator
} from '../../validators/sprint.validators';

interface TaskFormControls {
  title: FormControl<string>;
  category: FormControl<TaskCategory>;
  priority: FormControl<TaskPriority>;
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
  readonly createTask = output<CreateTaskPayload>();

  readonly submitted = signal<boolean>(false);
  readonly lastCreatedTitle = signal<string>('');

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
    this.lastCreatedTitle.set('');

    if (this.taskForm.invalid) {
      this.taskForm.markAllAsTouched();
      return;
    }

    const raw = this.taskForm.getRawValue();
    const cleanTitle = raw.title.trim();

    this.createTask.emit({
      title: cleanTitle,
      category: raw.category,
      priority: raw.priority,
      estimateHours: Math.round(raw.estimateHours),
      acceptanceNotes: raw.acceptanceNotes.trim()
    });

    this.lastCreatedTitle.set(cleanTitle);
    this.resetForm();
  }

  resetForm(): void {
    this.submitted.set(false);
    this.taskForm.reset({
      title: '',
      category: 'Architecture',
      priority: 'medium',
      estimateHours: 2,
      acceptanceNotes: ''
    });
  }
}