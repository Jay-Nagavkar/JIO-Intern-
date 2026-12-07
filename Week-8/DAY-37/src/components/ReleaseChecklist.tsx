import { useState } from "react";
import type { FormEvent } from "react";
import { useToggle } from "../hooks/useToggle.ts";
import type { ReleaseGate } from "../types.ts";
import { GateCard } from "./GateCard.tsx";

interface ReleaseChecklistProps {
  readonly initialGates: readonly ReleaseGate[];
}

export function ReleaseChecklist({ initialGates }: ReleaseChecklistProps) {
  const [gates, setGates] = useState<readonly ReleaseGate[]>(initialGates);
  const [titleInput, setTitleInput] = useState<string>("");
  const [ownerInput, setOwnerInput] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [showGuidelines, toggleGuidelines] = useToggle(false);

  function handleAddGate(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    const cleanTitle = titleInput.trim();
    const cleanOwner = ownerInput.trim();

    if (cleanTitle.length < 3) {
      setErrorMsg("Gate title must be at least 3 characters.");
      return;
    }

    if (cleanOwner.length < 2) {
      setErrorMsg("Owner name must be at least 2 characters.");
      return;
    }

    const nextGate: ReleaseGate = {
      id: `GATE-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: cleanTitle,
      owner: cleanOwner,
      passed: false
    };

    setErrorMsg("");
    setGates(prev => [nextGate, ...prev]);
    setTitleInput("");
    setOwnerInput("");
  }

  function handleToggleGate(id: string): void {
    setGates(prev =>
      prev.map(gate =>
        gate.id === id ? { ...gate, passed: !gate.passed } : gate
      )
    );
  }

  function handleDeleteGate(id: string): void {
    setGates(prev => prev.filter(gate => gate.id !== id));
  }

  const passedCount = gates.filter(gate => gate.passed).length;
  const allReady = gates.length > 0 && passedCount === gates.length;

  return (
    <div className="app-container">
      <header className="page-header">
        <div>
          <h1>Release Readiness Checklist</h1>
          <p className="subtitle">Week 8 Day 37 • Vitest &amp; React Testing Library</p>
        </div>

        <span
          className={allReady ? "status-pill ready" : "status-pill"}
          role="status"
        >
          {passedCount} of {gates.length} Gates Verified
        </span>
      </header>

      <section className="card-surface" aria-labelledby="new-gate-heading">
        <div className="section-header">
          <h2 id="new-gate-heading" className="section-title">Add Verification Gate</h2>
          <button
            type="button"
            className="btn"
            onClick={toggleGuidelines}
            aria-expanded={showGuidelines}
          >
            {showGuidelines ? "Hide QA Policy" : "Show QA Policy"}
          </button>
        </div>

        <form className="add-form" onSubmit={handleAddGate} noValidate>
          <input
            type="text"
            className="form-control grow-input"
            value={titleInput}
            onChange={event => setTitleInput(event.target.value)}
            placeholder="Verification step (e.g., Run Vitest suite)"
            aria-label="Verification step"
          />
          <input
            type="text"
            className="form-control"
            value={ownerInput}
            onChange={event => setOwnerInput(event.target.value)}
            placeholder="Owner (e.g., Jay)"
            aria-label="Gate owner"
          />
          <button type="submit" className="btn btn-primary">
            Add Gate
          </button>
        </form>

        <p className="error-msg" role="alert">
          {errorMsg}
        </p>

        {showGuidelines && (
          <div className="notes-panel">
            Every release requires zero TypeScript compiler errors and 100% passing component tests before tagging.
          </div>
        )}
      </section>

      <section className="card-surface" aria-labelledby="gates-list-heading">
        <div className="section-header">
          <h2 id="gates-list-heading" className="section-title">Active Gates</h2>
        </div>

        {gates.length === 0 ? (
          <p className="empty-state">No verification gates configured.</p>
        ) : (
          <div className="gate-grid">
            {gates.map(gate => (
              <GateCard
                key={gate.id}
                gate={gate}
                onToggle={handleToggleGate}
                onDelete={handleDeleteGate}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}