import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AppFooter } from './components/app-footer/app-footer';
import { MetricCard } from './components/metric-card/metric-card';
import { Navbar } from './components/navbar/navbar';
import { SprintColumn } from './components/sprint-column/sprint-column';
import type {
  ColumnStatus,
  PriorityFilter,
  SprintMetric,
  SprintTask,
  TaskCategory,
  TaskPriority
} from './models/sprint.model';

interface PriorityOption {
  readonly id: PriorityFilter;
  readonly label: string;
}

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
  draftCategory: TaskCategory = 'Control Flow';

  searchQuery = '';
  selectedPriority: PriorityFilter = 'all';
  pinnedOnly = false;
  compactDensity = false;

  readonly priorityOptions: readonly PriorityOption[] = [
    { id: 'all', label: 'All Priorities' },
    { id: 'high', label: 'High' },
    { id: 'medium', label: 'Medium' },
    { id: 'low', label: 'Low' }
  ];

  readonly categories: readonly TaskCategory[] = [
    'Architecture',
    'Templates',
    'Control Flow',
    'Styling'
  ];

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
      title: 'Replace legacy structural directives with @if and @for',
      category: 'Control Flow',
      priority: 'high',
      status: 'in-progress',
      estimateHours: 3,
      highlighted: true
    },
    {
      id: 't4',
      title: 'Add track expressions and @empty lane fallbacks',
      category: 'Control Flow',
      priority: 'medium',
      status: 'backlog',
      estimateHours: 2,
      highlighted: false
    },
    {
      id: 't5',
      title: 'Audit keyboard focus states across filter pills',
      category: 'Templates',
      priority: 'low',
      status: 'backlog',
      estimateHours: 1,
      highlighted: false
    }
  ];

  get hasActiveFilters(): boolean {
    return (
      this.searchQuery.trim().length > 0 ||
      this.selectedPriority !== 'all' ||
      this.pinnedOnly
    );
  }

  get filteredTasks(): readonly SprintTask[] {
    const normalizedQuery = this.searchQuery.trim().toLowerCase();

    return this.tasks.filter((task) => {
      const matchesPriority =
        this.selectedPriority === 'all' || task.priority === this.selectedPriority;
      const matchesPinned = !this.pinnedOnly || task.highlighted;
      const matchesQuery =
        normalizedQuery.length === 0 ||
        task.title.toLowerCase().includes(normalizedQuery) ||
        task.category.toLowerCase().includes(normalizedQuery);

      return matchesPriority && matchesPinned && matchesQuery;
    });
  }

  get completionPercent(): number {
    if (this.tasks.length === 0) {
      return 0;
    }
    const doneCount = this.tasks.filter((task) => task.status === 'done').length;
    return Math.round((doneCount / this.tasks.length) * 100);
  }

  get totalEstimatedHours(): number {
    return this.filteredTasks.reduce((sum, task) => sum + task.estimateHours, 0);
  }

  get pinnedCount(): number {
    return this.tasks.filter((task) => task.highlighted).length;
  }

  get metrics(): readonly SprintMetric[] {
    const doneAll = this.tasks.filter((task) => task.status === 'done').length;
    return [
      {
        id: 'm1',
        label: 'Sprint Completion',
        value: `${this.completionPercent}%`,
        trend: `${doneAll} of ${this.tasks.length} tasks done`
      },
      {
        id: 'm2',
        label: 'Visible Effort',
        value: `${this.totalEstimatedHours}h`,
        trend: `${this.filteredTasks.length} matching deliverables`
      },
      {
        id: 'm3',
        label: 'Pinned Focus Items',
        value: `${this.pinnedCount}`,
        trend: this.pinnedOnly ? 'Showing pinned only' : 'All items visible'
      }
    ];
  }

  get backlogTasks(): readonly SprintTask[] {
    return this.filteredTasks.filter((task) => task.status === 'backlog');
  }

  get inProgressTasks(): readonly SprintTask[] {
    return this.filteredTasks.filter((task) => task.status === 'in-progress');
  }

  get doneTasks(): readonly SprintTask[] {
    return this.filteredTasks.filter((task) => task.status === 'done');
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
      category: this.draftCategory,
      priority: this.draftPriority,
      status: 'backlog',
      estimateHours: 2,
      highlighted: false
    };

    this.tasks = [created, ...this.tasks];
    this.draftTitle = '';
    this.draftPriority = 'medium';
  }

  setPriorityFilter(priority: PriorityFilter): void {
    this.selectedPriority = priority;
  }

  togglePinnedOnly(): void {
    this.pinnedOnly = !this.pinnedOnly;
  }

  resetFilters(): void {
    this.searchQuery = '';
    this.selectedPriority = 'all';
    this.pinnedOnly = false;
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

  handleRemoveTask(taskId: string): void {
    this.tasks = this.tasks.filter((task) => task.id !== taskId);
  }
}