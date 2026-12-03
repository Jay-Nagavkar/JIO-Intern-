export type IssueSeverity = "low" | "medium" | "critical";

export type SeverityFilter = "all" | IssueSeverity;

export interface TriageIssue {
  readonly id: string;
  readonly title: string;
  readonly assignee: string;
  readonly severity: IssueSeverity;
  readonly resolved: boolean;
}