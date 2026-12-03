import type { DeliverableItem } from "../types.ts";

interface DeliverableCardProps {
  readonly item: DeliverableItem;
  readonly isEditing: boolean;
  readonly onToggle: (id: string) => void;
  readonly onEdit: (item: DeliverableItem) => void;
  readonly onDelete: (id: string) => void;
}

export function DeliverableCard({
  item,
  isEditing,
  onToggle,
  onEdit,
  onDelete
}: DeliverableCardProps) {
  const cardClasses = [
    "deliverable-card",
    item.completed ? "is-completed" : "",
    isEditing ? "is-editing" : ""
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <article className={cardClasses}>
      <div>
        <div className="card-top">
          <div className="badge-row">
            <span className="cat-badge">{item.category}</span>
            <span className={`prio-badge prio-${item.priority}`}>{item.priority}</span>
          </div>
          <span className="hours-label">{item.estimatedHours} hrs</span>
        </div>

        <h3 className="card-title">{item.title}</h3>
      </div>

      <div className="card-actions">
        <button
          type="button"
          className="action-btn"
          onClick={() => onToggle(item.id)}
        >
          {item.completed ? "Reopen" : "Complete"}
        </button>

        <div className="button-row">
          <button
            type="button"
            className="action-btn"
            onClick={() => onEdit(item)}
          >
            Edit
          </button>
          <button
            type="button"
            className="action-btn delete"
            onClick={() => onDelete(item.id)}
          >
            Delete
          </button>
        </div>
      </div>
    </article>
  );
}