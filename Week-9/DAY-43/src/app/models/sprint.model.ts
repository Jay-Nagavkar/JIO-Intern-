export type TaskPriority = 'high' | 'medium' | 'low';

export type ColumnStatus = 'backlog' | 'in-progress' | 'done';

export interface SprintMetric {
  readonly id: string;
  readonly label: string;
  readonly value: string;
  readonly trend: string;
}

export interface SprintTask {
  readonly id: string;
  readonly title: string;
  readonly category: string;
  readonly priority: TaskPriority;
  readonly status: ColumnStatus;
  readonly estimateHours: number;
  readonly highlighted: boolean;
}