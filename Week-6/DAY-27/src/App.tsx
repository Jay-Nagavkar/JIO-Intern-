import { SectionCard } from "./components/SectionCard.tsx";
import { ProjectList } from "./components/ProjectList.tsx";
import { PROJECTS } from "./data/projects.ts";

export function App() {
  const activeProjects = PROJECTS.filter(project => project.status !== "archived");
  const archivedProjects = PROJECTS.filter(project => project.status === "archived");

  return (
    <main className="app-container">
      <header className="page-header">
        <div>
          <h1>Engineering Project Showcase</h1>
          <p className="subtitle">Week 6 Day 27: Typed Props, Composition, Conditional UI &amp; Keyed Lists</p>
        </div>
        <span className="summary-pill">{PROJECTS.length} Total Builds</span>
      </header>

      <SectionCard
        title="Active & Featured Deliverables"
        subtitle={`${activeProjects.length} active repositories`}
      >
        <ProjectList
          projects={activeProjects}
          emptyMessage="No active projects are currently scheduled."
        />
      </SectionCard>

      <SectionCard
        title="Archived Foundations"
        subtitle={`${archivedProjects.length} completed baseline`}
      >
        <ProjectList
          projects={archivedProjects}
          emptyMessage="No archived projects found."
        />
      </SectionCard>
    </main>
  );
}

export default App;