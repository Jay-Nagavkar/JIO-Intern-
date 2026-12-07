# Week 7 Milestone: DevPulse Repository & Watchlist Hub

React + TypeScript application demonstrating normalized reducer state, split Context providers, custom data-fetching hooks with `AbortController` cleanup, and derived render calculations without redundant effects.

## Setup & Running Locally
1. Navigate to `Week-7/DAY-35/`.
2. Install dependencies with `npm install`.
3. Run `npx tsc --noEmit` to verify zero TypeScript compiler errors.
4. Launch the development server with `npm run dev` or build for production with `npm run build`.

## Architecture Highlights (Week 7)
- **Normalized State & Split Context (`src/context/WatchlistContext.tsx`):** Stores pinned repositories once in an `entities` lookup map alongside `orderedIds`, exposing `useWatchlistState()` and `useWatchlistDispatch()` separately so action-only consumers avoid unnecessary re-renders.
- **Custom Data-Fetching Hook (`src/hooks/useRepoSearch.ts`):** Encapsulates external GitHub REST API requests inside `useEffect` with `AbortController` cancellation on rapid query switches or unmount, returning a discriminated `SearchFetchState` union (`loading` | `success` | `error`).
- **Zero Unnecessary Effects:** Filtered watchlist entries, pinned indicators, and header summary counters are computed directly during render from primary state.

## Application Preview
![DevPulse Repository & Watchlist Hub Screenshot](./docs/week7-preview.png)

## Week 7 Completion Checkpoint
- [x] Normalized state structure with pure `useReducer` state transitions
- [x] Split State/Dispatch Context provider with typed consumer hooks
- [x] Custom data-fetching hook with `AbortController` cleanup
- [x] Derived values computed during render without redundant effects