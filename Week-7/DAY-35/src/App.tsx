import { useState } from "react";
import { WatchlistProvider } from "./context/WatchlistContext.tsx";
import { Header } from "./components/Header.tsx";
import { SearchToolbar } from "./components/SearchToolbar.tsx";
import { RepoCard } from "./components/RepoCard.tsx";
import { WatchlistPanel } from "./components/WatchlistPanel.tsx";
import { useRepoSearch } from "./hooks/useRepoSearch.ts";

function ExploreWorkspace() {
  const [searchQuery, setSearchQuery] = useState<string>("react");
  const [refreshCounter, setRefreshCounter] = useState<number>(0);
  const fetchState = useRepoSearch(searchQuery, refreshCounter);

  return (
    <main className="app-container">
      <Header />

      <div className="workspace-grid">
        <section className="card-surface" aria-labelledby="explore-heading">
          <div className="section-header">
            <h2 id="explore-heading" className="section-title">Explore GitHub Repositories</h2>
          </div>

          <SearchToolbar
            activeQuery={searchQuery}
            isLoading={fetchState.status === "loading"}
            onSubmitQuery={next => setSearchQuery(next)}
            onRefresh={() => setRefreshCounter(prev => prev + 1)}
          />

          {fetchState.status === "loading" && (
            <div className="loading-box" role="status" aria-live="polite">
              <span className="spinner" aria-hidden="true" />
              <span>Fetching repositories for "{searchQuery}"...</span>
            </div>
          )}

          {fetchState.status === "error" && (
            <div className="error-box" role="alert">
              <span>{fetchState.message}</span>
              <button
                type="button"
                className="btn"
                onClick={() => setRefreshCounter(prev => prev + 1)}
              >
                Retry
              </button>
            </div>
          )}

          {fetchState.status === "success" && (
            <>
              {fetchState.repos.length === 0 ? (
                <p className="empty-state">
                  No repositories found for "{searchQuery}".
                </p>
              ) : (
                <ul className="repo-list">
                  {fetchState.repos.map(repo => (
                    <RepoCard key={repo.id} repo={repo} />
                  ))}
                </ul>
              )}
            </>
          )}
        </section>

        <WatchlistPanel />
      </div>
    </main>
  );
}

export function App() {
  return (
    <WatchlistProvider>
      <ExploreWorkspace />
    </WatchlistProvider>
  );
}

export default App;