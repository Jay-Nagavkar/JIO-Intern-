import { createContext, useContext, useEffect, useReducer } from "react";
import type { Dispatch, ReactNode } from "react";
import type { WatchlistAction, WatchlistEntry, WatchlistState } from "../types/index.ts";

const STORAGE_KEY = "devpulse_watchlist_w7_v1";

const EMPTY_WATCHLIST_STATE: WatchlistState = {
  entities: {},
  orderedIds: []
};

function isWatchlistState(value: unknown): value is WatchlistState {
  if (typeof value !== "object" || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.entities === "object" &&
    candidate.entities !== null &&
    Array.isArray(candidate.orderedIds)
  );
}

function loadInitialWatchlist(): WatchlistState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) return EMPTY_WATCHLIST_STATE;
    const parsed: unknown = JSON.parse(raw);
    return isWatchlistState(parsed) ? parsed : EMPTY_WATCHLIST_STATE;
  } catch {
    return EMPTY_WATCHLIST_STATE;
  }
}

function assertNever(value: never): never {
  throw new Error(`Unhandled watchlist action: ${JSON.stringify(value)}`);
}

function watchlistReducer(
  state: WatchlistState,
  action: WatchlistAction
): WatchlistState {
  switch (action.type) {
    case "REPO_PINNED": {
      const { repo } = action.payload;
      if (state.entities[repo.id] !== undefined) {
        return state;
      }

      const newEntry: WatchlistEntry = {
        repo,
        priority: "evaluate",
        note: ""
      };

      return {
        entities: {
          ...state.entities,
          [repo.id]: newEntry
        },
        orderedIds: [repo.id, ...state.orderedIds]
      };
    }

    case "REPO_UNPINNED": {
      const { [action.payload.id]: removed, ...remaining } = state.entities;
      if (removed === undefined) {
        return state;
      }

      return {
        entities: remaining,
        orderedIds: state.orderedIds.filter(id => id !== action.payload.id)
      };
    }

    case "PRIORITY_UPDATED": {
      const existing = state.entities[action.payload.id];
      if (existing === undefined) {
        return state;
      }

      return {
        ...state,
        entities: {
          ...state.entities,
          [existing.repo.id]: {
            ...existing,
            priority: action.payload.priority
          }
        }
      };
    }

    case "NOTE_UPDATED": {
      const existing = state.entities[action.payload.id];
      if (existing === undefined) {
        return state;
      }

      return {
        ...state,
        entities: {
          ...state.entities,
          [existing.repo.id]: {
            ...existing,
            note: action.payload.note
          }
        }
      };
    }

    case "WATCHLIST_CLEARED": {
      return EMPTY_WATCHLIST_STATE;
    }

    default:
      return assertNever(action);
  }
}

const WatchlistStateContext = createContext<WatchlistState | null>(null);
const WatchlistDispatchContext = createContext<Dispatch<WatchlistAction> | null>(null);

interface WatchlistProviderProps {
  readonly children: ReactNode;
}

export function WatchlistProvider({ children }: WatchlistProviderProps) {
  const [state, dispatch] = useReducer(
    watchlistReducer,
    undefined,
    loadInitialWatchlist
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      return;
    }
  }, [state]);

  return (
    <WatchlistStateContext.Provider value={state}>
      <WatchlistDispatchContext.Provider value={dispatch}>
        {children}
      </WatchlistDispatchContext.Provider>
    </WatchlistStateContext.Provider>
  );
}

export function useWatchlistState(): WatchlistState {
  const context = useContext(WatchlistStateContext);
  if (context === null) {
    throw new Error("useWatchlistState must be used within a WatchlistProvider.");
  }
  return context;
}

export function useWatchlistDispatch(): Dispatch<WatchlistAction> {
  const context = useContext(WatchlistDispatchContext);
  if (context === null) {
    throw new Error("useWatchlistDispatch must be used within a WatchlistProvider.");
  }
  return context;
}