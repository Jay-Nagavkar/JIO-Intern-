import type { ProjectStatus } from "../types.ts";

interface StatusBadgeProps {
  readonly status: ProjectStatus;
}

const STATUS_LABELS: Record<ProjectStatus, string> = {
  live: "Live",
  "in-progress": "In Progress",
  archived: "Archived"
};

export function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <span className={`status-badge status-${status}`}>
      {STATUS_LABELS[status]}
    </span>
  );
}