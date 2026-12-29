import type { CSSProperties } from "react";
import { ArrowUpRight } from "lucide-react";
import { LitTitle } from "@/components/moving-text";
import { PixelIcon } from "@/components/pixel-icon";
import { topics } from "@/lib/content";

export function About() {
  return (
    <section id="about" className="section">
      <header className="section-head">
        <LitTitle>I run Minecraft servers, tinker with Linux, and build small tools.</LitTitle>
        <div className="section-note" data-reveal>
          <p>
            I’m a developer based in the Czech Republic. I work on Minecraft servers, Linux
            setups, and web projects.
          </p>
          <p>
            My GitHub includes Sway dotfiles, command-line tools, and projects from Darkian
            Linux. I also make videos for YouTube and TikTok.
          </p>
        </div>
      </header>
      <div className="topics">
        {topics.map((topic, i) => (
          <a
            key={topic.title}
            href={topic.href}
            className="card topic"
            data-glow
            data-reveal
            style={{ "--i": i % 3, "--accent": `var(--${topic.accent})` } as CSSProperties}
          >
            <PixelIcon name={topic.sprite} pixel={6} />
            <span className="topic-text">
              <strong>{topic.title}</strong>
              <span>{topic.line}</span>
            </span>
            <ArrowUpRight className="corner-arrow" size={20} aria-hidden="true" />
          </a>
        ))}
      </div>
    </section>
  );
}
