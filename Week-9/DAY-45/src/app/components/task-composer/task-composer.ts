import { Component, input, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import type {
  CreateTaskPayload,
  TaskCategory,
  TaskPriority
} from '../../models/sprint.model';

@Component({
  selector: 'app-task-composer',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './task-composer.html',
  styleUrl: './task-composer.css'
})
export class TaskComposer {
  readonly categories = input.required<readonly TaskCategory[]>();
  readonly createTask = output<CreateTaskPayload>();

  draftTitle = '';
  draftCategory: TaskCategory = 'Architecture';
  draftPriority: TaskPriority = 'medium';
  draftHours = 2;

  get canSubmit(): boolean {
    return (
      this.draftTitle.trim().length >= 3 &&
      Number.isFinite(this.draftHours) &&
      this.draftHours >= 1 &&
      this.draftHours <= 16
    );
  }

  submitTask(): void {
    if (!this.canSubmit) {
      return;
    }

    this.createTask.emit({
      title: this.draftTitle.trim(),
      category: this.draftCategory,
      priority: this.draftPriority,
      estimateHours: Math.round(this.draftHours)
    });

    this.draftTitle = '';
    this.draftPriority = 'medium';
    this.draftHours = 2;
  }
}