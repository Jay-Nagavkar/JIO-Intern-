# Week 5 Milestone: RepoPulse Dashboard (TypeScript Migration)

Migration of the Week 4 JavaScript API Search & Bookmark Dashboard into a strictly typed Vite + TypeScript application (`strict: true`, `noImplicitAny: true`).

## Setup & Running Locally
1. Navigate to `Week-5/DAY-25/`.
2. Install dependencies with `npm install`.
3. Run `npx tsc --noEmit` to verify zero TypeScript compiler errors.
4. Start the local dev server with `npm run dev` or build for production with `npm run build`.

## Key Domain & API Types (`src/types.ts`)
- **`GitHubRepoItemDto` & `GitHubSearchResponseDto`**: Models the raw JSON payload returned by GitHub's `/search/repositories` REST API, explicitly accounting for nullable `description` and `language` fields (`string | null`).
- **`Repository`**: Normalized internal domain model with `readonly` properties (`id`, `fullName`, `url`, `description`, `language`, `stars`) consumed by the UI and storage modules.
- **`SortOption` (`"stars" | "updated" | "forks"`)**: Constrains query sorting parameters passed to `searchRepositories()`.
- **`DashboardView` (`"explore" | "bookmarks"`)**: Discriminates between live API search results and locally persisted bookmarks.
- **`BannerState` (`"hidden" | "loading" | "error"`)**: Governs status banner rendering in `src/ui.ts`.

## Module Architecture
- `src/types.ts`: Shared interfaces and union types.
- `src/api.ts`: Typed `fetch()` wrapper returning `Promise<Repository[]>` with DTO-to-domain mapping.
- `src/storage.ts`: `localStorage` persistence guarded at runtime via the `isRepository(value: unknown): value is Repository` type predicate.
- `src/ui.ts`: Type-safe DOM rendering functions using `createElement` and `textContent`.
- `src/main.ts`: Entry orchestrator with DOM null checks, union type guards, and delegated event handlers.

## Week 5 Completion Checkpoint
- [x] TypeScript project compiles cleanly (`npx tsc --noEmit`)
- [x] Domain and external REST API payloads are strictly typed
- [x] Zero unexplained `any` or `@ts-ignore` directives
- [x] Application logic split cleanly into typed ES modules