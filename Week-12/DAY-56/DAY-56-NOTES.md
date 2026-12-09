# DAY 56 NOTES — Architecture & Planning (TrackIt)

## What Was Built Today
- **No app code** (pure planning & design day).
- Created [01-requirements-routes-models.md](file:///d:/Web-Projects/Week-12/DAY-56/01-requirements-routes-models.md): 11 testable acceptance criteria, full lazy-loaded route map, and strict TypeScript domain models.
- Created [02-architecture-and-services.md](file:///d:/Web-Projects/Week-12/DAY-56/02-architecture-and-services.md): Smart vs. presentational component tree, service/interceptor boundaries, and Signals vs. RxJS strategy.
- Created [03-wireframes-dataflow-risks.md](file:///d:/Web-Projects/Week-12/DAY-56/03-wireframes-dataflow-risks.md): Desktop + 375px mobile ASCII wireframes, URL-filter & optimistic-rollback data-flow diagrams, and technical risks with mitigations.

## Concepts Learned (Plain English)
- **`loadComponent` Lazy Loading:** Splits each route into its own JavaScript bundle so the browser only downloads a page when the user visits it.
- **Smart vs. Presentational Components:** Smart containers talk to services and hold state; presentational components only receive `input()` and emit `output()`, making them reusable and easy to test with `OnPush`.
- **Signals vs. RxJS:** Signals manage synchronous UI state and derived values (`computed()`); RxJS handles asynchronous event streams where timing and cancellation matter (`debounceTime` + `switchMap`).
- **Functional HTTP Interceptors:** Layered middleware functions around `HttpClient` (`authHeader` → `logging` → `error` → `mockApi`) that keep cross-cutting concerns out of components.
- **Optimistic UI with Rollback:** Update the UI signal immediately for snappy UX, then revert to the saved snapshot and show an `aria-live` toast if the HTTP request fails.

## Key Files and Their Roles
- `Week-12/DAY-56/01-requirements-routes-models.md` — Contract for features, routes, and TypeScript interfaces.
- `Week-12/DAY-56/02-architecture-and-services.md` — Blueprint for `core/`, `models/`, `features/`, and `shared/`.
- `Week-12/DAY-56/03-wireframes-dataflow-risks.md` — Visual layout targets (desktop + 375px) and risk mitigation plan.

## Decisions and Trade-offs
1. **URL query-param filters over component-only state:** Slightly more router wiring, but gives shareable URLs, refresh persistence, and working browser Back/Forward buttons.
2. **String union types over TypeScript `enum`:** Zero runtime JS overhead and clean serialization in JSON/URLs.
3. **In-memory mock API behind `HttpClient` (`mockApiInterceptor`):** Works 100% statically on GitHub Pages with zero backend hosting, while still exercising real `HttpClient`, interceptors, latency, and error paths.
4. **No CSS/UI or chart library:** Keeps bundle small, forces strong CSS Grid/Flexbox/custom-property fundamentals, and avoids fighting third-party styles for dark mode and accessibility.

## 5 Likely Manager Questions & Strong Answers
1. **Q: Why use both Signals and RxJS instead of picking just one?**  
   *A:* Signals are ideal for synchronous state and derived metrics (`computed()`), giving fine-grained `OnPush` updates with zero subscription cleanup. RxJS is still unmatched for async time-based streams like debounced search where `switchMap` cancels stale in-flight HTTP requests.
2. **Q: How does your app work on GitHub Pages if there's no backend server?**  
   *A:* All services call real `HttpClient` endpoints, and a functional `mockApiInterceptor` intercepts `/api/*` requests in-memory with simulated latency and controllable random failures. Plus, CI copies `index.html` to `404.html` so deep-linked routes work on static hosting.
3. **Q: Why separate `IssueApiService` from `IssueStoreService`?**  
   *A:* `IssueApiService` only knows HTTP endpoints (easy to unit-test with `HttpTestingController`). `IssueStoreService` owns signal state, `computed()` dashboard counts, and optimistic rollback logic.
4. **Q: How do you guarantee the Kanban board and delete dialog are accessible?**  
   *A:* Every Kanban card has a keyboard-operable Move control (not drag-and-drop only), and `ConfirmDialogComponent` traps focus, closes on `Escape`, and returns focus to the trigger element on cancel.
5. **Q: What happens if an optimistic status update fails?**  
   *A:* Before mutating the signal, we capture the previous status. On HTTP error, the store restores the previous status and `NotificationService` pushes an `aria-live="assertive"` toast explaining the revert.

## Known Gaps / What to Improve Next
- **Persistence across hard reloads:** In-memory mock data resets on full browser refresh (could optionally mirror to `localStorage` in future work).
- **Drag-and-drop:** Deferred as a "Nice-to-have" after keyboard move controls are solid.
