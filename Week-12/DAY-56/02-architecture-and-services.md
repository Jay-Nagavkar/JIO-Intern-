# TrackIt — Component Tree, Service Boundaries & State Strategy

> **Day 56 · Step 2** | Folder: `Week-12/DAY-56/`

---

## 1. Target Folder Structure (`src/app/`)

```text
src/app/
  core/
    guards/
      unsaved-changes.guard.ts       # Functional CanDeactivate guard
    interceptors/
      auth-header.interceptor.ts     # Adds fake X-Auth-Token / Authorization header
      logging.interceptor.ts         # Logs method, URL, status, duration (dev)
      error.interceptor.ts           # Normalizes HTTP errors into user-friendly messages
      mock-api.interceptor.ts        # In-memory backend (30+ issues, 5+ users, comments, latency, failure toggle)
    services/
      issue-api.service.ts           # HttpClient calls for /api/issues
      issue-store.service.ts         # Signal store + optimistic updates + computed() dashboard metrics
      user.service.ts                # HttpClient calls + signal cache for /api/users
      comment.service.ts             # HttpClient calls for /api/issues/:id/comments
      notification.service.ts        # Signal-based toast queue (aria-live)
      theme.service.ts               # Light/dark theme + prefers-color-scheme + localStorage
  models/
    issue.model.ts                   # Issue, IssueStatus, IssuePriority, IssueType, IssueFilters, PaginatedIssues
    user.model.ts                    # User
    comment.model.ts                 # Comment
    issue-workflow.ts                # Pure status transition rules (unit-tested)
  features/
    dashboard/
      dashboard-page.component.ts    # Smart
      components/
        metric-card.component.ts     # Presentational
        bar-chart.component.ts       # Presentational (pure CSS/SVG bars)
        recent-activity.component.ts # Presentational
    issues/
      issue-list-page.component.ts   # Smart (URL query params + switchMap)
      issue-detail-page.component.ts # Smart
      issue-form-page.component.ts   # Smart (Create + Edit + canDeactivate)
      components/
        issue-filters.component.ts   # Presentational
        issue-table.component.ts     # Presentational (table on desktop, cards at 375px)
        issue-comments.component.ts  # Presentational
        label-chip-input.component.ts# Presentational (or ControlValueAccessor)
    board/
      board-page.component.ts        # Smart
      components/
        board-column.component.ts    # Presentational
        board-card.component.ts      # Presentational (includes accessible Move menu/buttons)
    not-found/
      not-found-page.component.ts    # Presentational
  shared/
    components/
      skeleton-loader.component.ts   # Loading state
      empty-state.component.ts       # Empty state + Clear Filters CTA
      error-banner.component.ts      # Error state + Retry CTA
      confirm-dialog.component.ts    # Accessible modal (focus trap, Escape, return focus)
      toast-container.component.ts   # aria-live="polite" / "assertive" notifications
      status-badge.component.ts      # Icon + text + color (never color-only)
      priority-badge.component.ts    # Icon + text + color (never color-only)
  app.component.ts                   # App shell (skip link, header, nav, theme toggle, router-outlet, toast)
  app.routes.ts                      # Lazy-loaded routes
  app.config.ts                      # provideRouter, provideHttpClient(withInterceptors([...]))
```

---

## 2. Component Tree (Smart vs. Presentational)

**Rule:**
- **Smart (Container) components** inject services/stores, read/write signals, manage router params, and handle side effects.
- **Presentational components** use **only `input()` and `output()`**, `ChangeDetectionStrategy.OnPush`, and inject **zero** data services.

```text
AppComponent (Smart Shell)
├── SkipLink + HeaderNav + ThemeToggle (ThemeService)
├── <router-outlet>
│   ├── DashboardPageComponent (Smart: IssueStoreService)
│   │   ├── SkeletonLoader / ErrorBanner / EmptyState
│   │   ├── MetricCardComponent (input: label, value, tone)
│   │   ├── BarChartComponent (input: title, bars[])
│   │   └── RecentActivityComponent (input: issues[], usersById)
│   │
│   ├── IssueListPageComponent (Smart: IssueApiService, UserService, Router, ActivatedRoute)
│   │   ├── IssueFiltersComponent (input: filters, users; output: filtersChange, clearFilters)
│   │   ├── SkeletonLoader / ErrorBanner / EmptyState
│   │   └── IssueTableComponent (input: issues, usersById; output: statusChange, deleteRequest)
│   │       ├── StatusBadgeComponent (input: status)
│   │       └── PriorityBadgeComponent (input: priority)
│   │
│   ├── IssueDetailPageComponent (Smart: IssueStoreService, CommentService, NotificationService)
│   │   ├── SkeletonLoader / ErrorBanner
│   │   ├── StatusBadgeComponent / PriorityBadgeComponent
│   │   ├── IssueCommentsComponent (input: comments, usersById, submitting; output: addComment)
│   │   └── ConfirmDialogComponent (input: open, title, message; output: confirm, cancel)
│   │
│   ├── IssueFormPageComponent (Smart: IssueStoreService, UserService, ActivatedRoute, Router)
│   │   └── LabelChipInputComponent (input: labels; output: labelsChange)
│   │
│   └── BoardPageComponent (Smart: IssueStoreService, NotificationService)
│       ├── SkeletonLoader / ErrorBanner / EmptyState
│       └── BoardColumnComponent (input: status, issues; output: moveIssue)
│           └── BoardCardComponent (input: issue, allowedTransitions; output: move)
└── ToastContainerComponent (NotificationService)
```

---

## 3. Service & Interceptor Boundaries

| Layer | Responsibility | What It Must NOT Do |
| :--- | :--- | :--- |
| **`IssueApiService`** | Thin `HttpClient` wrapper (`getIssues`, `getIssue`, `createIssue`, `updateIssue`, `patchStatus`, `deleteIssue`). | No UI state, no toasts, no `Router` calls. |
| **`IssueStoreService`** | Holds `issues` signal, `loading`/`error` signals, `computed()` dashboard stats, and performs **optimistic status updates with rollback**. | No DOM manipulation, no direct `localStorage`. |
| **`UserService` / `CommentService`** | Fetch users (cached in a signal) and issue comments via `HttpClient`. | No component logic. |
| **`NotificationService`** | Manages toast stack (`signal<Toast[]>`) with auto-dismiss timers. | No HTTP calls. |
| **`ThemeService`** | Reads `prefers-color-scheme` + `localStorage`, sets `data-theme` on `document.documentElement`. | No business logic. |
| **`issue-workflow.ts`** | Pure functions: `canTransition(from, to)`, `getAllowedNextStatuses(current)`. | Zero Angular imports (pure TS, trivially unit-tested). |
| **Functional Interceptors** | Order in `withInterceptors([...])`: `authHeaderInterceptor` → `loggingInterceptor` → `errorInterceptor` → `mockApiInterceptor`. | Never mutate component state directly. |

> **Why interceptor order matters:** `authHeaderInterceptor` attaches the header first, `loggingInterceptor` measures the full round-trip, `errorInterceptor` catches errors coming back from `mockApiInterceptor`, and `mockApiInterceptor` sits last so it acts as the "network" boundary.

---

## 4. Signals vs. RxJS — Deliberate Strategy

| Use Case | Choice | Why |
| :--- | :--- | :--- |
| Component & store state (`issues`, `loading`, `error`, `toasts`, `theme`) | **Signals** (`signal()`) | Synchronous, fine-grained change detection with `OnPush`, zero subscription boilerplate. |
| Derived dashboard metrics (counts by status/priority, overdue count, recent 5) | **`computed()`** | Automatically memoized; recalculates only when `issues()` changes. |
| Side effects like syncing theme to DOM / `localStorage` | **`effect()`** (sparingly) | Clean bridge between a signal and an external browser API (`document`, `localStorage`). |
| Debounced search + URL query-param driven fetches | **RxJS** (`debounceTime`, `distinctUntilChanged`, `switchMap`) | RxJS excels at **time and cancellation**: if a user types `"bug"` then `"auth"`, `switchMap` cancels the stale in-flight HTTP request. |
| HTTP requests (`HttpClient`) | **RxJS** (`Observable`) | Angular's `HttpClient` returns cold Observables; easy to compose with `switchMap`, `catchError`, and `takeUntilDestroyed()`. |
