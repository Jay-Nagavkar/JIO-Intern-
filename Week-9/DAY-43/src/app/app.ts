import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AppFooter } from './components/app-footer/app-footer';
import { MetricCard } from './components/metric-card/metric-card';
import { Navbar } from './components/navbar/navbar';
import { SprintColumn } from './components/sprint-column/sprint-column';
import type {
  ColumnStatus,
  SprintMetric,
  SprintTask,
  TaskPriority
} from './models/sprint.model';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [FormsModule, Navbar, MetricCard, SprintColumn, AppFooter],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  draftTitle = '';
  draftPriority: TaskPriority = 'medium';
  compactDensity = false;

  tasks: SprintTask[] = [
    {
      id: 't1',
      title: 'Scaffold standalone component tree',
      category: 'Architecture',
      priority: 'high',
      status: 'done',
      estimateHours: 2,
      highlighted: false
    },
    {
      id: 't2',
      title: 'Configure scoped component CSS rules',
      category: 'Styling',
      priority: 'medium',
      status: 'in-progress',
      estimateHours: 3,
      highlighted: true
    },
    {
      id: 't3',
      title: 'Practice interpolation and property bindings',
      category: 'Templates',
      priority: 'high',
      status: 'backlog',
      estimateHours: 3,
      highlighted: false
    },
    {
      id: 't4',
      title: 'Add keyboard event handlers for quick entry',
      category: 'Events',
      priority: 'low',
      status: 'backlog',
      estimateHours: 2,
      highlighted: false
    }
  ];

  get completionPercent(): number {
    if (this.tasks.length === 0) {
      return 0;
    }
    const doneCount = this.tasks.filter((task) => task.status === 'done').length;
    return Math.round((doneCount / this.tasks.length) * 100);
  }

  get totalEstimatedHours(): number {
    return this.tasks.reduce((sum, task) => sum + task.estimateHours, 0);
  }

  get pinnedCount(): number {
    return this.tasks.filter((task) => task.highlighted).length;
  }

  get metrics(): readonly SprintMetric[] {
    return [
      {
        id: 'm1',
        label: 'Sprint Completion',
        value: `${this.completionPercent}%`,
        trend: `${this.doneTasks.length} of ${this.tasks.length} tasks done`
      },
      {
        id: 'm2',
        label: 'Total Effort',
        value: `${this.totalEstimatedHours}h`,
        trend: 'Across all active lanes'
      },
      {
        id: 'm3',
        label: 'Pinned Focus Items',
        value: `${this.pinnedCount}`,
        trend: this.compactDensity ? 'Compact view enabled' : 'Standard view enabled'
      }
    ];
  }

  get backlogTasks(): readonly SprintTask[] {
    return this.tasks.filter((task) => task.status === 'backlog');
  }

  get inProgressTasks(): readonly SprintTask[] {
    return this.tasks.filter((task) => task.status === 'in-progress');
  }

  get doneTasks(): readonly SprintTask[] {
    return this.tasks.filter((task) => task.status === 'done');
  }

  get canAddTask(): boolean {
    return this.draftTitle.trim().length >= 3;
  }

  addQuickTask(): void {
    const trimmed = this.draftTitle.trim();
    if (trimmed.length < 3) {
      return;
    }

    const created: SprintTask = {
      id: `t-${Date.now()}`,
      title: trimmed,
      category: 'Templates',
      priority: this.draftPriority,
      status: 'backlog',
      estimateHours: 2,
      highlighted: false
    };

    this.tasks = [created, ...this.tasks];
    this.draftTitle = '';
    this.draftPriority = 'medium';
  }

  toggleDensity(): void {
    this.compactDensity = !this.compactDensity;
  }

  handleToggleHighlight(taskId: string): void {
    this.tasks = this.tasks.map((task) =>
      task.id === taskId ? { ...task, highlighted: !task.highlighted } : task
    );
  }

  handleAdvanceStatus(taskId: string): void {
    const nextMap: Record<ColumnStatus, ColumnStatus> = {
      backlog: 'in-progress',
      'in-progress': 'done',
      done: 'done'
    };

    this.tasks = this.tasks.map((task) =>
      task.id === taskId ? { ...task, status: nextMap[task.status] } : task
    );
  }
}