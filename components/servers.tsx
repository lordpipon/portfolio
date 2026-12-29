import type { CSSProperties } from "react";
import { RisingTitle } from "@/components/moving-text";
import { servers } from "@/lib/content";

export function Servers() {
  return (
    <section id="servers" className="section servers">
      <header className="servers-head">
        <div>
          <RisingTitle>Minecraft servers</RisingTitle>
          <p className="section-note" data-reveal>
            The servers I’ve worked on over the years.
          </p>
        </div>
        <div className="servers-item" data-dots-item aria-hidden="true" />
      </header>
      <ol className="timeline" data-reveal>
        {servers.map(({ year, names, accent }, i) => (
          <li key={year} style={{ "--i": i, "--accent": `var(--${accent})` } as CSSProperties}>
            <span className="timeline-year">{year}</span>
            <ul>
              {names.map((name) => (
                <li key={name}>{name}</li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </section>
  );
}
