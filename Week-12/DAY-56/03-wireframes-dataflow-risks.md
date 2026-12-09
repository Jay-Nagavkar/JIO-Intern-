# TrackIt — ASCII Wireframes, Data Flow & Technical Risks

> **Day 56 · Step 3** | Folder: `Week-12/DAY-56/`

---

## 1. ASCII Wireframes

### 1.1 App Shell & Dashboard (Desktop ≥ 1024px)
```text
+------------------------------------------------------------------------+
| [Skip to main content]                                                 |
| TrackIt   [Dashboard]  [Issues]  [Board]       [+ New Issue]  [Theme]  |
+------------------------------------------------------------------------+
| Dashboard                                                              |
|                                                                        |
| +---------------+ +---------------+ +---------------+ +--------------+ |
| | Total Issues  | | Open          | | In Progress   | | Overdue      | |
| |      32       | |      10       | |       8       | |      4       | |
| +---------------+ +---------------+ +---------------+ +--------------+ |
|                                                                        |
| +---------------------------------+ +--------------------------------+ |
| | Issues by Status (CSS/SVG Bars) | | Issues by Priority             | |
| | Open        [========    ] 10   | | Critical  [===         ]  4    | |
| | In Progress [======      ]  8   | | High      [=======     ]  9    | |
| | In Review   [====        ]  6   | | Medium    [=========   ] 12    | |
| | Done        [======      ]  8   | | Low       [=====       ]  7    | |
| +---------------------------------+ +--------------------------------+ |
|                                                                        |
| +--------------------------------------------------------------------+ |
| | Recent Activity                                                    | |
| | • #104 Fix keyboard trap in modal       [In Review]  2m ago        | |
| | • #103 Add dark theme CSS tokens        [Done]       1h ago        | |
| +--------------------------------------------------------------------+ |
+------------------------------------------------------------------------+
```

### 1.2 Issues List (Desktop vs. 375px Mobile)

**Desktop:**
```text
+------------------------------------------------------------------------+
| Issues                                                   [+ New Issue] |
| [Search issues...        ] [Status v] [Priority v] [Type v] [Sort v]   |
|------------------------------------------------------------------------|
| ID   Title                      Status       Priority  Assignee   Due  |
|------------------------------------------------------------------------|
| #104 Fix keyboard trap          [In Review]  (!) High  Ananya   Dec 12 |
| #103 Add dark theme tokens      [Done]       (-) Med   Rohan    Dec 10 |
|------------------------------------------------------------------------|
| Showing 1–10 of 32                        [< Prev]  Page 1/4  [Next >] |
+------------------------------------------------------------------------+
```

**Mobile (375px — Zero Horizontal Scroll, Table → Cards):**
```text
+-----------------------------------+
| TrackIt    [Menu]  [+]  [Theme]   |
+-----------------------------------+
| Issues                            |
| [Search issues...               ] |
| [Status v] [Priority v]           |
| [Type v]   [Sort v]               |
|-----------------------------------|
| +-------------------------------+ |
| | #104  Fix keyboard trap       | |
| | [In Review]   (!) High        | |
| | Assignee: Ananya · Due Dec 12 | |
| +-------------------------------+ |
| +-------------------------------+ |
| | #103  Add dark theme tokens   | |
| | [Done]        (-) Med         | |
| | Assignee: Rohan  · Due Dec 10 | |
| +-------------------------------+ |
|      [< Prev]  1 / 4  [Next >]    |
+-----------------------------------+
```

### 1.3 Issue Detail + Comments + Confirm Dialog
```text
+------------------------------------------------------------------------+
| <- Back to Issues                       [Edit]   [Delete]              |
| #104  Fix keyboard trap in confirm dialog                              |
| [In Review]  (!) High  · Type: Bug  · Assignee: Ananya · Due: Dec 12   |
| Move status:  [Mark Done ->]                                           |
|------------------------------------------------------------------------|
| Description:                                                           |
| Pressing Tab inside ConfirmDialog escapes to background links...       |
| Labels: [a11y] [ui]                                                    |
|------------------------------------------------------------------------|
| Comments (2)                                                           |
| • Rohan (10m ago): Reproduced on Firefox too.                          |
| +--------------------------------------------------------------------+ |
| | Add a comment...                                                   | |
| +--------------------------------------------------------------------+ |
|                                                        [Post Comment]  |
+------------------------------------------------------------------------+

Delete Confirm Dialog (Modal with focus trap + Escape):
  +---------------------------------------+
  | Delete Issue #104?                    |
  | This action cannot be undone.         |
  |              [Cancel]  [Delete Issue] |
  +---------------------------------------+
```

### 1.4 Kanban Board (`/board`)
```text
+------------------------------------------------------------------------+
| Board                                                    [+ New Issue] |
| +----------------+ +----------------+ +----------------+ +-----------+ |
| | Open (10)      | | In Progress(8) | | In Review (6)  | | Done (8)  | |
| | +------------+ | | +------------+ | | +------------+ | | +-------+ | |
| | | #105 ...   | | | | #102 ...   | | | | #104 ...   | | | | #103  | | |
| | | (!) High   | | | | (=) Med    | | | | (!) High   | | | |       | | |
| | | [Move ->]  | | | | [Move ->]  | | | | [Move ->]  | | | |[Reopen| | |
| | +------------+ | | +------------+ | | +------------+ | | +-------+ | |
| +----------------+ +----------------+ +----------------+ +-----------+ |
+------------------------------------------------------------------------+
```

---

## 2. Data-Flow Diagrams

### 2.1 URL-Driven Search, Filter & Pagination Flow
```text
User types in Search / changes Filter
        │
        ▼ (debounceTime(300) + distinctUntilChanged())
IssueListPageComponent updates URL Query Params
        │  router.navigate([], { queryParams, queryParamsHandling: 'merge' })
        ▼
ActivatedRoute.queryParams (Observable)
        │
        ▼ (switchMap — cancels stale in-flight request)
IssueApiService.getIssues(filters)
        │
        ▼
HttpClient -> authHeader -> logging -> error -> mockApiInterceptor
        │
        ▼
IssueListPageComponent updates signals:
  items(), total(), loading(), error() -> OnPush template re-renders
```

### 2.2 Optimistic Status Update with Rollback Flow
```text
User clicks "Move to In Review"
        │
        ▼
1. Save snapshot: previousStatus = issue.status
2. Update signal immediately: issue.status = 'in-review'  (instant UI!)
3. Call IssueApiService.patchStatus(id, 'in-review')
        │
        ├──► HTTP 200 OK ──► Toast: "Status updated"
        │
        └──► HTTP 500 Err ─► Rollback signal: issue.status = previousStatus
                             Toast (aria-live="assertive"): "Failed to update. Reverted."
```

---

## 3. Technical Risks & Mitigations

| Risk | Impact | Likelihood | Mitigation |
| :--- | :--- | :--- | :--- |
| **GitHub Pages 404 on deep link** (e.g. refreshing `/issues/104` or `/board`) | High | High | Build with `--base-href /<repo>/` and copy `index.html` to `404.html` in CI so GitHub Pages serves the Angular SPA for any path. |
| **Optimistic update race condition** (user clicks Move twice quickly) | Medium | Medium | Disable the status action button per-issue while its `PATCH` is in flight (`pendingIds` signal set), or queue/cancel cleanly. |
| **Mock API state lost or inconsistent across views** | Medium | Medium | Keep a single in-memory store inside `mockApiInterceptor` (seeded once via `APP_INITIALIZER` / module singleton) and keep `IssueStoreService` synced after mutations. |
| **Focus trap & `Escape` bugs in `ConfirmDialogComponent`** | High (A11y) | Medium | Use native `<dialog>` or explicit `keydown.escape` + focusable element cycling, and store `document.activeElement` before opening to restore focus on close. |
| **Horizontal overflow on `375px` mobile** | High | Medium | Mobile-first CSS Grid/Flexbox, `overflow-x: hidden` never used as a band-aid; replace wide `<table>` with stacked cards below `768px`. |
| **URL query-param infinite loop** (reading params triggers write, which triggers read) | Medium | Medium | Only call `router.navigate` on user UI events, never inside the `queryParams` subscription. |
