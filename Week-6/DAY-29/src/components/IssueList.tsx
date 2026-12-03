import type { TriageIssue } from "../types.ts";

interface IssueListProps {
  readonly issues: readonly TriageIssue[];
  readonly onToggleResolved: (id: string) => void;
}

export function IssueList({ issues, onToggleResolved }: IssueListProps) {
  if (issues.length === 0) {
    return (
      <p className="empty-msg">
        No issues match the active severity filter or search query.
      </p>
    );
  }

  return (
    <ul className="issue-list">
      {issues.map(issue => (
        <li
          key={issue.id}
          className={issue.resolved ? "issue-row resolved" : "issue-row"}
        >
          <div className="issue-main">
            <div className="issue-top">
              <span className={`sev-badge sev-${issue.severity}`}>
                {issue.severity}
              </span>
              <span className="owner-label">Assignee: {issue.assignee}</span>
            </div>
            <p className="issue-title">{issue.title}</p>
          </div>

          <button
            type="button"
            className="resolve-btn"
            onClick={() => onToggleResolved(issue.id)}
          >
            {issue.resolved ? "Reopen" : "Mark Resolved"}
          </button>
        </li>
      ))}
    </ul>
  );
}