import { useWatchlistState } from "../context/WatchlistContext.tsx";

export function Header() {
  const { entities, orderedIds } = useWatchlistState();

  const adoptCount = orderedIds.filter(
    id => entities[id]?.priority === "adopt"
  ).length;

  return (
    <header className="site-header">
      <div>
        <h1>DevPulse Repository &amp; Watchlist Hub</h1>
        <p className="subtitle">Week 7 Milestone: Context + Reducer, Custom Fetch Hooks &amp; Derived State</p>
      </div>

      <div className="header-pills">
        <span className="pill pinned">
          {orderedIds.length} Pinned {orderedIds.length === 1 ? "Repo" : "Repos"}
        </span>
        <span className="pill">
          {adoptCount} Marked Adopt
        </span>
      </div>
    </header>
  );
}