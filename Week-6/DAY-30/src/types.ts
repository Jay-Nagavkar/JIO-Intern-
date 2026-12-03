export type DeliverableCategory = "UI" | "API" | "State" | "Testing";

export type PriorityLevel = "low" | "medium" | "high";

export type CategoryFilter = "All" | DeliverableCategory;

export type StatusFilter = "all" | "pending" | "completed";

export interface DeliverableItem {
  readonly id: string;
  readonly title: string;
  readonly category: DeliverableCategory;
  readonly priority: PriorityLevel;
  readonly estimatedHours: number;
  readonly completed: boolean;
}

export interface DeliverableDraft {
  readonly title: string;
  readonly category: DeliverableCategory;
  readonly priority: PriorityLevel;
  readonly estimatedHours: number;
}