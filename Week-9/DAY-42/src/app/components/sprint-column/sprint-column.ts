import { Component, Input } from '@angular/core';
import type { SprintTask } from '../../models/sprint.model';
import { TaskCard } from '../task-card/task-card';

@Component({
  selector: 'app-sprint-column',
  standalone: true,
  imports: [TaskCard],
  templateUrl: './sprint-column.html',
  styleUrl: './sprint-column.css'
})
export class SprintColumn {
  @Input({ required: true }) heading!: string;
  @Input({ required: true }) tasks: readonly SprintTask[] = [];
}