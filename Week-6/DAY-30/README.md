# Week 6 Milestone: Sprint Deliverable Manager (React + TypeScript)

Filterable product and sprint deliverable UI supporting add, inline edit, delete, completion toggling, and multi-criteria filtering built with React 19 and strict TypeScript.

## Setup & Running Locally
1. Navigate to `Week-6/DAY-30/`.
2. Install dependencies with `npm install`.
3. Run `npx tsc --noEmit` to verify zero TypeScript errors.
4. Launch the development server with `npm run dev` or build for production with `npm run build`.

## What I Learned (Week 6)
- **Component Decomposition:** Splitting UI into focused presentational components (`Header`, `DeliverableForm`, `FilterBar`, `DeliverableCard`) with explicit TypeScript prop interfaces.
- **Thinking in React & State Ownership:** Lifting shared state (`items`, `editingId`, `selectedCategory`, `selectedStatus`, `searchQuery`) into `App.tsx` as the single source of truth while deriving filtered lists and hour totals during render.
- **Controlled Inputs & Keyed Resets:** Managing validated controlled inputs and resetting form state cleanly via `key={editingItem?.id ?? "create"}` when switching between add and edit modes.

## Application Preview
![Sprint Deliverable Manager Screenshot](./docs/week6-preview.png)

## Week 6 Completion Checkpoint
- [x] Typed props and domain models (`src/types.ts`)
- [x] Stable, unique `key` attributes on rendered lists
- [x] Controlled form inputs with validation and edit mode
- [x] Clear, minimal state ownership with derived render values