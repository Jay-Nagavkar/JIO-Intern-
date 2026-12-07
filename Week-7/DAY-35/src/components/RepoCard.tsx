import { useWatchlistDispatch, useWatchlistState } from "../context/WatchlistContext.tsx";
import type { RepoSummary } from "../types/index.ts";

interface RepoCardProps {
  readonly repo: RepoSummary;
}

export function RepoCard({ repo }: RepoCardProps) {
  const { entities } = useWatchlistState();
  const dispatch = useWatchlistDispatch();
  const isPinned = entities[repo.id] !== undefined;

  function handleTogglePin(): void {
    if (isPinned) {
      dispatch({ type: "REPO_UNPINNED", payload: { id: repo.id } });
    } else {
      dispatch({ type: "REPO_PINNED", payload: { repo } });
    }
  }

  return (
    <li className={isPinned ? "repo-card is-pinned" : "repo-card"}>
      <div className="repo-top">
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
          className={isPinned ? "pin-btn pinned" : "pin-btn"}
          onClick={handleTogglePin}
          aria-pressed={isPinned}
        >
          {isPinned ? "Pinned" : "Pin to Watchlist"}
        </button>
      </div>

      <p className="repo-desc">{repo.description}</p>

      <div className="repo-meta">
        <span className="lang-tag">{repo.language}</span>
        <span>{repo.stars.toLocaleString()} stars</span>
      </div>
    </li>
  );
}