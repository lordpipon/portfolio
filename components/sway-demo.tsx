"use client";

import { useEffect, useRef, useState } from "react";

type Window = "foot" | "firefox" | "dolphin";

/** Real shortcuts from the dotfiles, and what the desktop looks like after. */
const STEPS: { keys: string[]; open: Window[]; launcher?: boolean }[] = [
  { keys: ["Super", "Enter"], open: ["foot"] },
  { keys: ["Super", "Space"], open: ["foot"], launcher: true },
  { keys: ["Super", "W"], open: ["foot", "firefox"] },
  { keys: ["Super", "E"], open: ["foot", "firefox", "dolphin"] },
  { keys: ["Super", "Q"], open: ["foot", "firefox"] },
  { keys: ["Super", "Q"], open: ["foot"] },
];
const RESTING = 3;

/** The tiled desktop from the dotfiles, opening and closing its windows. */
export function SwayDemo() {
  const ref = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(RESTING);
  useEffect(() => {
    if (!ref.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer = 0;
    const watch = new IntersectionObserver(
      ([entry]) => {
        clearInterval(timer);
        if (entry.isIntersecting)
          timer = window.setInterval(() => setStep((s) => (s + 1) % STEPS.length), 1900);
      },
      { threshold: 0.3 },
    );
    watch.observe(ref.current);
    return () => {
      clearInterval(timer);
      watch.disconnect();
    };
  }, []);
  const { keys, open, launcher } = STEPS[step];
  const tile = (name: Window) => ({
    className: `sway-window sway-${name}`,
    "data-open": open.includes(name) || undefined,
    "data-focus": (!launcher && open.at(-1) === name) || undefined,
  });
  return (
    <div className="sway" ref={ref} aria-hidden="true">
      <div className="sway-tiles">
        <div {...tile("foot")}>
          <p>
            <b>~ $</b> ./autoinstall-debian.sh
          </p>
          <p>
            <b>~ $</b> <i className="caret" />
          </p>
        </div>
        <div {...tile("firefox")}>
          <span className="sway-address">lordpipon.com</span>
          <span className="sway-page">
            <em>lordpipon.</em>
            <s />
            <s />
          </span>
        </div>
        <div {...tile("dolphin")}>
          {["sway", "waybar", "foot"].map((folder) => (
            <span className="sway-folder" key={folder}>
              <u />
              {folder}
            </span>
          ))}
        </div>
      </div>
      <div className="sway-launcher" data-open={launcher || undefined}>
        <p>
          <b>&gt;</b> fire
          <i className="caret" />
        </p>
        <p>Firefox ESR</p>
      </div>
      <div className="sway-keys" key={step}>
        {keys.map((key) => (
          <kbd key={key}>{key}</kbd>
        ))}
      </div>
      <div className="sway-bar">
        <span>HOST server</span>
        <span>CPU 2%</span>
        <span>RAM 0.4G</span>
        <span>BAT 98%</span>
      </div>
    </div>
  );
}
