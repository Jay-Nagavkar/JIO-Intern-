import { Component, EventEmitter, Input, Output } from '@angular/core';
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
  @Input() compact = false;
  @Input() hasActiveFilters = false;
  @Output() toggleHighlight = new EventEmitter<string>();
  @Output() advanceStatus = new EventEmitter<string>();
  @Output() removeTask = new EventEmitter<string>();
}