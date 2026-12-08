import { Component, inject } from '@angular/core';
import type { ColumnStatus, TaskPriority } from '../../models/sprint.model';
import { SprintStore } from '../../services/sprint-store';

@Component({
  selector: 'app-task-inspector',
  standalone: true,
  templateUrl: './task-inspector.html',
  styleUrl: './task-inspector.css'
})
export class TaskInspector {
  readonly store = inject(SprintStore);

  onStatusChange(taskId: string, event: Event): void {
    const select = event.target as HTMLSelectElement;
    this.store.updateTaskStatus(taskId, select.value as ColumnStatus);
  }

  onPriorityChange(taskId: string, event: Event): void {
    const select = event.target as HTMLSelectElement;
    this.store.updateTaskPriority(taskId, select.value as TaskPriority);
  }
}