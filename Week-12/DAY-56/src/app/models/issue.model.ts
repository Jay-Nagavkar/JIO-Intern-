export type IssueStatus = 'open' | 'in-progress' | 'in-review' | 'done';
export type IssuePriority = 'low' | 'medium' | 'high' | 'critical';
export type IssueCategory = 'bug' | 'feature' | 'task';

export interface IssueDto {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly status: IssueStatus;
  readonly priority: IssuePriority;
  readonly category: IssueCategory;
  readonly assignee: string;
  readonly reproductionSteps: string;
  readonly severityJustification: string;
  readonly comments: readonly IssueCommentDto[];
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface IssueCommentDto {
  readonly id: string;
  readonly author: string;
  readonly body: string;
  readonly createdAt: string;
}

export interface CreateIssueDto {
  readonly title: string;
  readonly description: string;
  readonly status: IssueStatus;
  readonly priority: IssuePriority;
  readonly category: IssueCategory;
  readonly assignee: string;
  readonly reproductionSteps: string;
  readonly severityJustification: string;
}

export interface UpdateIssueDto {
  readonly title?: string;
  readonly description?: string;
  readonly status?: IssueStatus;
  readonly priority?: IssuePriority;
  readonly category?: IssueCategory;
  readonly assignee?: string;
  readonly reproductionSteps?: string;
  readonly severityJustification?: string;
}

export interface Issue {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly status: IssueStatus;
  readonly priority: IssuePriority;
  readonly category: IssueCategory;
  readonly assignee: string;
  readonly reproductionSteps: string;
  readonly severityJustification: string;
  readonly comments: readonly IssueComment[];
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface IssueComment {
  readonly id: string;
  readonly author: string;
  readonly body: string;
  readonly createdAt: string;
}

export interface SprintSummary {
  readonly total: number;
  readonly open: number;
  readonly inProgress: number;
  readonly inReview: number;
  readonly done: number;
  readonly critical: number;
}

export interface IssueQueryParams {
  readonly q: string;
  readonly status: IssueStatus | 'all';
  readonly priority: IssuePriority | 'all';
  readonly view: 'list' | 'board';
}

export interface RequestTelemetryEntry {
  readonly id: string;
  readonly method: string;
  readonly url: string;
  readonly status: string;
  readonly durationMs: number;
  readonly timestamp: string;
}
