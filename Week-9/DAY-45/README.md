# SprintBoard — Modern Angular Standalone Deliverable Tracker

**Week 9 Milestone (Days 41–45)** — A component-driven Angular application built with standalone architecture, built-in template control flow (`@if`, `@else`, `@for` with `track`, `@empty`), typed signal `input()` / `output()` component boundaries, and pure native CSS.

![SprintBoard Week 9 Preview](docs/week9-preview.png)

## Features

- **Standalone Component Tree:** Decomposed into focused standalone components (`Navbar`, `MetricCard`, `TaskComposer`, `SprintColumn`, `TaskCard`, and `AppFooter`) with encapsulated styles and explicit `imports` arrays.
- **Typed Parent-Child Boundaries:** Uses `input.required<T>()`, optional `input<T>()`, and `output<T>()` to pass immutable domain models down the tree and emit structured user actions upward.
- **Built-In Template Control Flow:** Renders metric cards, deliverable lanes, priority filter pills, and conditional empty/filtered banners with `@if`, `@else if`, `@else`, `@for` with `track`, and `@empty`.
- **Interactive Lane Workflow & Multi-Filter Search:** Supports creating tasks with hour estimates, pinning priority items, advancing tasks across *Backlog*, *In Progress*, and *Completed* lanes, and filtering by keyword, priority, or pinned status.

## Setup & Local Commands

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the Angular development server:
   ```bash
   npm start
   ```
3. Build the production bundle:
   ```bash
   npm run build
   ```

## Component Architecture

```text
DAY-45/
├── docs/
│   └── week9-preview.png
└── src/
    ├── styles.css
    └── app/
        ├── app.ts
        ├── app.html
        ├── app.css
        ├── models/
        │   └── sprint.model.ts
        └── components/
            ├── app-footer/
            ├── metric-card/
            ├── navbar/
            ├── sprint-column/
            ├── task-card/
            └── task-composer/
```

## What I Learned in Week 9

- **Modern Angular Standalone Setup:** Scaffolding applications without `NgModule` boilerplate using `bootstrapApplication` and component-level `imports`.
- **Template Binding & Event Syntax:** Combining text interpolation, property/attribute/class/style bindings, and DOM event listeners with scoped component CSS encapsulation.
- **Built-In Control Flow & Signal Inputs/Outputs:** Replacing legacy structural directives and `@Input()`/`@Output()` decorators with `@if`/`@for` (`track`) and type-safe `input()`/`output()` primitives.