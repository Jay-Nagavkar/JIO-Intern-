# RepoScout — Routed Angular GitHub Repository Explorer (Week 11 Milestone)

**Week 11 Milestone (Days 51–55)** — A multi-route Angular application combining nested router layouts (`ShellLayout`), parameterized `:id` routes with `withComponentInputBinding()`, a `**` wildcard 404 route, Fetch-backed `HttpClient` DTO mapping, RxJS `debounceTime` + `switchMap` request cancellation, a functional `HttpInterceptorFn`, and `TestBed` / `HttpTestingController` unit and component tests.

![RepoScout Week 11 Preview](docs/week11-preview.png)

## Features

- **Nested Layout & Parameterized Routing:** Shares persistent header navigation (`RouterLink`, `RouterLinkActive`) and watchlist counters across `/` (`CatalogPage`), `/projects/:id` (`ProjectDetailPage`), and `/watchlist` (`WatchlistPage`), plus a top-level `**` wildcard `NotFoundPage`.
- **Route-Driven RxJS `switchMap` Pipeline:** Synchronizes search input and sort pills with URL query parameters (`?q=...&sort=...`), debounces live typing by 350ms, deduplicates queries via `distinctUntilChanged()`, cancels superseded in-flight HTTP calls with `switchMap()`, and cleans up streams via `takeUntilDestroyed()`.
- **Functional HTTP Interceptor (`githubApiInterceptor`):** Clones outgoing `api.github.com` requests with `Accept: application/vnd.github+json` and `X-GitHub-Api-Version: 2022-11-28` headers while recording request status (`200`, `4xx`, or `CANCELLED`) and latency in `RequestTelemetry`.
- **Automated `TestBed` & `HttpTestingController` Suite:** Verifies DTO-to-domain mapping, HTTP error recovery, interceptor header injection, signal watchlist updates, and component DOM rendering.

## Setup & Local Commands

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the development server:
   ```bash
   npm start
   ```
3. Run the unit and component test suite:
   ```bash
   npm test -- --watch=false
   ```
4. Build the production bundle:
   ```bash
   npm run build
   ```

## Architecture & Directory Layout

```text
DAY-55/
├── docs/
│   └── week11-preview.png
└── src/
    ├── styles.css
    └── app/
        ├── app.ts
        ├── app.html
        ├── app.config.ts
        ├── app.routes.ts
        ├── interceptors/
        │   ├── github-api.interceptor.ts
        │   └── github-api.interceptor.spec.ts
        ├── layouts/
        │   └── shell-layout/
        ├── models/
        │   └── repo.model.ts
        ├── pages/
        │   ├── catalog-page/
        │   ├── not-found-page/
        │   ├── project-detail-page/
        │   └── watchlist-page/
        └── services/
            ├── repo-directory.ts
            ├── repo-directory.spec.ts
            └── request-telemetry.ts
```

## What I Learned in Week 11

- **Angular Router & Signal Route Inputs:** Composing nested layout routes and binding dynamic `:id` segments directly to `input.required<string>()` via `withComponentInputBinding()`.
- **Typed `HttpClient` & Functional Interceptors:** Separating external API DTOs from internal models and cross-cutting request headers/telemetry in `HttpInterceptorFn`.
- **RxJS Stream Safety & `TestBed` Testing:** Using inner `catchError` inside `switchMap` so transient API errors never kill outer search streams, and verifying HTTP/signal behavior deterministically with `HttpTestingController`.