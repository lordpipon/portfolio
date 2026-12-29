"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { BrandIcon, brandColours } from "@/components/brand-icon";
import { PixelIcon } from "@/components/pixel-icon";
import { tools, type Tool } from "@/lib/content";

const colours = (tool: Tool) =>
  "brand" in tool
    ? brandColours(tool.brand)
    : ({ "--on-dark": "#45e08f", "--on-light": "#0f9d5c" } as CSSProperties);

/** Every tool as a key. Pressing one puts it on the screen above. */
export function Keyboard() {
  const ref = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  const [down, setDown] = useState(false);
  const [touched, setTouched] = useState(false);
  const release = useRef(0);

  const press = (i: number) => {
    setAt(i);
    setDown(true);
    clearTimeout(release.current);
    release.current = window.setTimeout(() => setDown(false), 170);
  };
  const choose = (i: number) => {
    setTouched(true);
    press(i);
  };

  // Types by itself until somebody takes over, and only while it is in view.
  useEffect(() => {
    const board = ref.current;
    if (!board) return;
    let timer = 0;
    let visible = false;
    let next = 0;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const watch = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        clearInterval(timer);
        if (visible && !touched && !still)
          timer = window.setInterval(() => {
            next = (next + 1) % tools.length;
            press(next);
          }, 1500);
      },
      { threshold: 0.35 },
    );
    watch.observe(board);
    const onKey = (event: KeyboardEvent) => {
      if (!visible || event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
      if ((event.target as Element).closest?.("input, textarea, select")) return;
      const i = tools.findIndex((tool) => tool.letter === event.key.toUpperCase());
      if (i >= 0) choose(i);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      clearInterval(timer);
      watch.disconnect();
      window.removeEventListener("keydown", onKey);
    };
  }, [touched]);

  const tool = tools[at];
  return (
    <div className="keyboard card" ref={ref} data-reveal>
      <div
        className="screen branded"
        style={colours(tool)}
        aria-live={touched ? "polite" : "off"}
      >
        <div className="screen-inner" key={tool.name}>
          {"brand" in tool ? (
            <BrandIcon name={tool.brand} size={84} />
          ) : (
            <PixelIcon name={tool.sprite} pixel={6} />
          )}
          <p>
            <strong>{tool.name}</strong>
            <span>{tool.line}</span>
          </p>
        </div>
      </div>
      <div className="keys" role="group" aria-label="Tools I use">
        {tools.map((each, i) => (
          <button
            key={each.name}
            type="button"
            className="key branded"
            style={{ ...colours(each), "--i": i } as CSSProperties}
            aria-pressed={i === at}
            data-down={(i === at && down) || undefined}
            onClick={() => choose(i)}
          >
            {"brand" in each ? (
              <BrandIcon name={each.brand} size={30} />
            ) : (
              <PixelIcon name={each.sprite} pixel={2} />
            )}
            <span>{each.name}</span>
            <kbd aria-hidden="true">{each.letter}</kbd>
          </button>
        ))}
      </div>
    </div>
  );
}
