import type { CatalogItem } from "../types.ts";

export const RESOURCE_CATALOG: readonly CatalogItem[] = [
  {
    id: "res-edge-node",
    name: "Edge Preview Container",
    category: "Compute",
    monthlyCredits: 45,
    description: "Auto-scaled Node/Vite preview environment with HTTPS routing."
  },
  {
    id: "res-pg-cluster",
    name: "Managed PostgreSQL Instance",
    category: "Database",
    monthlyCredits: 60,
    description: "2 vCPU relational database with automated daily snapshots."
  },
  {
    id: "res-ci-runner",
    name: "Parallel Vitest CI Runner",
    category: "CI/CD",
    monthlyCredits: 30,
    description: "Dedicated build worker for TypeScript checks and integration tests."
  },
  {
    id: "res-apm-trace",
    name: "Real-Time Error & Web Vitals",
    category: "Monitoring",
    monthlyCredits: 25,
    description: "Client-side bundle telemetry and Core Web Vitals alerting."
  }
];