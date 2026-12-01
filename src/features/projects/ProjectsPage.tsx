import { useEffect, useRef } from "react";
import { projectGroups, projects } from "./projects.data";
import ProjectCard from "./ProjectCard";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./projects.css";

gsap.registerPlugin(ScrollTrigger);

export default function ProjectsPage() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    document.title = "Projects";

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      projectGroups.forEach((group) => {
        const groupEl = document.querySelector(`.project-group-${group.key}`);
        if (!groupEl) return;

        const cards = groupEl.querySelectorAll(".project-card");
        gsap.from(cards, {
          scrollTrigger: {
            trigger: groupEl,
            start: "top 82%",
            toggleActions: "play none none reverse",
          },
          y: 20,
          opacity: 0,
          duration: 0.5,
          stagger: 0.06,
          ease: "power2.out",
          clearProps: "transform,opacity",
        });
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={containerRef} className="projects-page-container">
      <section className="projects-hero-header">
        <div className="section-eyebrow" aria-hidden="true">[Archive]</div>
        <h1 className="projects-page-title">My Projects</h1>
        <p className="projects-hero-subtitle" aria-hidden="true">
          Selected works spanning web applications, developer utilities, and academic systems.
        </p>
      </section>

      <div className="projects-content-wrapper">
        {projectGroups.map((group, groupIdx) => {
          const items = projects.filter((project) => project.category === group.key);
          if (!items.length) return null;

          return (
            <section
              key={group.key}
              className={`project-group-section project-group-${group.key}`}
            >
              <div className="project-group-header">
                <span className="project-group-index" aria-hidden="true">[0{groupIdx + 1}]</span>
                <h2 className="section-title">{group.title}</h2>
                <div className="project-group-line" aria-hidden="true" />
              </div>

              <div className="projects-grid">
                {items.map((project, i) => (
                  <ProjectCard key={`${group.key}-${i}`} project={project} />
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
