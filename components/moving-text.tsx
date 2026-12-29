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

/** A statement that lights up word by word as it is scrolled through. */
export function LitStatement({ children }: { children: string }) {
  const words = children.split(" ");
  return (
    <p
      className="about-statement"
      data-scrub
      style={{ "--words": words.length } as CSSProperties}
    >
      {words.map((word, i) => (
        <span key={i} style={order(i)}>
          {i > 0 && " "}
          {word}
        </span>
      ))}
    </p>
  );
}
