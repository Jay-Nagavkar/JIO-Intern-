export type IssueStatus = 'open' | 'in-progress' | 'in-review' | 'done';
export type IssuePriority = 'low' | 'medium' | 'high' | 'critical';
export type IssueType = 'bug' | 'feature' | 'task';

export interface Issue {
  id: number;
  title: string;
  description: string;
  status: IssueStatus;
  priority: IssuePriority;
  type: IssueType;
  assigneeId: number | null;
  labels: string[];
  dueDate: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface IssueFilters {
  search?: string;
  status?: IssueStatus;
  priority?: IssuePriority;
  type?: IssueType;
  assigneeId?: number;
  sort?: 'createdAt' | 'priority' | 'dueDate';
  order?: 'asc' | 'desc';
  page?: number;
  pageSize?: number;
}
