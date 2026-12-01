# Week 4: Browser JavaScript, APIs & Git Workflow (RepoPulse Dashboard)

Final Week 4 milestone build: A modular GitHub Repository Search & Bookmark Dashboard combining DOM rendering, event delegation, asynchronous REST API calls, and `localStorage` persistence.

## Setup & Running Locally
1. Clone or open the repository and navigate to `Week-4/DAY-20/`.
2. Serve the folder over HTTP (required for native ES module imports):
   - Launch with the **VS Code Live Server** extension, or
   - Run `npx serve .` in your terminal.

## Architecture & Modules
- `js/api.js`: Asynchronous `fetch()` wrapper with `async/await`, URI encoding, and explicit HTTP error handling.
- `js/storage.js`: Encapsulates `localStorage` serialization (`JSON.stringify` / `JSON.parse`) with `try/catch` guards.
- `js/ui.js`: Pure DOM builder using `createElement` and `textContent` to prevent XSS and display loading/error banners.
- `js/app.js`: Coordinates form validation, `preventDefault()`, real-time input filtering, tab switching, and delegated card actions.

## Week 4 Completion Checkpoint
- [x] Dynamic DOM updates using safe node creation APIs
- [x] Form submission validation and delegated event handling
- [x] Asynchronous API integration with loading, success, and error states
- [x] Persistent bookmarks stored in `localStorage`
- [x] Feature branch pushed, Pull Request merged into `main`, and release tagged `v1.0`