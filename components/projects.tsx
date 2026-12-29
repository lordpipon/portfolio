import type { CSSProperties } from "react";
import Image from "next/image";
import { ArrowUpRight, Github } from "lucide-react";
import { BrandIcon, brandColours } from "@/components/brand-icon";
import { SectionHead } from "@/components/moving-text";
import { NowPlaying } from "@/components/now-playing";
import { SwayDemo } from "@/components/sway-demo";
import { github, projects } from "@/lib/content";

export function Projects() {
  return (
    <section id="projects" className="section">
      <SectionHead title="Projects">All of these are live. Go click around.</SectionHead>
      <div className="work-grid">
        {projects.map((project) => (
          <article
            key={project.id}
            id={project.id}
            className={`card work work-${project.size}`}
            data-glow
            data-tilt
            data-reveal
            style={{ "--accent": `var(--${project.accent})` } as CSSProperties}
          >
            <div className="work-info">
              <div>
                <h3>{project.title}</h3>
                <p>{project.description}</p>
                {project.id === "radio" && <NowPlaying />}
                {project.stack.length > 0 && (
                  <ul className="stack" aria-label="Made with">
                    {project.stack.map(({ brand, name }) => (
                      <li key={name} className="branded" style={brandColours(brand)}>
                        <BrandIcon name={brand} size={15} /> {name}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <div className="work-links">
                <a
                  className="btn btn-secondary"
                  href={project.live}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${project.liveLabel ?? "Visit"}: ${project.title}`}
                >
                  {project.liveLabel ?? "Visit"} <ArrowUpRight size={16} />
                </a>
                {project.source && (
                  <a
                    className="btn btn-quiet"
                    href={project.source}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Source: ${project.title}`}
                  >
                    <Github size={16} /> Source
                  </a>
                )}
              </div>
            </div>
            <div className="work-stage">
              <div className="work-visual" data-scrub>
                {project.image ? (
                  <Image
                    src={project.image}
                    alt={project.alt ?? ""}
                    fill
                    sizes={
                      project.size === "full"
                        ? "(max-width: 800px) 100vw, 1240px"
                        : "(max-width: 800px) 100vw, 800px"
                    }
                  />
                ) : (
                  <SwayDemo />
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
      <a
        className="btn btn-secondary btn-large more-projects"
        href={`${github}?tab=repositories`}
        target="_blank"
        rel="noopener noreferrer"
      >
        More projects on GitHub <ArrowUpRight size={18} />
      </a>
    </section>
  );
}
