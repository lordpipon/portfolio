"use client";

import { useEffect, useRef, useState } from "react";
import { DUST_SHAPE_EVENT, DUST_STATE_EVENT } from "@/components/dust-field";
import type { DustShape } from "@/lib/dust-shapes";

const TOUR: DustShape[] = ["block", "penguin", "terminal", "word"];

/** The hero line. Its key words turn the dust name into a picture. */
export function DustWords() {
  const [on, setOn] = useState(false);
  const [shape, setShape] = useState<DustShape>("word");
  const timers = useRef<number[]>([]);

  const stopTour = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };
  const show = (next: DustShape) => {
    setShape(next);
    window.dispatchEvent(new CustomEvent(DUST_SHAPE_EVENT, { detail: next }));
  };

  useEffect(() => {
    const read = () => setOn(document.documentElement.dataset.dust === "on");
    read();
    window.addEventListener(DUST_STATE_EVENT, read);
    return () => window.removeEventListener(DUST_STATE_EVENT, read);
  }, []);

  // One pass through the pictures shows visitors the words do something.
  useEffect(() => {
    if (!on) return;
    timers.current = TOUR.map((next, i) =>
      window.setTimeout(() => {
        if (window.scrollY < 200 || next === "word") show(next);
      }, 4200 + i * 2300),
    );
    return stopTour;
  }, [on]);

  const word = (label: string, target: DustShape) =>
    on ? (
      <button
        type="button"
        className="dust-word-button"
        aria-pressed={shape === target}
        onPointerEnter={(e) => {
          if (e.pointerType !== "mouse") return;
          stopTour();
          show(target);
        }}
        onPointerLeave={(e) => {
          if (e.pointerType === "mouse") show("word");
        }}
        onClick={(e) => {
          stopTour();
          // A mouse already switched it on hover; keys and taps toggle.
          const mouse = (e.nativeEvent as PointerEvent).pointerType === "mouse";
          show(!mouse && shape === target ? "word" : target);
        }}
      >
        {label}
      </button>
    ) : (
      label
    );

  return (
    <h2>
      {word("Minecraft servers", "block")}, {word("Linux", "penguin")}, and{" "}
      {word("small tools", "terminal")}.
    </h2>
  );
}
