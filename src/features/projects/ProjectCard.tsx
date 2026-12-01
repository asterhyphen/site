import type { ProjectItem } from "./projects.data";

export default function ProjectCard({ project }: { project: ProjectItem }) {
  const isExternal = /^https?:\/\//.test(project.href);

  return (
    <a
      href={project.href}
      target={isExternal ? "_blank" : undefined}
      rel={isExternal ? "noopener noreferrer" : undefined}
      className="project-card"
    >
      <div className="project-card-top">
        <div className="project-icon-wrapper">
          <img
            className="project-icon"
            src={project.icon}
            alt={`${project.label} icon`}
            loading="lazy"
          />
        </div>
        <span className="project-card-arrow" aria-hidden="true">↗</span>
      </div>

      <div className="project-card-body">
        <div className="project-title" title={project.label}>
          {project.label}
        </div>
        <div className="project-desc">{project.description}</div>
      </div>
    </a>
  );
}
