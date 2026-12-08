import { Component, input, output } from '@angular/core';
import type { SprintTask } from '../../models/sprint.model';

@Component({
  selector: 'app-task-card',
  standalone: true,
  templateUrl: './task-card.html',
  styleUrl: './task-card.css'
})
export class TaskCard {
  readonly task = input.required<SprintTask>();
  readonly selected = input<boolean>(false);
  readonly editing = input<boolean>(false);

  readonly selectTask = output<string>();
  readonly editTask = output<string>();
  readonly toggleHighlight = output<string>();
  readonly advanceStatus = output<string>();
  readonly removeTask = output<string>();

  get nextStageLabel(): string {
    const status = this.task().status;
    if (status === 'backlog') {
      return 'Start Task';
    }
    if (status === 'in-progress') {
      return 'Mark Done';
    }
    return 'Completed';
  }
}