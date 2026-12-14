# TrackIt — Architecture & Acceptance Criteria (Day 56)

## 1. Problem Statement & User Personas
**TrackIt** is a lightweight, keyboard-accessible issue tracker built with modern standalone Angular (zoneless, Signals + RxJS, strict TypeScript, pure native CSS) and an in-memory/`localStorage` mock `HttpClient` API so it runs reliably as a static site without backend hosting.

- **Developer / IC:** Needs to search, filter, create, and update issues quickly using keyboard shortcuts, URL-shareable filters, and a clean detail view.
- **Tech Lead / Reviewer:** Needs an executive sprint dashboard (`/`), a board view (`/issues?view=board`) to inspect workflow bottlenecks, and an `/activity` telemetry log to inspect API health and error recovery.

---

## 2. Route Table

All feature pages render inside a nested `ShellLayout` (`header`, `nav`, `<router-outlet />`, `footer`) using lazy `loadComponent` routes and `withComponentInputBinding()`.

| Path | Page Component | Purpose |
| :--- | :--- | :--- |
| `/` | `DashboardPage` | Sprint overview, KPI `MetricCard`s, priority/status breakdown, recent activity, quick links |
| `/issues` | `IssuesListPage` | Searchable, filterable issue directory + board toggle synced to `?q=&status=&priority=&view=` |
| `/issues/new` | `IssueEditorPage` | Create mode: strictly typed reactive form with field & cross-field validators |
| `/issues/:id` | `IssueDetailPage` | Parameterized detail view (`id = input.required<string>()`), transitions, comments, delete |
| `/issues/:id/edit` | `IssueEditorPage` | Edit mode: hydrates form via `effect()`, supports Save, Reset Changes, and Cancel Edit |
| `/activity` | `ActivityTelemetryPage` | Issue mutation audit log + live `HttpInterceptorFn` telemetry + simulated latency/error toggle |
| `/**` | `NotFoundPage` | Wildcard 404 route with accessible recovery link back to `/` |

---

## 3. Domain Models & DTO Contracts (`src/app/models/issue.model.ts`)
- **Strict Unions:** `IssueStatus` (`'open' | 'in-progress' | 'in-review' | 'done'`), `IssuePriority` (`'low' | 'medium' | 'high' | 'critical'`), `IssueCategory` (`'bug' | 'feature' | 'task'`).
- **DTOs (Wire/Storage):** `IssueDto`, `IssueCommentDto`, `CreateIssueDto`, `UpdateIssueDto`.
- **Domain Models (App):** `Issue`, `IssueComment`, `SprintSummary`, `IssueQueryParams`, `RequestTelemetryEntry` (all `readonly` properties, zero `any`).

---

## 4. Component Tree & Service / DI Boundaries

```text
App (src/app/app.ts)
└── ShellLayout (header, nav + live open badge, <router-outlet />, footer)
    ├── DashboardPage        ──► IssueStore (computed SprintSummary + recent issues)
    │   └── MetricCard (input.required)
    ├── IssuesListPage       ──► IssueStore + ActivatedRoute.queryParamMap (switchMap)
    │   ├── IssueCard (input.required, output)
    │   └── StatusBadge (input.required)
    ├── IssueDetailPage      ──► IssueStore (loadById, transitionStatus, addComment, delete)
    │   └── StatusBadge
    ├── IssueEditorPage      ──► IssueStore + Typed Reactive Form (create / edit)
    ├── ActivityTelemetryPage──► IssueStore + RequestTelemetry (toggle simulated error)
    └── NotFoundPage
```

| Service / Interceptor | Scope | Responsibility |
| :--- | :--- | :--- |
| **`IssueApiService`** | `providedIn: 'root'` | `HttpClient` CRUD (`GET`, `POST`, `PUT`, `DELETE`), DTO ↔ Domain mapping, mock `localStorage` backend with deterministic latency and error simulation. |
| **`IssueStore`** | `providedIn: 'root'` | Private writable `signal()` state (`issues`, `loading`, `error`, `activityLog`), `.asReadonly()` views, `computed()` KPIs & filters, `effect()` for `localStorage` sync. |
| **`RequestTelemetry`** | `providedIn: 'root'` | Records live HTTP method, URL, status (`200`, `201`, `4xx/5xx`, `CANCELLED`), and latency `durationMs`. |
| **`trackitApiInterceptor`** | Functional (`HttpInterceptorFn`) | Attaches `X-TrackIt-Client` & `X-Request-Id` headers and logs request telemetry & cancellation (`finalize`). |

---

## 5. ASCII Wireframes

### 5.1 Shell Layout & Dashboard (`/`)
```text
+-------------------------------------------------------------------------+
| TrackIt   [Dashboard] [Issues (4)] [New Issue] [Activity]               |
+-------------------------------------------------------------------------+
| Sprint Overview                                            [+ New Issue]|
| +-------------+ +-------------+ +-------------+ +-------------+         |
| | Total: 8    | | Open: 3     | | In Progress | | Critical: 2 |         |
| +-------------+ +-------------+ +-------------+ +-------------+         |
| [Status Breakdown Bars]               [Recent Activity Feed]            |
+-------------------------------------------------------------------------+
| TrackIt Capstone · Angular Standalone + Signals + HttpClient            |
+-------------------------------------------------------------------------+
```

### 5.2 Issues Explorer (`/issues?q=...&status=...&priority=...&view=list|board`)
```text
+-------------------------------------------------------------------------+
| Issues                                              [List | Board]      |
| [Search title/desc...]  [Status v]  [Priority v]  [Clear Filters]       |
|-------------------------------------------------------------------------|
| [IssueCard #1] [Open] [Critical]  Assignee: Ananya   [View] [Edit]      |
| [IssueCard #2] [In Progress] [High] Assignee: Rohan  [View] [Edit]      |
+-------------------------------------------------------------------------+
```

### 5.3 Issue Detail (`/issues/:id`) & Create/Edit Form (`/issues/new`, `/issues/:id/edit`)
```text
Detail:                                 Editor Form:
+----------------------------------+    +---------------------------------+
| <- Back   [Edit]   [Delete]      |    | Title *                         |
| #101 Fix focus trap [Critical]   |    | Description *                   |
| Status: [Open v]                 |    | Category *  Status * Priority * |
| Description & Repro Steps        |    | Reproduction Steps (if critical)|
| Comments (2) + [Add Comment]     |    | Severity Justification (if crit)|
+----------------------------------+    | [Save] [Reset Changes] [Cancel] |
                                        +---------------------------------+
```

---

## 6. Acceptance Criteria (AC-01 through AC-10)

1. **AC-01 (Nested Shell & Lazy Routing):** All 6 routes + `/**` render inside `ShellLayout` using lazy `loadComponent` and `withComponentInputBinding()`, with active nav highlights and a live open-issue count badge.
2. **AC-02 (Strict Models & DTO Separation):** `IssueDto`/`CreateIssueDto`/`UpdateIssueDto` are cleanly mapped to `readonly` domain models in `IssueApiService` with `"strict": true`, `"strictTemplates": true`, and zero `any`.
3. **AC-03 (Signal Store & Derived Metrics):** `IssueStore` exposes `.asReadonly()` signals; `DashboardPage` KPIs and status counts update reactively via `computed()`.
4. **AC-04 (URL-Driven Search & `switchMap` Cancellation):** Typing in search or changing filters updates URL query params (`?q=&status=&priority=&view=`), triggering `debounceTime(300)` + `distinctUntilChanged()` + `switchMap()` + inner `catchError()`.
5. **AC-05 (Functional Interceptor Telemetry):** `trackitApiInterceptor` attaches `X-TrackIt-Client` and `X-Request-Id` headers and records `200`, `201`, `4xx/5xx`, and `CANCELLED` entries in `RequestTelemetry` visible on `/activity`.
6. **AC-06 (Typed Reactive Form & Cross-Field Validation):** `IssueEditorPage` validates whitespace-only titles and enforces `reproductionSteps` + `severityJustification` whenever `priority === 'critical'`, with `role="alert"` errors, **Reset Changes**, and **Cancel Edit**.
7. **AC-07 (Explicit 3-State UX & Error Recovery):** List, detail, and form flows display Loading, Empty, and Error+Retry states; toggling simulated errors on `/activity` triggers recoverable error banners.
8. **AC-08 (Full CRUD & Persistence):** Creating, editing, transitioning status, commenting, and deleting issues persist in `localStorage` via the mock HTTP layer.
9. **AC-09 (Keyboard Accessibility & Responsive Layout):** Zero horizontal overflow from `360px` to `1440px`, semantic landmarks, `<label for>`, `aria-invalid`, `aria-describedby`, and visible `:focus-visible` outlines.
10. **AC-10 (Automated Test Suite):** At least 6 `TestBed` / `HttpTestingController` tests pass covering API mapping, interceptor telemetry, store derivations, form validation, list states, and detail transitions.
