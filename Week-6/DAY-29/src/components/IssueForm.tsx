import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import type { IssueSeverity } from "../types.ts";

interface IssueFormProps {
  readonly onCreateIssue: (title: string, assignee: string, severity: IssueSeverity) => void;
}

function isIssueSeverity(value: string): value is IssueSeverity {
  return value === "low" || value === "medium" || value === "critical";
}

export function IssueForm({ onCreateIssue }: IssueFormProps) {
  const [title, setTitle] = useState<string>("");
  const [assignee, setAssignee] = useState<string>("");
  const [severity, setSeverity] = useState<IssueSeverity>("medium");
  const [errorMessage, setErrorMessage] = useState<string>("");

  function handleSeverityChange(event: ChangeEvent<HTMLSelectElement>): void {
    const nextValue = event.target.value;
    if (isIssueSeverity(nextValue)) {
      setSeverity(nextValue);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    const cleanTitle = title.trim();
    const cleanAssignee = assignee.trim();

    if (cleanTitle.length < 4) {
      setErrorMessage("Issue summary must be at least 4 characters.");
      return;
    }

    if (cleanAssignee.length < 2) {
      setErrorMessage("Please enter an assignee name.");
      return;
    }

    setErrorMessage("");
    onCreateIssue(cleanTitle, cleanAssignee, severity);
    setTitle("");
    setAssignee("");
    setSeverity("medium");
  }

  return (
    <section className="card-surface" aria-labelledby="form-heading">
      <h2 id="form-heading" className="section-title">Log New Triage Issue</h2>
      <form onSubmit={handleSubmit} noValidate>
        <div className="form-grid">
          <div className="field-group field-grow">
            <label htmlFor="issue-title">Issue Summary *</label>
            <input
              type="text"
              id="issue-title"
              className="form-control"
              value={title}
              onChange={event => setTitle(event.target.value)}
              placeholder="e.g., Fix mobile overflow on navigation drawer"
              required
            />
          </div>

          <div className="field-group">
            <label htmlFor="issue-assignee">Assignee *</label>
            <input
              type="text"
              id="issue-assignee"
              className="form-control"
              value={assignee}
              onChange={event => setAssignee(event.target.value)}
              placeholder="e.g., Jay"
              required
            />
          </div>

          <div className="field-group">
            <label htmlFor="issue-severity">Severity</label>
            <select
              id="issue-severity"
              className="form-control"
              value={severity}
              onChange={handleSeverityChange}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="critical">Critical</option>
            </select>
          </div>
        </div>

        <p className="error-msg" role="alert" aria-live="assertive">
          {errorMessage}
        </p>

        <button type="submit" className="btn btn-primary">
          Add Issue to Queue
        </button>
      </form>
    </section>
  );
}