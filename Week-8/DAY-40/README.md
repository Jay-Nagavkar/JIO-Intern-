# BookVault — Technical Reading & Study Queue Tracker

**Week 8 React Capstone (Month 2 Milestone — `v2.0`)**

[Watch Full Walkthrough Demo (MP4)](docs/demo.mp4)

<video src="docs/demo.mp4" controls width="100%"></video>

## Project Overview & Problem Statement

### Problem Statement
Developers researching software engineering, system design, and programming languages often lose track of recommended technical books across scattered browser tabs, unorganized bookmarks, and static reading lists. Without a structured workflow to filter live catalog metadata, track reading stages, and record technical takeaways, valuable reference material is frequently forgotten before it can be applied.

### Solution
**BookVault** is a multi-page React 19 and TypeScript web application powered by the Open Library REST API. It enables developers to search technical books by keyword and engineering subject, inspect detailed work metadata, organize a persistent personal reading shelf (*Want to Read*, *Currently Reading*, *Completed*), and log validated usefulness ratings and architectural takeaways.

### Core Routed Views
- **Catalog Discovery (`/`):** Live Open Library search paired with URL-synchronized engineering topic filters (`JavaScript`, `TypeScript`, `System Design`, `Software Engineering`, `Algorithms`) and explicit loading, empty, and retryable error states.
- **My Reading Shelf (`/shelf`):** Personal reading queue with derived summary statistics (total shelved, currently reading, completed, and average rating), status filtering, and instant client-side search across titles, authors, and notes.
- **Book & Study Detail (`/book/:workId`):** Parameterized detail screen displaying cover artwork, publication metadata, description, subject tags, and a validated **Study Progress & Takeaway Form**.
- **Fallback View (`*`):** Graceful 404 recovery page for invalid URLs or broken book IDs.

---

## Tech Stack

- **Core Framework:** React 19, TypeScript (`strict: true`, zero `any`)
- **Routing:** React Router v7 (`react-router-dom`)
- **Build Tooling:** Vite 6
- **Styling:** Pure native CSS (`src/index.css`) using CSS custom properties, CSS Grid, Flexbox, and mobile-first responsive breakpoints
- **Testing:** Vitest, `jsdom`, React Testing Library (`@testing-library/react`, `@testing-library/user-event`, `@testing-library/jest-dom`)

---

## Setup & Local Commands

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start the local development server:**
   ```bash
   npm run dev
   ```

3. **Run strict TypeScript type-checking:**
   ```bash
   npm run typecheck
   ```

4. **Execute automated unit and integration tests:**
   ```bash
   npm test
   ```

5. **Build and preview the production bundle locally:**
   ```bash
   npm run build
   npm run preview
   ```

---

## Architecture & Key Types

### Folder Structure
```text
DAY-40/
├── docs/
│   └── demo.mp4
├── public/
│   └── _redirects
├── src/
│   ├── components/
│   │   ├── BookCard.tsx
│   │   ├── ErrorBoundary.tsx
│   │   ├── Layout.tsx
│   │   ├── StudyLogForm.tsx
│   │   └── StudyLogForm.test.tsx
│   ├── context/
│   │   ├── ShelfContext.tsx
│   │   ├── shelfReducer.ts
│   │   └── shelfReducer.test.ts
│   ├── hooks/
│   │   ├── useBookDetail.ts
│   │   └── useBookSearch.ts
│   ├── pages/
│   │   ├── BookDetailPage.tsx
│   │   ├── CatalogPage.tsx
│   │   ├── NotFoundPage.tsx
│   │   └── ShelfPage.tsx
│   ├── test/
│   │   └── setup.ts
│   ├── types/
│   │   └── bookvault.ts
│   ├── utils/
│   │   └── openLibrary.ts
│   ├── App.test.tsx
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── index.html
├── package.json
├── tsconfig.json
├── vercel.json
└── vite.config.ts
```

### Data Flow & State Architecture
- **Routing Shell (`App.tsx` & `Layout.tsx`):** Wraps all routes in `ShelfProvider` and `BrowserRouter`, rendering persistent header navigation with a live shelf counter badge, a keyboard skip-to-content link, an `aria-live="polite"` status region, and a route-level `ErrorBoundary`.
- **Normalized Global State (`ShelfContext.tsx` & `shelfReducer.ts`):** Stores saved books in a normalized `entities` dictionary indexed by `workId` alongside an `orderedIds` array, persisting mutations automatically to `localStorage`.
- **Custom Data-Fetching Hooks (`useBookSearch.ts` & `useBookDetail.ts`):** Encapsulate Open Library REST requests, `AbortController` cleanup, and response normalization outside UI components.

### Key Domain Types (`src/types/bookvault.ts`)
- `ReadingStatus`: Discriminated string literal union (`'want-to-read' | 'reading' | 'completed'`) governing shelf badges and form validation rules.
- `BookSummary` & `BookDetail`: Immutable (`readonly`) domain models representing normalized Open Library search hits and full work records.
- `ShelvedBook`: Extends `BookSummary` with mutable user study metadata (`status`, `rating`, `takeaway`, `updatedAt`).
- `ShelfState` & `ShelfAction`: Normalized state shape (`entities`, `orderedIds`, `announcement`) paired with a discriminated union of actions (`SAVE_BOOK`, `UPDATE_STUDY_LOG`, `REMOVE_BOOK`, `CLEAR_ANNOUNCEMENT`) enforced via exhaustive `never` checking.

---

## Technical Decisions & Trade-Offs

- **Split State and Dispatch Contexts:** Separating `ShelfStateContext` and `ShelfDispatchContext` ensures components that only dispatch actions (such as catalog cards) do not re-render unnecessarily when shelf state updates.
- **Runtime Type Narrowing over Type Assertions:** External Open Library JSON payloads and `localStorage` strings are parsed from `unknown` through explicit runtime type guards (`openLibrary.ts` and `parseStoredShelfState`) rather than `as` assertions, preventing malformed storage entries or missing API fields from crashing the UI.
- **In-Flight Request Cancellation with `AbortController`:** Both `useBookSearch` and `useBookDetail` abort pending `fetch()` calls whenever query parameters or route IDs change, eliminating race conditions where slower responses overwrite newer searches.
- **`localStorage` Persistence vs. Backend Database:** Persisting shelf records in `localStorage` provides instant, zero-latency offline support without authentication overhead, trading cross-device cloud sync for self-contained static deployment.

---

## What I Learned & Week 8 Key Takeaways

- **React Router URL-Driven Filtering:** Managing search queries and topic filters via `useSearchParams()` keeps UI state shareable via URL, preserves filter state across page reloads, and avoids duplicating route state inside React component state.
- **Vitest + React Testing Library User-Centric Testing:** Testing observable behaviors (`getByRole`, `getByLabelText`, `userEvent`) across pure reducer transitions, controlled form validation errors, and multi-route navigation catches real regressions without coupling tests to internal implementation details.
- **`ErrorBoundary` & `aria-live` Accessibility Hardening:** Combining a route-level React `ErrorBoundary` fallback with skip-navigation links, programmatic focus transfer on route changes, and polite `aria-live` announcements ensures both runtime resilience and full keyboard/screen-reader usability.