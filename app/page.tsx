import {
  Github,
  ArrowUpRight,
  ArrowDown,
  ArrowUp,
  Gamepad2,
  Monitor,
  Youtube,
  Music2,
  MapPin,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Topbar } from "@/components/topbar";
import { StudioCallout } from "@/components/studio-callout";

const projects = [
  {
    title: "Catplay",
    description: "A cryptocurrency market simulator forked from outpoot/rugplay.",
    tags: ["Simulation", "Web"],
    href: "https://github.com/lordpipon/catplay",
    liveHref: "https://catplay.org",
    visual: "cat",
  },
  {
    title: "Server Sway Dotfiles",
    description:
      "My personal Sway window manager configuration and dotfiles for a minimal, tiling-based Linux setup.",
    tags: ["Sway", "Linux", "Dotfiles"],
    href: "https://github.com/lordpipon/server-swaydots",
    liveHref: "https://lordpipon.github.io/serverswaydots/",
    liveLabel: "Docs",
    visual: "sway",
  },
  {
    title: "GoDucky",
    description: "An open-source command-line tool.",
    tags: ["CLI", "Tool"],
    href: "https://github.com/go-ducky/cli",
    liveHref: "https://goducky.lordpipon.com",
    visual: "terminal",
  },
  {
    title: "Darkian Linux",
    description: "An organization for Darkian Linux and related projects.",
    tags: ["Linux", "Organization"],
    href: "https://github.com/Darkian-Linux/",
    liveHref: "https://darkian.xyz",
    visual: "computer",
  },
  {
    title: "Darkian Search",
    description: "A search engine by Darkian Linux.",
    tags: ["Search", "Web"],
    href: "https://github.com/Darkian-Linux/DarkianSearch",
    liveHref: "https://search.darkian.xyz",
    visual: "search",
  },
];

const minecraftTimeline = [
  { year: "2023", servers: ["Pipoooonio"] },
  { year: "2024", servers: ["Minefishing"] },
  { year: "2025", servers: ["ForgeSMP", "SentinelSMP"] },
  {
    year: "2026",
    servers: ["FishieSMP", "PrismPractice", "LushVanilla", "CatplayMC"],
  },
];

export default function Home() {
  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Topbar />
      <main id="main" className="portfolio-shell">
        <section id="home" className="hero">
          <div className="hero-atmosphere" aria-hidden="true">
            <div className="hero-grid" />
            <div className="hero-dust" />
          </div>
          <p className="hero-location">
            <MapPin size={14} /> Based in Czech Republic
          </p>
          <div className="hero-masthead">
            <h1>
              lordpipon<span>.</span>
            </h1>
          </div>
          <div className="hero-composition">
            <div className="hero-copy">
              <h2>
                Minecraft servers, Linux, and small tools.
              </h2>
              <p>
                I build servers, write configs, and make things I want to use.
              </p>
              <div className="hero-actions">
                <a className="action-button" href="#projects">
                  selected work <ArrowDown size={17} />
                </a>
                <Link className="text-link" href="/contact">
                  contact <ArrowUpRight size={17} />
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section id="projects" className="work-section">
          <div className="section-heading">
            <div className="work-heading">
              <h2>Selected work</h2>
            </div>
            <a
              className="text-link"
              href="https://github.com/lordpipon"
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub <ArrowUpRight size={15} />
            </a>
          </div>
          <div className="work-grid">
            {projects.map((project) => (
              <article key={project.title} className={`work-item work-item-${project.visual}`}>
                <div className="work-visual">
                  {project.visual === "sway" ? (
                    <div className="sway-layout" aria-hidden="true">
                      <div />
                      <div />
                      <div />
                    </div>
                  ) : project.visual === "cat" ? (
                    <Image
                      className="project-preview"
                      src="/projects/catplay.png"
                      alt="Catplay market simulator interface"
                      fill
                      sizes="(max-width: 700px) 100vw, 700px"
                    />
                  ) : project.visual === "terminal" ? (
                    <Image
                      className="project-preview"
                      src="/projects/goducky.png"
                      alt="GoDucky chat prompt in Windows Terminal"
                      fill
                      sizes="(max-width: 700px) 100vw, 550px"
                    />
                  ) : project.visual === "computer" ? (
                    <Monitor size={76} strokeWidth={1} aria-hidden="true" />
                  ) : (
                    <Image
                      className="project-preview"
                      src="/projects/darkian-search.png"
                      alt="Darkian Search homepage with its search bar"
                      fill
                      sizes="(max-width: 700px) 100vw, 550px"
                    />
                  )}
                </div>
                <div className="work-info">
                  <div className="work-tags">{project.tags.join(" / ")}</div>
                  <h3>{project.title}</h3>
                  <p>{project.description}</p>
                  <div className="work-links">
                    {project.liveHref && (
                      <a
                        href={project.liveHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Visit ${project.title}`}
                      >
                        {project.liveLabel ?? "Visit project"}{" "}
                        <ArrowUpRight size={16} />
                      </a>
                    )}
                    <a
                      href={project.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`View ${project.title} source code`}
                    >
                      <Github size={14} /> source
                    </a>
                    {project.visual === "cat" && (
                      <a href="/projects/catplay-market.png" target="_blank" rel="noopener noreferrer">
                        Screenshot <ArrowUpRight size={14} />
                      </a>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
          <a
            className="more-projects"
            href="https://github.com/lordpipon"
            target="_blank"
            rel="noopener noreferrer"
          >
            <span>more projects on github</span>
            <ArrowUpRight size={24} />
          </a>
        </section>

        <section id="about" className="about-section">
          <div className="section-heading">
            <h2>about</h2>
          </div>
          <div className="about-body">
            <p>
              I run Minecraft servers,
              <br />
              tinker with Linux,
              <br />
              and build small tools.
            </p>
            <div>
              <p>
                I’m a developer based in the Czech Republic. I work on Minecraft
                servers, Linux setups, and web projects. My GitHub includes Sway
                dotfiles, command-line tools, and projects from Darkian Linux. I
                also make videos for YouTube and TikTok.
              </p>
              <Link className="text-link" href="/contact">
                Find me elsewhere <ArrowUpRight size={16} />
              </Link>
            </div>
          </div>
        </section>

        <section className="videos-section" aria-labelledby="videos-heading">
          <div className="section-heading">
            <h2 id="videos-heading">videos, too.</h2>
          </div>
          <div className="video-links">
            <a
              href="https://www.youtube.com/@lordpipon"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Youtube size={30} strokeWidth={1.2} />
              <span>
                YouTube<small>@lordpipon</small>
              </span>
              <ArrowUpRight size={22} />
            </a>
            <a
              href="https://www.tiktok.com/@lordpipon"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Music2 size={28} strokeWidth={1.2} />
              <span>
                TikTok<small>@lordpipon</small>
              </span>
              <ArrowUpRight size={22} />
            </a>
          </div>
        </section>

        <section id="skills" className="skills-section">
          <div className="section-heading">
            <h2>tools I use</h2>
            <a
              className="text-link"
              href="https://github.com/lordpipon"
              target="_blank"
              rel="noopener noreferrer"
            >
              On GitHub <ArrowUpRight size={15} />
            </a>
          </div>
          <div className="skills-grid">
            {[
              {
                title: "Frontend",
                description: "Interfaces and web projects.",
                tools: [
                  "HTML",
                  "CSS",
                  "TypeScript",
                  "React",
                  "Next.js",
                  "Tailwind CSS",
                ],
              },
              {
                title: "Programming & Linux",
                description: "Tools, configs, and daily development.",
                tools: ["Python", "C++", "Linux", "Sway", "Git", "GitHub"],
              },
              {
                title: "Servers & deployment",
                description: "Running the things I build.",
                tools: [
                  "Docker",
                  "Podman",
                  "Nginx",
                  "Apache",
                  "Minecraft servers",
                ],
              },
            ].map((group) => (
              <div className="skill-group" key={group.title}>
                <h3>{group.title}</h3>
                <p>{group.description}</p>
                <ul>
                  {group.tools.map((tool) => (
                    <li key={tool}>{tool}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section id="servers" className="servers-section">
          <div className="section-heading">
            <h2>minecraft servers</h2>
            <span>2023 — 2026</span>
          </div>
          <div className="server-intro">
            <Gamepad2 size={24} strokeWidth={1.3} />
            <p>The servers I’ve worked on over the years.</p>
          </div>
          <div className="timeline">
            {minecraftTimeline.map((entry) => (
              <div key={entry.year} className="timeline-row">
                <span>{entry.year}</span>
                <div>
                  {entry.servers.map((server) => (
                    <span key={server}>{server}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
        <StudioCallout />
        <footer>
          <Link href="/" className="wordmark">
            lordpipon.
          </Link>
          <a href="#home" className="text-link">
            Back to top <ArrowUp size={15} />
          </a>
        </footer>
      </main>
    </>
  );
}
