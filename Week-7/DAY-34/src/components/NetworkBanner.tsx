import { useOnlineStatus } from "../hooks/useOnlineStatus.ts";

export function NetworkBanner() {
  const isOnline = useOnlineStatus();

  return (
    <>
      <header className="page-header">
        <div>
          <h1>Offline-Aware Engineering Scratchpad</h1>
          <p className="subtitle">Week 7 Day 34: Derived Render State &amp; Reusable Custom Hooks</p>
        </div>

        <span
          className={isOnline ? "network-pill online" : "network-pill offline"}
          role="status"
          aria-live="polite"
        >
          <span className="status-dot" aria-hidden="true" />
          {isOnline ? "Online • Synced" : "Offline • Local Mode"}
        </span>
      </header>

      {!isOnline && (
        <div className="offline-notice" role="alert">
          Network connection lost. Changes continue saving automatically to localStorage via useLocalStorageState.
        </div>
      )}
    </>
  );
}