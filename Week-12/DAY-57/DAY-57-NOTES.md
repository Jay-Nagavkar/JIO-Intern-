# DAY 57 NOTES — App Shell, Design Tokens, Lazy Routes & Shared UI

## How to Run
Run all commands inside `Week-12/DAY-57/trackit/`:
```powershell
npm install
npm start          # Dev server at http://localhost:4200
npm run lint       # ESLint + Angular template accessibility checks
npm run format:check
npx ng build --configuration development
```

## What Was Built Today
- Scaffolded strict standalone Angular 22 app (`ng new trackit --standalone --routing --style=css --strict --skip-git --ssr=false`) inside `Week-12/DAY-57/trackit/`.
- Configured ESLint (`angular-eslint` with `templateAccessibility`) and Prettier (`format` / `format:check`).
- Built `src/styles.css` with CSS custom properties for light/dark themes (`prefers-color-scheme` + `[data-theme]` override), spacing/type scales, `:focus-visible`, `.visually-hidden`, and `prefers-reduced-motion`.
- Created types-only domain models in `src/app/models/` (`Issue`, `IssueStatus`, `IssuePriority`, `IssueType`, `User`, `Comment`, `IssueFilters`).
- Built `ThemeService` (`signal()` + `effect()` + `localStorage` with `try/catch`) and responsive `App` shell (`OnPush`, skip link, mobile menu at `<= 640px` with `aria-expanded` & `Escape` close, `<main id="main-content" tabindex="-1">`, focus-on-navigation).
- Configured 8 lazy `loadComponent` routes (`dashboard`, `issues`, `issues/new`, `issues/:id`, `issues/:id/edit`, `board`, temporary `ui-kit`, `**`) with `withComponentInputBinding()` and per-route `title`.
- Built 6 `OnPush` presentational components (`LoadingSkeleton`, `Spinner`, `EmptyState`, `ErrorState`, `StatusBadge`, `PriorityBadge`) using `input()` / `output()` only.

## Concepts Learned (Plain English)
- **CSS Custom Properties vs. Sass Variables:** CSS variables live in the browser at runtime, so toggling `data-theme="dark"` on `<html>` re-themes the entire app without rebuilding CSS.
- **Standalone + `loadComponent`:** Each route downloads its own JS chunk only when visited, keeping the initial bundle small.
- **Route Ordering & `withComponentInputBinding()`:** Static routes (`issues/new`) must precede parameterized routes (`issues/:id`), and `**` must be last. `withComponentInputBinding()` maps `:id` directly to `input<string>()`.
- **Smart vs. Presentational + `input()`/`output()`:** Shared UI components inject zero services and communicate solely through signal inputs and outputs.
- **Skip Link & Focus-on-Navigation:** Moving focus to `#main-content` (`tabindex="-1"`) after SPA route changes (`event.id > 1`) prevents keyboard/screen-reader users from being stranded on the clicked nav link.

## Key Files and Their Roles
- [src/styles.css](file:///d:/Web-Projects/Week-12/DAY-57/trackit/src/styles.css) — Design tokens, WCAG AA light/dark palettes, reset, accessibility utilities.
- [src/app/core/services/theme.service.ts](file:///d:/Web-Projects/Week-12/DAY-57/trackit/src/app/core/services/theme.service.ts) — Signal-based theme state synced to `<html>` and `localStorage`.
- [src/app/app.ts](file:///d:/Web-Projects/Week-12/DAY-57/trackit/src/app/app.ts) / [app.html](file:///d:/Web-Projects/Week-12/DAY-57/trackit/src/app/app.html) — Responsive shell, mobile menu, skip link, navigation focus management.
- [src/app/app.routes.ts](file:///d:/Web-Projects/Week-12/DAY-57/trackit/src/app/app.routes.ts) — Lazy route definitions and titles.
- [src/app/shared/components/](file:///d:/Web-Projects/Week-12/DAY-57/trackit/src/app/shared/components/index.ts) — Reusable loading, empty, error, and badge components.

## Decisions and Trade-offs
1. **CSS custom properties over a UI/CSS framework:** Zero bundle bloat, full control over WCAG AA contrast and dark mode.
2. **Signals over RxJS for `ThemeService`:** Theme is synchronous state; `signal()` + `effect()` avoids manual subscriptions.
3. **`input()`/`output()` over `@Input`/`@Output`:** Integrates natively with `computed()` and `OnPush` with compile-time required checks.
4. **Icon + text on badges (not color alone):** Meets WCAG 1.4.1 Use of Color for color-blind users.

## 5 Likely Manager Questions & Strong Answers
1. **Q: Why did you choose `loadComponent` on every route?**  
   *A:* It code-splits each page into a lazy chunk so the initial load only downloads the app shell, improving startup performance.
2. **Q: How does your dark mode respect both OS settings and user choice?**  
   *A:* `ThemeService` checks `localStorage` first (in `try/catch`), falls back to `prefers-color-scheme`, and applies `[data-theme]` on `<html>` so CSS custom properties switch instantly.
3. **Q: Why does `<main id="main-content">` have `tabindex="-1"`?**  
   *A:* `<main>` isn't normally focusable. `tabindex="-1"` lets our skip link and SPA route-change handler move keyboard/screen-reader focus to `<main>` without putting it in the `Tab` order.
4. **Q: Why do `StatusBadge` and `PriorityBadge` include icons like `○` and `‼`?**  
   *A:* Accessibility (WCAG 1.4.1): status and priority must never be communicated by color alone.
5. **Q: What's the benefit of `withComponentInputBinding()`?**  
   *A:* It binds route parameters like `:id` directly to `input()` signals on page components, eliminating `ActivatedRoute.paramMap` subscription boilerplate.

## Known Gaps / Environment Notes
- **Local Windows Application Control (WDAC) block:** On this machine, Windows Application Control blocks loading `node_modules/@rolldown/binding-win32-x64-msvc/rolldown-binding.win32-x64-msvc.node` (`ERR_DLOPEN_FAILED`), which affects production chunk optimization (`ng build`) and Vitest (`ng test`). Development build (`ng build --configuration development`), `ng serve`, `ng lint`, and `prettier` all run cleanly, and Linux CI (`ubuntu-latest`) will run production `ng build` and `ng test` without this Windows policy block.
- **Temporary `/ui-kit` route:** Must be removed on Day 59 before final release.
