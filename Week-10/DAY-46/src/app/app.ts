import { Component, computed, effect, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AppFooter } from './components/app-footer/app-footer';
import { MetricCard } from './components/metric-card/metric-card';
import { Navbar } from './components/navbar/navbar';
import { SprintColumn } from './components/sprint-column/sprint-column';
import { TaskComposer } from './components/task-composer/task-composer';
import type {
  ColumnStatus,
  CreateTaskPayload,
  PriorityFilter,
  SprintMetric,
  SprintTask,
  TaskCategory
} from './models/sprint.model';

interface PriorityOption {
  readonly id: PriorityFilter;
  readonly label: string;
}

const STORAGE_KEY = 'sprintboard.week10.tasks.v1';

const DEFAULT_TASKS: readonly SprintTask[] = [
  {
    id: 't1',
    title: 'Convert mutable component fields into writable signal() state',
    category: 'Architecture',
    priority: 'high',
    status: 'done',
    estimateHours: 2,
    highlighted: false
  },
  {
    id: 't2',
    title: 'Derive filtered lanes and metrics with computed() signals',
    category: 'Architecture',
    priority: 'high',
    status: 'in-progress',
    estimateHours: 3,
    highlighted: true
  },
  {
    id: 't3',
    title: 'Sync task mutations to localStorage via effect()',
    category: 'Control Flow',
    priority: 'medium',
    status: 'in-progress',
    estimateHours: 2,
    highlighted: true
  },
  {
    id: 't4',
    title: 'Prepare domain state extraction into an injectable service',
    category: 'Templates',
    priority: 'medium',
    status: 'backlog',
    estimateHours: 3,
    highlighted: false
  },
  {
    id: 't5',
    title: 'Verify responsive mobile lane stacking',
    category: 'Styling',
    priority: 'low',
    status: 'backlog',
    estimateHours: 1,
    highlighted: false
  }
];

function loadInitialTasks(): readonly SprintTask[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return DEFAULT_TASKS;
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return DEFAULT_TASKS;
    }
    return parsed as readonly SprintTask[];
  } catch {
    return DEFAULT_TASKS;
  }
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    FormsModule,
    Navbar,
    MetricCard,
    TaskComposer,
    SprintColumn,
    AppFooter
  ],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  readonly searchQuery = signal<string>('');
  readonly selectedPriority = signal<PriorityFilter>('all');
  readonly pinnedOnly = signal<boolean>(false);
  readonly compactDensity = signal<boolean>(false);
  readonly tasks = signal<readonly SprintTask[]>(loadInitialTasks());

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

  readonly hasActiveFilters = computed<boolean>(
    () =>
      this.searchQuery().trim().length > 0 ||
      this.selectedPriority() !== 'all' ||
      this.pinnedOnly()
  );

  readonly filteredTasks = computed<readonly SprintTask[]>(() => {
    const normalizedQuery = this.searchQuery().trim().toLowerCase();
    const priority = this.selectedPriority();
    const onlyPinned = this.pinnedOnly();

    return this.tasks().filter((task) => {
      const matchesPriority = priority === 'all' || task.priority === priority;
      const matchesPinned = !onlyPinned || task.highlighted;
      const matchesQuery =
        normalizedQuery.length === 0 ||
        task.title.toLowerCase().includes(normalizedQuery) ||
        task.category.toLowerCase().includes(normalizedQuery);

      return matchesPriority && matchesPinned && matchesQuery;
    });
  });

  readonly completionPercent = computed<number>(() => {
    const all = this.tasks();
    if (all.length === 0) {
      return 0;
    }
    const doneCount = all.filter((task) => task.status === 'done').length;
    return Math.round((doneCount / all.length) * 100);
  });

  readonly totalEstimatedHours = computed<number>(() =>
    this.filteredTasks().reduce((sum, task) => sum + task.estimateHours, 0)
  );

  readonly pinnedCount = computed<number>(
    () => this.tasks().filter((task) => task.highlighted).length
  );

  readonly metrics = computed<readonly SprintMetric[]>(() => {
    const all = this.tasks();
    const doneAll = all.filter((task) => task.status === 'done').length;
    return [
      {
        id: 'm1',
        label: 'Sprint Completion',
        value: `${this.completionPercent()}%`,
        trend: `${doneAll} of ${all.length} tasks done`
      },
      {
        id: 'm2',
        label: 'Visible Effort',
        value: `${this.totalEstimatedHours()}h`,
        trend: `${this.filteredTasks().length} matching deliverables`
      },
      {
        id: 'm3',
        label: 'Pinned Focus Items',
        value: `${this.pinnedCount()}`,
        trend: 'Memoized via computed()'
      }
    ];
  });

  readonly backlogTasks = computed<readonly SprintTask[]>(() =>
    this.filteredTasks().filter((task) => task.status === 'backlog')
  );

  readonly inProgressTasks = computed<readonly SprintTask[]>(() =>
    this.filteredTasks().filter((task) => task.status === 'in-progress')
  );

  readonly doneTasks = computed<readonly SprintTask[]>(() =>
    this.filteredTasks().filter((task) => task.status === 'done')
  );

  constructor() {
    effect(() => {
      const currentTasks = this.tasks();
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(currentTasks));
      } catch {
        return;
      }
    });
  }

  handleCreateTask(payload: CreateTaskPayload): void {
    const created: SprintTask = {
      id: `t-${Date.now()}`,
      title: payload.title,
      category: payload.category,
      priority: payload.priority,
      status: 'backlog',
      estimateHours: payload.estimateHours,
      highlighted: false
    };

    this.tasks.update((current) => [created, ...current]);
  }

  setPriorityFilter(priority: PriorityFilter): void {
    this.selectedPriority.set(priority);
  }

  togglePinnedOnly(): void {
    this.pinnedOnly.update((value) => !value);
  }

  updateSearchQuery(value: string): void {
    this.searchQuery.set(value);
  }

  resetFilters(): void {
    this.searchQuery.set('');
    this.selectedPriority.set('all');
    this.pinnedOnly.set(false);
  }

  toggleDensity(): void {
    this.compactDensity.update((value) => !value);
  }

  handleToggleHighlight(taskId: string): void {
    this.tasks.update((current) =>
      current.map((task) =>
        task.id === taskId ? { ...task, highlighted: !task.highlighted } : task
      )
    );
  }

  handleAdvanceStatus(taskId: string): void {
    const nextMap: Record<ColumnStatus, ColumnStatus> = {
      backlog: 'in-progress',
      'in-progress': 'done',
      done: 'done'
    };

    this.tasks.update((current) =>
      current.map((task) =>
        task.id === taskId ? { ...task, status: nextMap[task.status] } : task
      )
    );
  }

  handleRemoveTask(taskId: string): void {
    this.tasks.update((current) => current.filter((task) => task.id !== taskId));
  }

  restoreDefaultBoard(): void {
    this.tasks.set(DEFAULT_TASKS);
    this.resetFilters();
  }
}