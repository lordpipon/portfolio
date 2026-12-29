import type { CSSProperties } from "react";

const order = (i: number) => ({ "--i": i }) as CSSProperties;

/** A section heading whose words rise into place one after another. */
export function RisingTitle({ children, id }: { children: string; id?: string }) {
  return (
    <h2 className="section-title rising" id={id} data-reveal>
      {children.split(" ").map((word, i) => (
        <span key={i}>
          {i > 0 && " "}
          <span className="rising-line">
            <span style={order(i)}>{word}</span>
          </span>
        </span>
      ))}
    </h2>
  );
}

/** A heading that lights up word by word as it is scrolled through. */
export function LitTitle({ children }: { children: string }) {
  const words = children.split(" ");
  return (
    <h2
      className="section-title lit"
      data-scrub
      style={{ "--words": words.length } as CSSProperties}
    >
      {words.map((word, i) => (
        <span key={i} style={order(i)}>
          {i > 0 && " "}
          {word}
        </span>
      ))}
    </h2>
  );
}

/** The row on top of a section: a big title, and a line next to it. */
export function SectionHead({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <header className="section-head">
      <RisingTitle>{title}</RisingTitle>
      {children && (
        <p className="section-note" data-reveal>
          {children}
        </p>
      )}
    </header>
  );
}
