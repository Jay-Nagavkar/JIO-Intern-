export type ProjectStatus = "live" | "in-progress" | "archived";

export interface ProjectItem {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly status: ProjectStatus;
  readonly featured: boolean;
  readonly stack: readonly string[];
  readonly repoUrl?: string;
}   