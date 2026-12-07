import { Component, Input } from '@angular/core';
import type { SprintTask } from '../../models/sprint.model';

@Component({
  selector: 'app-task-card',
  standalone: true,
  templateUrl: './task-card.html',
  styleUrl: './task-card.css'
})
export class TaskCard {
  @Input({ required: true }) task!: SprintTask;
}