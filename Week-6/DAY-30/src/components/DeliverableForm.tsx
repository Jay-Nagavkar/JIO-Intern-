import { useState } from "react";
import type { FormEvent } from "react";
import type {
  DeliverableCategory,
  DeliverableDraft,
  DeliverableItem,
  PriorityLevel
} from "../types.ts";

interface DeliverableFormProps {
  readonly editingItem: DeliverableItem | null;
  readonly onSave: (draft: DeliverableDraft) => void;
  readonly onCancelEdit: () => void;
}

function isCategory(value: string): value is DeliverableCategory {
  return value === "UI" || value === "API" || value === "State" || value === "Testing";
}

function isPriority(value: string): value is PriorityLevel {
  return value === "low" || value === "medium" || value === "high";
}

export function DeliverableForm({
  editingItem,
  onSave,
  onCancelEdit
}: DeliverableFormProps) {
  const [title, setTitle] = useState<string>(editingItem?.title ?? "");
  const [category, setCategory] = useState<DeliverableCategory>(
    editingItem?.category ?? "UI"
  );
  const [priority, setPriority] = useState<PriorityLevel>(
    editingItem?.priority ?? "medium"
  );
  const [hours, setHours] = useState<string>(
    editingItem !== null ? String(editingItem.estimatedHours) : "2"
  );
  const [errorMsg, setErrorMsg] = useState<string>("");

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    const cleanTitle = title.trim();
    const parsedHours = Number(hours);

    if (cleanTitle.length < 3) {
      setErrorMsg("Deliverable title must be at least 3 characters.");
      return;
    }

    if (Number.isNaN(parsedHours) || parsedHours < 0.5 || parsedHours > 40) {
      setErrorMsg("Estimated hours must be between 0.5 and 40.");
      return;
    }

    setErrorMsg("");
    onSave({
      title: cleanTitle,
      category,
      priority,
      estimatedHours: parsedHours
    });

    if (editingItem === null) {
      setTitle("");
      setCategory("UI");
      setPriority("medium");
      setHours("2");
    }
  }

  return (
    <section className="card-surface" aria-labelledby="form-section-heading">
      <div className="section-header">
        <h2 id="form-section-heading" className="section-title">
          {editingItem !== null ? "Edit Deliverable" : "Add New Deliverable"}
        </h2>
        {editingItem !== null && (
          <span className="editing-banner">Editing: {editingItem.id}</span>
        )}
      </div>

      <form onSubmit={handleSubmit} noValidate>
        <div className="form-grid">
          <div className="field-group field-grow">
            <label htmlFor="deliv-title">Title *</label>
            <input
              type="text"
              id="deliv-title"
              className="form-control"
              value={title}
              onChange={event => setTitle(event.target.value)}
              placeholder="e.g., Build reusable FilterBar component"
              required
            />
          </div>

          <div className="field-group">
            <label htmlFor="deliv-category">Category</label>
            <select
              id="deliv-category"
              className="form-control"
              value={category}
              onChange={event => {
                if (isCategory(event.target.value)) {
                  setCategory(event.target.value);
                }
              }}
            >
              <option value="UI">UI</option>
              <option value="API">API</option>
              <option value="State">State</option>
              <option value="Testing">Testing</option>
            </select>
          </div>

          <div className="field-group">
            <label htmlFor="deliv-priority">Priority</label>
            <select
              id="deliv-priority"
              className="form-control"
              value={priority}
              onChange={event => {
                if (isPriority(event.target.value)) {
                  setPriority(event.target.value);
                }
              }}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>

          <div className="field-group">
            <label htmlFor="deliv-hours">Est. Hours *</label>
            <input
              type="number"
              id="deliv-hours"
              className="form-control hours-input"
              step="0.5"
              min="0.5"
              max="40"
              value={hours}
              onChange={event => setHours(event.target.value)}
              required
            />
          </div>
        </div>

        <p className="error-msg" role="alert" aria-live="assertive">
          {errorMsg}
        </p>

        <div className="button-row">
          <button type="submit" className="btn btn-primary">
            {editingItem !== null ? "Save Changes" : "Add Deliverable"}
          </button>
          {editingItem !== null && (
            <button type="button" className="btn" onClick={onCancelEdit}>
              Cancel Edit
            </button>
          )}
        </div>
      </form>
    </section>
  );
}