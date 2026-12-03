import type { GateItem } from "../types.ts";

interface ChecklistItemRowProps {
  readonly item: GateItem;
  readonly onToggle: (id: string) => void;
}

export function ChecklistItemRow({ item, onToggle }: ChecklistItemRowProps) {
  return (
    <li className={item.completed ? "gate-row checked" : "gate-row"}>
      <div className="gate-info">
        <span className="gate-title">{item.label}</span>
        <span className="gate-tag">Category: {item.category}</span>
      </div>

      <button
        type="button"
        className="toggle-btn"
        onClick={() => onToggle(item.id)}
        aria-pressed={item.completed}
      >
        {item.completed ? "Completed" : "Mark Done"}
      </button>
    </li>
  );
}