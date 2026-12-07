import { Component, EventEmitter, Input, Output } from '@angular/core';
import type { SprintTask } from '../../models/sprint.model';

@Component({
  selector: 'app-task-card',
  standalone: true,
  templateUrl: './task-card.html',
  styleUrl: './task-card.css'
})
export class TaskCard {
  @Input({ required: true }) task!: SprintTask;
  @Output() toggleHighlight = new EventEmitter<string>();
  @Output() advanceStatus = new EventEmitter<string>();
  @Output() removeTask = new EventEmitter<string>();

  get nextStageLabel(): string {
    if (this.task.status === 'backlog') {
      return 'Start Task';
    }
    if (this.task.status === 'in-progress') {
      return 'Mark Done';
    }
    return 'Completed';
  }
}