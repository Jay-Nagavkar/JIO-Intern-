import { computed, effect, Injectable, signal } from '@angular/core';
import type {
  ColumnStatus,
  CreateTaskPayload,
  PriorityFilter,
  SprintMetric,
  SprintTask,
  TaskCategory,
  TaskPriority
} from '../models/sprint.model';

export interface PriorityOption {
  readonly id: PriorityFilter;
  readonly label: string;
}

const STORAGE_KEY = 'sprintboard.week10.tasks.v2';

const DEFAULT_TASKS: readonly SprintTask[] = [
  {
    id: 't1',
    title: 'Migrate TaskComposer to strictly typed FormGroup and FormControl',
    category: 'Architecture',
    priority: 'high',
    status: 'done',
    estimateHours: 3,
    acceptanceNotes: 'All controls use nonNullable: true with zero any types.',
    highlighted: false
  },
  {
    id: 't2',
    title: 'Implement custom synchronous field and group validators',
    category: 'Templates',
    priority: 'high',
    status: 'in-progress',
    estimateHours: 3,
    acceptanceNotes: 'Reject whitespace-only titles and enforce high-priority policy.',
    highlighted: true
  },
  {
    id: 't3',
    title: 'Wire accessible role="alert" validation feedback messages',
    category: 'Templates',
    priority: 'medium',
    status: 'in-progress',
    estimateHours: 2,
    acceptanceNotes: 'Show clear error text only after interaction or submit.',
    highlighted: true
  },
  {
    id: 't4',
    title: 'Prepare create and edit reactive form workflow for Day 50',
    category: 'Control Flow',
    priority: 'medium',
    status: 'backlog',
    estimateHours: 2,
    acceptanceNotes: 'Support loading existing tasks into form controls for editing.',
    highlighted: false
  },
  {
    id: 't5',
    title: 'Verify responsive form grid stacking on narrow viewports',
    category: 'Styling',
    priority: 'low',
    status: 'backlog',
    estimateHours: 1,
    acceptanceNotes: 'Inputs stack cleanly below 640px without horizontal overflow.',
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
    typeof record['acceptanceNotes'] === 'string' &&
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
  private readonly _selectedTaskId = signal<string | null>(null);
  private readonly _searchQuery = signal<string>('');
  private readonly _selectedPriority = signal<PriorityFilter>('all');
  private readonly _pinnedOnly = signal<boolean>(false);

  readonly tasks = this._tasks.asReadonly();
  readonly selectedTaskId = this._selectedTaskId.asReadonly();
  readonly searchQuery = this._searchQuery.asReadonly();
  readonly selectedPriority = this._selectedPriority.asReadonly();
  readonly pinnedOnly = this._pinnedOnly.asReadonly();

  readonly selectedTask = computed<SprintTask | null>(() => {
    const id = this._selectedTaskId();
    if (!id) {
      return null;
    }
    return this._tasks().find((task) => task.id === id) ?? null;
  });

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
        task.category.toLowerCase().includes(normalizedQuery) ||
        task.acceptanceNotes.toLowerCase().includes(normalizedQuery);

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
        trend: this.selectedTask() ? '1 task open in inspector' : 'Click any card to inspect'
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

  selectTask(taskId: string): void {
    this._selectedTaskId.update((current) => (current === taskId ? null : taskId));
  }

  clearSelection(): void {
    this._selectedTaskId.set(null);
  }

  addTask(payload: CreateTaskPayload): void {
    const created: SprintTask = {
      id: `t-${Date.now()}`,
      title: payload.title,
      category: payload.category,
      priority: payload.priority,
      status: 'backlog',
      estimateHours: payload.estimateHours,
      acceptanceNotes: payload.acceptanceNotes,
      highlighted: false
    };

    this._tasks.update((current) => [created, ...current]);
    this._selectedTaskId.set(created.id);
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

  updateTaskPriority(taskId: string, priority: TaskPriority): void {
    this._tasks.update((current) =>
      current.map((task) => (task.id === taskId ? { ...task, priority } : task))
    );
  }

  updateTaskStatus(taskId: string, status: ColumnStatus): void {
    this._tasks.update((current) =>
      current.map((task) => (task.id === taskId ? { ...task, status } : task))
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
    if (this._selectedTaskId() === taskId) {
      this._selectedTaskId.set(null);
    }
  }

  restoreDefaultBoard(): void {
    this._tasks.set(DEFAULT_TASKS);
    this._selectedTaskId.set(null);
    this.resetFilters();
  }
}