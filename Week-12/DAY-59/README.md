# TrackIt — Angular Issue Tracker Capstone (Week 12)

A modern, standalone, zoneless Angular Issue Tracker built with Signals, RxJS, typed Reactive Forms, `HttpClient` + functional interceptors, and pure native CSS.

## Tech Stack
- **Framework:** Angular 22 (Standalone components, Signals, `withComponentInputBinding()`, `provideHttpClient(withFetch())`)
- **Language:** TypeScript (`strict: true`, `strictTemplates: true`)
- **Styling:** Pure native CSS with custom properties, Flexbox, and CSS Grid
- **API Layer:** `HttpClient` + `trackitApiInterceptor` + deterministic mock HTTP backend with `localStorage` persistence

## Day 56 Progress
- Scaffolded standalone Angular workspace (`DAY-56`, `--skip-git`, `--ssr=false`)
- Enabled `strict` and `strictTemplates` compiler flags
- Defined strict DTOs and domain models in `src/app/models/issue.model.ts`
- Documented routes, component tree, service boundaries, wireframes, and `AC-01`–`AC-10` in [ARCHITECTURE.md](./ARCHITECTURE.md)

## Commands
```powershell
npm install
npm start
npm run build
```
