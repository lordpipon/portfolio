"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { onDotsState, showPicture } from "@/components/dot-field";
import type { Picture } from "@/lib/dots/engine";

const WORDS: [string, Picture][] = [
  ["Minecraft", "block"],
  ["Linux", "penguin"],
  ["Small tools", "terminal"],
];

/** The line under the name. Each word turns the dots into a picture of it. */
export function Tagline() {
  const [on, setOn] = useState(false);
  const [picture, setPicture] = useState<Picture>("word");
  const tour = useRef(0);
  const pressedWith = useRef("");

  const stopTour = () => clearInterval(tour.current);
  const show = (next: Picture) => {
    setPicture(next);
    showPicture(next);
  };

  useEffect(() => onDotsState(setOn), []);

  // One pass through the pictures shows visitors the words do something. It
  // waits while somebody is playing with the name or reading further down.
  useEffect(() => {
    if (!on) return;
    const steps: Picture[] = [...WORDS.map(([, next]) => next), "word"];
    let due = performance.now() + 5200;
    const busy = (event: Event) => {
      if ((event.target as Element).closest?.(".hero-stage"))
        due = Math.max(due, performance.now() + 3200);
    };
    window.addEventListener("pointermove", busy, { passive: true });
    window.addEventListener("pointerdown", busy, { passive: true });
    tour.current = window.setInterval(() => {
      if (performance.now() < due || window.scrollY > 200) return;
      const next = steps.shift();
      if (next) show(next);
      due = performance.now() + 2700;
      if (!steps.length) stopTour();
    }, 200);
    return () => {
      stopTour();
      window.removeEventListener("pointermove", busy);
      window.removeEventListener("pointerdown", busy);
    };
  }, [on]);

  return (
    <p className="tagline">
      {WORDS.map(([label, target], i) => (
        <Fragment key={label}>
          {i > 0 && <span className="tagline-dot"> · </span>}
          {on ? (
            <button
              type="button"
              aria-pressed={picture === target}
              onPointerEnter={(e) => {
                if (e.pointerType !== "mouse") return;
                stopTour();
                show(target);
              }}
              onPointerLeave={(e) => {
                if (e.pointerType === "mouse") show("word");
              }}
              onPointerDown={(e) => {
                pressedWith.current = e.pointerType;
              }}
              onClick={() => {
                stopTour();
                // A mouse already switched it on hover; keys and taps toggle.
                const mouse = pressedWith.current === "mouse";
                pressedWith.current = "";
                show(!mouse && picture === target ? "word" : target);
              }}
            >
              {label}
            </button>
          ) : (
            label
          )}
        </Fragment>
      ))}
    </p>
  );
}
