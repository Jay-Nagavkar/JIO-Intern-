# TrackIt — Requirements, Route Map & Domain Models

> **Day 56 · Step 1** | Folder: `Week-12/DAY-56/`  
> **Rule:** Planning only — no application code today.

---

## 1. Acceptance Criteria (11 Testable Criteria)

Every feature below maps to a verifiable user or engineering outcome:

1. **Issue List, Search & URL-Synced Filters**
   - Users can search issues by text (debounced `300ms` via `debounceTime + distinctUntilChanged + switchMap`), filter by `status`, `priority`, `type`, and `assigneeId`, sort by `createdAt`, `priority`, or `dueDate` (`asc`/`desc`), and paginate results.
   - All active filter, sort, and pagination state is mirrored in URL query parameters so refreshing or sharing a link preserves the exact view.

2. **Issue CRUD & Accessible Delete Confirmation**
   - Users can create, read, update, and delete issues.
   - Clicking **Delete** opens an in-page accessible confirmation dialog (traps focus, closes on `Escape`, returns focus to the trigger button on cancel).

3. **Strict Status Workflow (`Open → In Progress → In Review → Done`)**
   - Issues transition forward one step at a time (`open → in-progress → in-review → done`); skipping forward (e.g., `open → done`) is blocked by pure, unit-tested transition rules.
   - A `done` issue can be reopened back to `open`.

4. **Optimistic Status Updates with Rollback**
   - Changing an issue's status updates the UI immediately (optimistic update) while the `PATCH` request runs.
   - If the simulated API returns an error, the UI rolls back to the previous status and announces the failure via an `aria-live` toast notification.

5. **Issue Detail & Comments**
   - `/issues/:id` displays full issue metadata, allowed status transition actions, and a chronological comment thread.
   - Users can add a new comment (persisted in the mock API) without leaving the detail page.

6. **Dashboard Metrics via `computed()` Signals**
   - `/dashboard` displays total issues, counts by status and priority (rendered with hand-written CSS/SVG bars — no chart library), overdue issue count, and recent activity, all derived reactively via `computed()`.

7. **Kanban Board with Keyboard Accessibility**
   - `/board` groups issues into 4 columns (`Open`, `In Progress`, `In Review`, `Done`).
   - Every card includes an accessible keyboard move control (e.g., action menu / move buttons respecting the transition rules); drag-and-drop is optional and never the sole mechanism.

8. **Typed Reactive Form & Unsaved-Changes Guard**
   - `/issues/new` and `/issues/:id/edit` share a typed reactive form with synchronous validators: `title` (required, 5–100 chars), `description` (required, min 10 chars), `status`/`priority`/`type` (required), `dueDate` (optional, custom no-past-date validator), and a `labels` chip input.
   - Validation errors are linked to inputs via `aria-describedby`. **Reset** and **Cancel** buttons work as expected, and a functional `canDeactivate` guard warns before discarding dirty changes.

9. **Consistent 3-State UX (Loading, Empty, Error)**
   - Every data-driven screen (`/dashboard`, `/issues`, `/issues/:id`, `/board`) renders a skeleton loader while fetching, a helpful empty state with a **Clear filters** CTA when zero items match, and an error banner with a **Retry** button on API failure.

10. **Theme, Responsiveness & Accessibility**
    - Light/dark theme powered by CSS custom properties, defaulting to `prefers-color-scheme` and persisted in `localStorage`.
    - Mobile-first layout with **zero horizontal scroll at `375px`** (issue table collapses into cards on narrow viewports).
    - Semantic HTML, skip-to-content link, visible focus rings, no color-only status indicators, and **Lighthouse Accessibility ≥ 95**, **Performance ≥ 90**.

11. **Engineering Quality, Testing & Delivery**
    - Standalone components only, `ChangeDetectionStrategy.OnPush` everywhere, TypeScript `strict` mode (zero `any`), ESLint + Prettier clean, zero console errors/warnings.
    - `12+` behavior-focused unit tests (`ng test`), GitHub Actions CI, and GitHub Pages deployment with `--base-href` and `404.html` SPA fallback.

---

## 2. Route Map (Lazy-Loaded with `loadComponent`)

All routes use standalone `loadComponent` so each page's JS bundle is only downloaded when visited.

| Path | Component (Lazy) | Page `<title>` | Guards / Params / Notes |
| :--- | :--- | :--- | :--- |
| `''` | *(redirect)* | — | `redirectTo: '/dashboard'`, `pathMatch: 'full'` |
| `/dashboard` | `DashboardPageComponent` | `Dashboard — TrackIt` | Read-only metrics view |
| `/issues` | `IssueListPageComponent` | `Issues — TrackIt` | Query params: `search`, `status`, `priority`, `type`, `assigneeId`, `sort`, `order`, `page`, `pageSize` |
| `/issues/new` | `IssueFormPageComponent` | `New Issue — TrackIt` | **Must appear before `/issues/:id`**. `canDeactivate: [unsavedChangesGuard]` |
| `/issues/:id` | `IssueDetailPageComponent` | `Issue Detail — TrackIt` | Route param `:id` (numeric). Invalid/missing ID shows Not Found / Error state |
| `/issues/:id/edit` | `IssueFormPageComponent` | `Edit Issue — TrackIt` | Route param `:id`. Pre-fills form. `canDeactivate: [unsavedChangesGuard]` |
| `/board` | `BoardPageComponent` | `Board — TrackIt` | Kanban columns by `IssueStatus` |
| `**` | `NotFoundPageComponent` | `Page Not Found — TrackIt` | Wildcard fallback with link back to `/dashboard` |

> **Routing Gotcha:** `/issues/new` must be registered **above** `/issues/:id` in `app.routes.ts`. Angular matches routes top-to-bottom; otherwise `"new"` would be captured as `:id = "new"`.

---

## 3. Domain Models (`src/app/models/`)

```ts
export type IssueStatus = 'open' | 'in-progress' | 'in-review' | 'done';
export type IssuePriority = 'low' | 'medium' | 'high' | 'critical';
export type IssueType = 'bug' | 'feature' | 'task';

export interface Issue {
  id: number;
  title: string;
  description: string;
  status: IssueStatus;
  priority: IssuePriority;
  type: IssueType;
  assigneeId: number | null;
  labels: string[];
  dueDate: string | null;   // ISO date string (YYYY-MM-DD) or null
  createdAt: string;        // ISO timestamp
  updatedAt: string;        // ISO timestamp
}

export interface User {
  id: number;
  name: string;
  avatarUrl?: string;
}

export interface Comment {
  id: number;
  issueId: number;
  authorId: number;
  body: string;
  createdAt: string;        // ISO timestamp
}

export interface IssueFilters {
  search?: string;
  status?: IssueStatus;
  priority?: IssuePriority;
  type?: IssueType;
  assigneeId?: number;
  sort?: 'createdAt' | 'priority' | 'dueDate';
  order?: 'asc' | 'desc';
  page?: number;
  pageSize?: number;
}

/** Envelope returned by the paginated list endpoint. */
export interface PaginatedIssues {
  items: Issue[];
  total: number;
  page: number;
  pageSize: number;
}
```
