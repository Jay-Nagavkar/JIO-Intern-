import { Component, input, output } from '@angular/core';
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
  readonly heading = input.required<string>();
  readonly tasks = input.required<readonly SprintTask[]>();
  readonly selectedTaskId = input<string | null>(null);
  readonly editingTaskId = input<string | null>(null);
  readonly compact = input<boolean>(false);
  readonly hasActiveFilters = input<boolean>(false);

  readonly selectTask = output<string>();
  readonly editTask = output<string>();
  readonly toggleHighlight = output<string>();
  readonly advanceStatus = output<string>();
  readonly removeTask = output<string>();
}