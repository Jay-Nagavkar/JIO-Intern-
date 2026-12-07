import type { RfcDocument } from "../types.ts";

export const RFC_DOCUMENTS: readonly RfcDocument[] = [
  {
    slug: "rfc-001",
    code: "RFC-001",
    title: "Strict TypeScript Boundaries & Zero Implicit Any",
    author: "Jay Nagavkar",
    status: "accepted",
    updatedAt: "2026-11-24",
    summary: "Mandate strict compiler flags and discriminated unions across all front-end modules.",
    context: "Runtime undefined property access caused regressions when parsing external REST API payloads.",
    decision: "Enable strict: true and noImplicitAny: true in tsconfig.json and validate localStorage payloads with runtime type guards."
  },
  {
    slug: "rfc-002",
    code: "RFC-002",
    title: "Split Context Providers for Reducer State & Dispatch",
    author: "Vedant Mahamunkar",
    status: "accepted",
    updatedAt: "2026-12-03",
    summary: "Separate state and dispatch contexts to eliminate prop drilling and unnecessary child re-renders.",
    context: "Passing cart and watchlist handlers through four intermediate layers coupled unrelated layout components.",
    decision: "Expose dedicated useStateContext and useDispatchContext hooks behind a single typed provider boundary."
  },
  {
    slug: "rfc-003",
    code: "RFC-003",
    title: "AbortController Cancellation for Effect-Driven Fetches",
    author: "Ketaki Mahadik",
    status: "review",
    updatedAt: "2026-12-05",
    summary: "Cancel stale in-flight HTTP requests whenever route params or search queries change rapidly.",
    context: "Slow network responses from earlier filter tabs occasionally overwrote newer search results.",
    decision: "Instantiate an AbortController inside every data-fetching useEffect and invoke controller.abort() in the cleanup callback."
  },
  {
    slug: "rfc-004",
    code: "RFC-004",
    title: "URL-Driven Search & Filter Synchronization",
    author: "Jay Nagavkar",
    status: "draft",
    updatedAt: "2026-12-07",
    summary: "Persist directory status filters and search queries in URL search parameters for shareable deep links.",
    context: "Storing filter state solely in local useState prevented teammates from bookmarking or sharing filtered views.",
    decision: "Synchronize directory filters via React Router useSearchParams() so browser Back/Forward navigation restores filter state."
  }
];