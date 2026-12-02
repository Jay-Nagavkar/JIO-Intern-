import type { ProjectItem } from "../types.ts";
import { StatusBadge } from "./StatusBadge.tsx";

interface ProjectCardProps {
  readonly project: ProjectItem;
}

export function ProjectCard({ project }: ProjectCardProps) {
  return (
    <article className={project.featured ? "project-card featured" : "project-card"}>
      <div>
        <div className="card-top">
          <StatusBadge status={project.status} />
          {project.featured && <span className="featured-tag">Featured</span>}
        </div>

        <h3 className="project-title">{project.title}</h3>
        <p className="project-desc">{project.description}</p>
      </div>

      <div>
        <ul className="tag-list">
          {project.stack.map(tech => (
            <li key={tech} className="tag-chip">
              {tech}
            </li>
          ))}
        </ul>

        <div className="card-footer">
          <span>{project.stack.length} technologies</span>
          {project.repoUrl !== undefined ? (
            <a
              className="repo-link"
              href={project.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              View Source
            </a>
          ) : (
            <span className="private-label">Local Workspace</span>
          )}
        </div>
      </div>
    </article>
  );
}