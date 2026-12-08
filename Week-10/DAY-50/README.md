# SprintBoard — Signal-Driven Deliverable Manager (Week 10 Milestone)

**Week 10 Milestone (Days 46–50)** — A standalone Angular application combining fine-grained Signals (`signal()`, `computed()`, `effect()`), root-provided Dependency Injection (`SprintStore` via `inject()`), hybrid component communication flows, and a unified Create/Edit typed reactive form (`FormGroup` / `FormControl`) with synchronous field and cross-field validation.

![SprintBoard Week 10 Preview](docs/week10-preview.png)

## Features

- **Unified Create & Edit Reactive Form (`TaskComposer`):** Uses `ReactiveFormsModule` with `nonNullable: true` typed `FormControl` fields, hydrating automatically via `effect()` when editing an existing deliverable and supporting **Save Changes**, **Reset Changes**, and **Cancel Edit**.
- **Synchronous Field & Group Validators (`sprint.validators.ts`):** Validates required titles, rejects whitespace-only strings (`trimmedMinLengthValidator`), enforces 1–16 hour bounds, and applies a group-level `highPriorityPolicyValidator` requiring 2+ hours and 15+ characters of acceptance notes for High-priority tasks.
- **Root-Provided `SprintStore` Service (`inject()`):** Encapsulates private writable signals (`_tasks`, `_selectedTaskId`, `_editingTaskId`, filter signals), exposes `.asReadonly()` views and memoized `computed()` slices (`backlogTasks`, `inProgressTasks`, `doneTasks`, `metrics`), and persists changes to `localStorage` via `effect()`.
- **Hybrid Component Communication:** Keeps leaf cards (`TaskCard`, `MetricCard`, `SprintColumn`) pure via `input()` and `output()` while connecting sibling panels (`Navbar`, `TaskInspector`) directly to `SprintStore` via `inject()`.

## Setup & Local Commands

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the development server:
   ```bash
   npm start
   ```
3. Build the production bundle:
   ```bash
   npm run build
   ```

## Architecture & Directory Layout

```text
DAY-50/
├── docs/
│   └── week10-preview.png
└── src/
    ├── styles.css
    └── app/
        ├── app.ts
        ├── app.html
        ├── app.css
        ├── models/
        │   └── sprint.model.ts
        ├── services/
        │   └── sprint-store.ts
        ├── validators/
        │   └── sprint.validators.ts
        └── components/
            ├── app-footer/
            ├── metric-card/
            ├── navbar/
            ├── sprint-column/
            ├── task-card/
            ├── task-composer/
            └── task-inspector/
```

## What I Learned in Week 10

- **Signals vs. Effects Discipline:** Using `signal()` for core state, `computed()` for derived filtered lists and progress percentages, and reserving `effect()` strictly for `localStorage` synchronization and form hydration.
- **Service Separation & DI:** Isolating CRUD state transitions inside a singleton `@Injectable({ providedIn: 'root' })` store consumed via `inject()` keeps UI components focused on presentation and user interaction.
- **Typed Reactive Forms & Validation:** Building strongly typed `FormGroup<T>` forms with custom `ValidatorFn` rules, accessible `role="alert"` error messaging, and clean Edit/Reset/Cancel state transitions.