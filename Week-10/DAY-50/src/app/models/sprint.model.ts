export type TaskPriority = 'high' | 'medium' | 'low';

export type PriorityFilter = 'all' | TaskPriority;

export type ColumnStatus = 'backlog' | 'in-progress' | 'done';

export type TaskCategory = 'Architecture' | 'Templates' | 'Control Flow' | 'Styling';

export interface SprintMetric {
  readonly id: string;
  readonly label: string;
  readonly value: string;
  readonly trend: string;
}

export interface SprintTask {
  readonly id: string;
  readonly title: string;
  readonly category: TaskCategory;
  readonly priority: TaskPriority;
  readonly status: ColumnStatus;
  readonly estimateHours: number;
  readonly acceptanceNotes: string;
  readonly highlighted: boolean;
}

export interface CreateTaskPayload {
  readonly title: string;
  readonly category: TaskCategory;
  readonly priority: TaskPriority;
  readonly estimateHours: number;
  readonly acceptanceNotes: string;
}

export interface UpdateTaskPayload {
  readonly id: string;
  readonly title: string;
  readonly category: TaskCategory;
  readonly priority: TaskPriority;
  readonly status: ColumnStatus;
  readonly estimateHours: number;
  readonly acceptanceNotes: string;
}