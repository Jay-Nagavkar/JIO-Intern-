import type { ReleaseGate } from "../types.ts";

interface GateCardProps {
  readonly gate: ReleaseGate;
  readonly onToggle: (id: string) => void;
  readonly onDelete: (id: string) => void;
}

export function GateCard({ gate, onToggle, onDelete }: GateCardProps) {
  return (
    <article className={gate.passed ? "gate-card passed" : "gate-card"}>
      <div>
        <div className="gate-top">
          <span className="owner-badge">{gate.owner}</span>
          <span>{gate.passed ? "Verified" : "Pending"}</span>
        </div>
        <h3 className="gate-title">{gate.title}</h3>
      </div>

      <div className="card-actions">
        <button
          type="button"
          className="action-btn"
          onClick={() => onToggle(gate.id)}
          aria-pressed={gate.passed}
          aria-label={gate.passed ? `Reopen ${gate.title}` : `Approve ${gate.title}`}
        >
          {gate.passed ? "Reopen" : "Approve"}
        </button>

        <button
          type="button"
          className="action-btn delete"
          onClick={() => onDelete(gate.id)}
          aria-label={`Remove ${gate.title}`}
        >
          Remove
        </button>
      </div>
    </article>
  );
}