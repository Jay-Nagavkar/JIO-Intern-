import { computed, effect, Injectable, signal } from '@angular/core';
import type {
  ColumnStatus,
  CreateTaskPayload,
  PriorityFilter,
  SprintMetric,
  SprintTask,
  TaskCategory
} from '../models/sprint.model';

export interface PriorityOption {
  readonly id: PriorityFilter;
  readonly label: string;
}

const STORAGE_KEY = 'sprintboard.week10.tasks.v1';

const DEFAULT_TASKS: readonly SprintTask[] = [
  {
    id: 't1',
    title: 'Extract domain signals into root-provided SprintStore service',
    category: 'Architecture',
    priority: 'high',
    status: 'done',
    estimateHours: 2,
    highlighted: false
  },
  {
    id: 't2',
    title: 'Expose .asReadonly() signal views from SprintStore',
    category: 'Architecture',
    priority: 'high',
    status: 'in-progress',
    estimateHours: 3,
    highlighted: true
  },
  {
    id: 't3',
    title: 'Inject SprintStore into App component using inject()',
    category: 'Templates',
    priority: 'medium',
    status: 'in-progress',
    estimateHours: 2,
    highlighted: true
  },
  {
    id: 't4',
    title: 'Keep local UI density state scoped to presentation component',
    category: 'Control Flow',
    priority: 'medium',
    status: 'backlog',
    estimateHours: 2,
    highlighted: false
  },
  {
    id: 't5',
    title: 'Prepare typed reactive form validation for Day 49',
    category: 'Styling',
    priority: 'low',
    status: 'backlog',
    estimateHours: 2,
    highlighted: false
  }
];

function isValidTask(candidate: unknown): candidate is SprintTask {
  if (typeof candidate !== 'object' || candidate === null) {
    return false;
  }
  const record = candidate as Record<string, unknown>;
  return (
    typeof record['id'] === 'string' &&
    typeof record['title'] === 'string' &&
    typeof record['category'] === 'string' &&
    (record['priority'] === 'high' ||
      record['priority'] === 'medium' ||
      record['priority'] === 'low') &&
    (record['status'] === 'backlog' ||
      record['status'] === 'in-progress' ||
      record['status'] === 'done') &&
    typeof record['estimateHours'] === 'number' &&
    typeof record['highlighted'] === 'boolean'
  );
}

function loadStoredTasks(): readonly SprintTask[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return DEFAULT_TASKS;
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return DEFAULT_TASKS;
    }
    const valid = parsed.filter(isValidTask);
    return valid.length > 0 ? valid : DEFAULT_TASKS;
  } catch {
    return DEFAULT_TASKS;
  }
}

@Injectable({
  providedIn: 'root'
})
export class SprintStore {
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

  private readonly _tasks = signal<readonly SprintTask[]>(loadStoredTasks());
  private readonly _searchQuery = signal<string>('');
  private readonly _selectedPriority = signal<PriorityFilter>('all');
  private readonly _pinnedOnly = signal<boolean>(false);

  readonly tasks = this._tasks.asReadonly();
  readonly searchQuery = this._searchQuery.asReadonly();
  readonly selectedPriority = this._selectedPriority.asReadonly();
  readonly pinnedOnly = this._pinnedOnly.asReadonly();

  readonly hasActiveFilters = computed<boolean>(
    () =>
      this._searchQuery().trim().length > 0 ||
      this._selectedPriority() !== 'all' ||
      this._pinnedOnly()
  );

  readonly filteredTasks = computed<readonly SprintTask[]>(() => {
    const normalizedQuery = this._searchQuery().trim().toLowerCase();
    const priority = this._selectedPriority();
    const onlyPinned = this._pinnedOnly();

    return this._tasks().filter((task) => {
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
    const all = this._tasks();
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
    () => this._tasks().filter((task) => task.highlighted).length
  );

  readonly metrics = computed<readonly SprintMetric[]>(() => {
    const all = this._tasks();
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
        trend: 'Managed by SprintStore DI'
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
      const snapshot = this._tasks();
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
      } catch {
        return;
      }
    });
  }

  addTask(payload: CreateTaskPayload): void {
    const created: SprintTask = {
      id: `t-${Date.now()}`,
      title: payload.title,
      category: payload.category,
      priority: payload.priority,
      status: 'backlog',
      estimateHours: payload.estimateHours,
      highlighted: false
    };

    this._tasks.update((current) => [created, ...current]);
  }

  setSearchQuery(query: string): void {
    this._searchQuery.set(query);
  }

  setPriorityFilter(priority: PriorityFilter): void {
    this._selectedPriority.set(priority);
  }

  togglePinnedOnly(): void {
    this._pinnedOnly.update((value) => !value);
  }

  resetFilters(): void {
    this._searchQuery.set('');
    this._selectedPriority.set('all');
    this._pinnedOnly.set(false);
  }

  toggleHighlight(taskId: string): void {
    this._tasks.update((current) =>
      current.map((task) =>
        task.id === taskId ? { ...task, highlighted: !task.highlighted } : task
      )
    );
  }

  advanceStatus(taskId: string): void {
    const nextMap: Record<ColumnStatus, ColumnStatus> = {
      backlog: 'in-progress',
      'in-progress': 'done',
      done: 'done'
    };

    this._tasks.update((current) =>
      current.map((task) =>
        task.id === taskId ? { ...task, status: nextMap[task.status] } : task
      )
    );
  }

  removeTask(taskId: string): void {
    this._tasks.update((current) => current.filter((task) => task.id !== taskId));
  }

  restoreDefaultBoard(): void {
    this._tasks.set(DEFAULT_TASKS);
    this.resetFilters();
  }
}