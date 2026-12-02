import type { ProjectItem } from "../types.ts";
import { ProjectCard } from "./ProjectCard.tsx";

interface ProjectListProps {
  readonly projects: readonly ProjectItem[];
  readonly emptyMessage: string;
}

export function ProjectList({ projects, emptyMessage }: ProjectListProps) {
  if (projects.length === 0) {
    return <p className="empty-state">{emptyMessage}</p>;
  }

  return (
    <div className="project-grid">
      {projects.map(project => (
        <ProjectCard key={project.id} project={project} />
      ))}
    </div>
  );
}