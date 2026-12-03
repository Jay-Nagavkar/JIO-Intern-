import { useState } from "react";
import type { FormEvent } from "react";

interface TaskCreatorFormProps {
  readonly onAddTask: (title: string, owner: string) => void;
}

export function TaskCreatorForm({ onAddTask }: TaskCreatorFormProps) {
  const [title, setTitle] = useState<string>("");
  const [owner, setOwner] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string>("");

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    const cleanTitle = title.trim();
    const cleanOwner = owner.trim();

    if (cleanTitle.length < 4) {
      setErrorMsg("Task description must be at least 4 characters.");
      return;
    }

    if (cleanOwner.length < 2) {
      setErrorMsg("Please enter an owner name.");
      return;
    }

    setErrorMsg("");
    onAddTask(cleanTitle, cleanOwner);
    setTitle("");
    setOwner("");
  }

  return (
    <section className="card-surface" aria-labelledby="creator-heading">
      <h2 id="creator-heading" className="section-title">Queue New Workflow Task</h2>
      <form onSubmit={handleSubmit} noValidate>
        <div className="creator-row">
          <input
            type="text"
            className="form-control grow-input"
            value={title}
            onChange={event => setTitle(event.target.value)}
            placeholder="Task title (e.g., Refactor filter state into reducer)"
            aria-label="Task title"
            required
          />
          <input
            type="text"
            className="form-control"
            value={owner}
            onChange={event => setOwner(event.target.value)}
            placeholder="Owner (e.g., Jay)"
            aria-label="Task owner"
            required
          />
          <button type="submit" className="btn btn-primary">
            Add to Backlog
          </button>
        </div>
        <p className="error-msg" role="alert" aria-live="assertive">
          {errorMsg}
        </p>
      </form>
    </section>
  );
}