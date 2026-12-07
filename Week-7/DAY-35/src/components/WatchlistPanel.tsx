import { useState } from "react";
import { useWatchlistDispatch, useWatchlistState } from "../context/WatchlistContext.tsx";
import type { PriorityFilter, WatchlistEntry, WatchPriority } from "../types/index.ts";

function isWatchPriority(value: string): value is WatchPriority {
  return value === "evaluate" || value === "adopt" || value === "reference";
}

function isPriorityFilter(value: string): value is PriorityFilter {
  return value === "all" || isWatchPriority(value);
}

export function WatchlistPanel() {
  const { entities, orderedIds } = useWatchlistState();
  const dispatch = useWatchlistDispatch();
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>("all");

  const allEntries: WatchlistEntry[] = orderedIds
    .map(id => entities[id])
    .filter((entry): entry is WatchlistEntry => entry !== undefined);

  const visibleEntries =
    priorityFilter === "all"
      ? allEntries
      : allEntries.filter(entry => entry.priority === priorityFilter);

  return (
    <aside className="card-surface" aria-labelledby="watchlist-heading">
      <div className="section-header">
        <h2 id="watchlist-heading" className="section-title">Engineering Watchlist</h2>
        {allEntries.length > 0 && (
          <button
            type="button"
            className="btn"
            onClick={() => dispatch({ type: "WATCHLIST_CLEARED" })}
          >
            Clear
          </button>
        )}
      </div>

      {allEntries.length > 0 && (
        <div className="watchlist-controls">
          <select
            className="form-control grow-input"
            value={priorityFilter}
            onChange={event => {
              if (isPriorityFilter(event.target.value)) {
                setPriorityFilter(event.target.value);
              }
            }}
            aria-label="Filter watchlist by priority"
          >
            <option value="all">All Priorities ({allEntries.length})</option>
            <option value="evaluate">Evaluate</option>
            <option value="adopt">Adopt</option>
            <option value="reference">Reference</option>
          </select>
        </div>
      )}

      {visibleEntries.length === 0 ? (
        <p className="empty-state">
          {allEntries.length === 0
            ? "Pin repositories from the search feed to organize evaluation notes."
            : "No pinned repositories match the selected priority filter."}
        </p>
      ) : (
        <ul className="repo-list">
          {visibleEntries.map(({ repo, priority, note }) => (
            <li key={repo.id} className="watchlist-item">
              <div className="watchlist-top">
                <a
                  className="repo-link"
                  href={repo.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {repo.fullName}
                </a>

                <button
                  type="button"
                  className="remove-btn"
                  onClick={() =>
                    dispatch({ type: "REPO_UNPINNED", payload: { id: repo.id } })
                  }
                >
                  Remove
                </button>
              </div>

              <div className="watchlist-top">
                <span className="lang-tag">{repo.language}</span>
                <select
                  className="priority-select"
                  value={priority}
                  onChange={event => {
                    if (isWatchPriority(event.target.value)) {
                      dispatch({
                        type: "PRIORITY_UPDATED",
                        payload: { id: repo.id, priority: event.target.value }
                      });
                    }
                  }}
                  aria-label={`Priority for ${repo.fullName}`}
                >
                  <option value="evaluate">Evaluate</option>
                  <option value="adopt">Adopt</option>
                  <option value="reference">Reference</option>
                </select>
              </div>

              <input
                type="text"
                className="note-input"
                value={note}
                onChange={event =>
                  dispatch({
                    type: "NOTE_UPDATED",
                    payload: { id: repo.id, note: event.target.value }
                  })
                }
                placeholder="Add technical evaluation note..."
                aria-label={`Note for ${repo.fullName}`}
              />
            </li>
          ))}
        </ul>
      )}
    </aside>
  );
}