import { useState } from "react";
import { FocusCounterCard } from "./components/FocusCounterCard.tsx";
import { ChecklistItemRow } from "./components/ChecklistItemRow.tsx";
import type { GateItem } from "./types.ts";

const INITIAL_GATES: readonly GateItem[] = [
  {
    id: "ts-strict",
    label: "Verify zero TypeScript compiler errors (npx tsc --noEmit)",
    category: "TypeScript",
    completed: true
  },
  {
    id: "a11y-focus",
    label: "Test keyboard focus states and ARIA button attributes",
    category: "Accessibility",
    completed: false
  },
  {
    id: "state-immutability",
    label: "Confirm state arrays update immutably via functional updaters",
    category: "Testing",
    completed: false
  },
  {
    id: "git-commit",
    label: "Commit clean changes with daily format and push to Gitea",
    category: "Git",
    completed: false
  }
];

export function App() {
  const [gates, setGates] = useState<readonly GateItem[]>(INITIAL_GATES);

  function handleToggleGate(id: string): void {
    setGates(prev =>
      prev.map(item =>
        item.id === id ? { ...item, completed: !item.completed } : item
      )
    );
  }

  function handleCompleteAll(): void {
    setGates(prev => prev.map(item => ({ ...item, completed: true })));
  }

  function handleResetGates(): void {
    setGates(INITIAL_GATES);
  }

  const completedCount = gates.filter(item => item.completed).length;
  const progressPercent = Math.round((completedCount / gates.length) * 100);
  const allComplete = completedCount === gates.length;

  return (
    <main className="app-container">
      <header className="page-header">
        <div>
          <h1>Sprint Focus &amp; QA Gate Tracker</h1>
          <p className="subtitle">Week 6 Day 28: Interactive Events, useState &amp; Functional Updates</p>
        </div>
        <span className={allComplete ? "status-pill complete" : "status-pill"}>
          {completedCount} / {gates.length} Gates Passed ({progressPercent}%)
        </span>
      </header>

      <FocusCounterCard />

      <section className="card-surface" aria-labelledby="gates-heading">
        <div className="section-top">
          <h2 id="gates-heading" className="section-title">Release Readiness Checklist</h2>
          <div className="button-row">
            <button
              type="button"
              className="btn"
              onClick={handleCompleteAll}
              disabled={allComplete}
            >
              Pass All
            </button>
            <button
              type="button"
              className="btn"
              onClick={handleResetGates}
            >
              Reset Gates
            </button>
          </div>
        </div>

        <div className="progress-track" role="progressbar" aria-valuenow={progressPercent} aria-valuemin={0} aria-valuemax={100}>
          <div
            className={allComplete ? "progress-fill done" : "progress-fill"}
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        <ul className="gate-list">
          {gates.map(gate => (
            <ChecklistItemRow
              key={gate.id}
              item={gate}
              onToggle={handleToggleGate}
            />
          ))}
        </ul>
      </section>
    </main>
  );
}

export default App;