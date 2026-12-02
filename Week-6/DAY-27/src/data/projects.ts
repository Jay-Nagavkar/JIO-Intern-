import type { ProjectItem } from "../types.ts";

export const PROJECTS: readonly ProjectItem[] = [
  {
    id: "repopulse-ts",
    title: "RepoPulse Explorer (TypeScript)",
    description: "Modular GitHub REST API search and bookmark dashboard with runtime type guards.",
    status: "live",
    featured: true,
    stack: ["TypeScript", "Vite", "Fetch API", "localStorage"],
    repoUrl: "https://git.vinitzanje.in/jiointerns/JAY"
  },
  {
    id: "sprint-asset-repo",
    title: "Sprint Asset Repository",
    description: "Generic Repository<T> store with keyof sorting comparators and strict ES modules.",
    status: "live",
    featured: false,
    stack: ["TypeScript", "Generics", "Classes"],
    repoUrl: "https://git.vinitzanje.in/jiointerns/JAY"
  },
  {
    id: "react-component-hub",
    title: "React Component Architecture",
    description: "Composable React UI showcasing typed props, conditional rendering, and keyed lists.",
    status: "in-progress",
    featured: true,
    stack: ["React 19", "TypeScript", "JSX"]
  },
  {
    id: "legacy-html-v1",
    title: "Static Semantic Profile v1",
    description: "Initial Week 1 semantic HTML5 and native validation milestone.",
    status: "archived",
    featured: false,
    stack: ["HTML5", "Accessibility"]
  }
];