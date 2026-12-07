import { useState } from "react";
import type { FormEvent } from "react";

interface SearchToolbarProps {
  readonly activeQuery: string;
  readonly isLoading: boolean;
  readonly onSubmitQuery: (nextQuery: string) => void;
  readonly onRefresh: () => void;
}

const PRESET_TOPICS: readonly string[] = [
  "react",
  "typescript",
  "angular",
  "vite",
  "state-management"
];

export function SearchToolbar({
  activeQuery,
  isLoading,
  onSubmitQuery,
  onRefresh
}: SearchToolbarProps) {
  const [draft, setDraft] = useState<string>(activeQuery);

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    const clean = draft.trim();
    if (clean.length >= 2) {
      onSubmitQuery(clean);
    }
  }

  function handleSelectPreset(topic: string): void {
    setDraft(topic);
    onSubmitQuery(topic);
  }

  return (
    <div>
      <form className="search-form" onSubmit={handleSubmit}>
        <input
          type="text"
          className="form-control grow-input"
          value={draft}
          onChange={event => setDraft(event.target.value)}
          placeholder="Search GitHub repositories..."
          aria-label="Search GitHub repositories"
        />
        <button type="submit" className="btn btn-primary" disabled={isLoading}>
          Search
        </button>
        <button type="button" className="btn" onClick={onRefresh} disabled={isLoading}>
          Refresh
        </button>
      </form>

      <div className="topic-chips" role="group" aria-label="Quick topic presets">
        {PRESET_TOPICS.map(topic => (
          <button
            key={topic}
            type="button"
            className={activeQuery.toLowerCase() === topic ? "chip-btn active" : "chip-btn"}
            onClick={() => handleSelectPreset(topic)}
          >
            {topic}
          </button>
        ))}
      </div>
    </div>
  );
}