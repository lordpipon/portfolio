import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  Github,
  Music2,
  Youtube,
} from "lucide-react";
import type { CSSProperties } from "react";
import Image from "next/image";
import { DustWords } from "@/components/dust-words";
import { LitStatement, RisingTitle } from "@/components/moving-text";
import { NowPlaying } from "@/components/now-playing";
import { StudioCallout } from "@/components/studio-callout";
import { Topbar } from "@/components/topbar";

const projects = [
  {
    title: "Catplay",
    description: "A cryptocurrency market simulator forked from outpoot/rugplay.",
    href: "https://github.com/lordpipon/catplay",
    liveHref: "https://catplay.org",
    image: "/projects/catplay-home.webp",
    alt: "Catplay market simulator interface",
    size: "full",
  },
  {
    title: "GoDucky",
    description:
      "An open-source AI coding agent for your terminal or browser.",
    href: "https://github.com/go-ducky/cli",
    liveHref: "https://goducky.lordpipon.com",
    image: "/projects/goducky-site.webp",
    alt: "GoDucky website introducing the open source AI coding agent",
    size: "wide",
  },
  {
    title: "Server Sway Dotfiles",
    description: "A minimal black Sway setup for servers and server laptops.",
    href: "https://github.com/lordpipon/server-swaydots",
    liveHref: "https://lordpipon.github.io/serverswaydots/",
    liveLabel: "Read the docs",
    size: "narrow",
  },
  {
    title: "lordpipon's radio café",
    description: "An online radio playing random songs, with a public chat.",
    liveHref: "https://radio.lordpipon.com",
    liveLabel: "Listen live",
    image: "/projects/radio-cafe.webp",
    alt: "lordpipon's radio café with recently played songs and the player",
    size: "full",
    radio: true,
  },
  {
    title: "Darkian Search",
    description: "A search engine by Darkian Linux.",
    href: "https://github.com/Darkian-Linux/DarkianSearch",
    liveHref: "https://search.darkian.xyz",
    image: "/projects/darkian-search.png",
    alt: "Darkian Search homepage with its search bar",
    size: "narrow",
  },
  {
    title: "Darkian Linux",
    description: "A Linux distro for gamers, built on Debian stable.",
    href: "https://github.com/Darkian-Linux/",
    liveHref: "https://darkian.xyz",
    image: "/projects/darkian-linux.webp",
    alt: "Darkian Linux homepage: a Linux distro for true gamers",
    size: "wide",
  },
];

const tools = [
  {
    title: "Frontend",
    items: ["HTML", "CSS", "TypeScript", "React", "Next.js", "Tailwind CSS"],
  },
  {
    title: "Programming & Linux",
    items: ["Python", "C++", "Linux", "Sway", "Git", "GitHub"],
  },
  {
    title: "Servers & deployment",
    items: ["Docker", "Podman", "Nginx", "Apache", "Minecraft servers"],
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

/** A drawing of the tiled desktop the dotfiles set up. */
function SwayDesktop() {
  return (
    <div className="sway" aria-hidden="true">
      <div className="sway-bar">
        <span>1</span>
        <span>2</span>
        <i>waybar</i>
      </div>
      <div className="sway-tile sway-focus">
        <b>~</b> swaymsg reload
        <br />
        <b>~</b> <u />
      </div>
      <div className="sway-tile">foot</div>
      <div className="sway-tile">fuzzel</div>
    </div>
  );
}

export default function Home() {
  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Topbar />
      <main id="main" className="portfolio-shell">
        <section id="home" className="hero">
          <div className="hero-stage" data-dust-stage>
            <h1 data-dust-word>lordpipon.</h1>
          </div>
          <div className="hero-copy">
            <DustWords />
            <div>
              <p>
                I build servers, write configs, and make things I want to use.
              </p>
              <div className="hero-actions">
                <a className="btn btn-primary btn-large" href="#projects">
                  See my work <ArrowDown size={18} />
                </a>
                <a
                  className="btn btn-secondary btn-large"
                  href="https://github.com/lordpipon"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Github size={18} /> GitHub
                </a>
              </div>
            </div>
          </div>
        </section>

        <section id="projects" className="work-section">
          <RisingTitle>Selected work</RisingTitle>
          <div className="work-grid">
            {projects.map((project) => (
              <article
                key={project.title}
                className={`work-item work-${project.size}`}
                data-glow
                data-tilt
                data-reveal
              >
                <div className="work-info">
                  <div>
                    <h3>{project.title}</h3>
                    <p>{project.description}</p>
                    {project.radio && <NowPlaying />}
                  </div>
                  <div className="work-links">
                    <a
                      className="btn btn-secondary"
                      href={project.liveHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${project.liveLabel ?? "Visit"}: ${project.title}`}
                    >
                      {project.liveLabel ?? "Visit"} <ArrowUpRight size={16} />
                    </a>
                    {project.href && (
                      <a
                        className="btn btn-quiet"
                        href={project.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Source: ${project.title}`}
                      >
                        <Github size={16} /> Source
                      </a>
                    )}
                  </div>
                </div>
                <div className="work-visual" data-scrub>
                  {project.image ? (
                    <Image
                      src={project.image}
                      alt={project.alt ?? ""}
                      fill
                      sizes={
                        project.size === "full"
                          ? "(max-width: 800px) 100vw, 1200px"
                          : "(max-width: 800px) 100vw, 800px"
                      }
                    />
                  ) : (
                    <SwayDesktop />
                  )}
                </div>
              </article>
            ))}
          </div>
          <a
            className="btn btn-secondary btn-large more-projects"
            href="https://github.com/lordpipon?tab=repositories"
            target="_blank"
            rel="noopener noreferrer"
          >
            More projects on GitHub <ArrowUpRight size={18} />
          </a>
        </section>

        <section id="about" className="about-section" aria-label="About">
          <LitStatement>
            I run Minecraft servers, tinker with Linux, and build small tools.
          </LitStatement>
          <div className="about-detail" data-reveal>
            <p>
              I’m a developer based in the Czech Republic. I work on Minecraft
              servers, Linux setups, and web projects. My GitHub includes Sway
              dotfiles, command-line tools, and projects from Darkian Linux. I
              also make videos for YouTube and TikTok.
            </p>
            <div className="about-links">
              <a
                className="btn btn-secondary"
                href="https://www.youtube.com/@lordpipon"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Youtube size={17} /> YouTube
              </a>
              <a
                className="btn btn-secondary"
                href="https://www.tiktok.com/@lordpipon"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Music2 size={16} /> TikTok
              </a>
            </div>
          </div>
        </section>

        <section id="skills" className="tools-section">
          <RisingTitle>Tools I use</RisingTitle>
          <dl className="tools-list">
            {tools.map((group) => (
              <div key={group.title} data-reveal>
                <dt>{group.title}</dt>
                <dd>
                  <ul>
                    {group.items.map((tool, i) => (
                      <li key={tool} style={{ "--i": i } as CSSProperties}>
                        {tool}
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section id="servers" className="servers-section">
          <RisingTitle>Minecraft servers</RisingTitle>
          <ol className="timeline" data-reveal>
            {minecraftTimeline.map((entry, i) => (
              <li key={entry.year} style={{ "--i": i } as CSSProperties}>
                <span className="timeline-year">{entry.year}</span>
                <ul>
                  {entry.servers.map((server) => (
                    <li key={server}>{server}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </section>

        <StudioCallout />
        <div className="dust-ending" aria-hidden="true">
          <p data-dust-end>lordpipon.</p>
        </div>
        <footer>
          <p>Based in Czech Republic</p>
          <a href="#home" className="btn btn-secondary btn-small">
            Back to top <ArrowUp size={15} />
          </a>
        </footer>
      </main>
    </>
  );
}
