"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { startDots, type Dots, type Picture } from "@/lib/dots/engine";

const STATE = "dots:state";
let dots: Dots | null = null;

/** Turns the name into a picture, when the dots are running. */
export const showPicture = (picture: Picture) => dots?.show(picture);

/** Calls back now and whenever the dots start or stop. */
export function onDotsState(callback: (running: boolean) => void) {
  const read = () => callback(document.documentElement.dataset.dots === "on");
  read();
  window.addEventListener(STATE, read);
  return () => window.removeEventListener(STATE, read);
}

/**
 * Everything on the page that is made of dots. Without WebGL or motion it
 * stays empty, and the real headings show.
 */
export function DotField() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const flash = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  useEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const say = (on: boolean) => {
      document.documentElement.dataset.dots = on ? "on" : "off";
      window.dispatchEvent(new Event(STATE));
    };
    /** Rings that swap black and white on their way out from a press. */
    const swap = (x: number, y: number) => {
      const ring = flash.current;
      if (!ring) return;
      ring.style.setProperty("--wipe-x", `${x}px`);
      ring.style.setProperty("--wipe-y", `${y}px`);
      ring.classList.remove("flashing");
      void ring.offsetWidth; // start over, even if one is still running
      ring.classList.add("flashing");
    };
    const apply = () => {
      dots?.stop();
      dots =
        still.matches || !canvas.current
          ? null
          : startDots(canvas.current, {
              ready: () => say(true),
              lost: () => say(false),
              pressed: swap,
            });
      if (!dots) say(false);
    };
    apply();
    still.addEventListener("change", apply);
    return () => {
      still.removeEventListener("change", apply);
      dots?.stop();
      dots = null;
    };
  }, [pathname]);
  return (
    <>
      <div className="dot-field" aria-hidden="true">
        <canvas ref={canvas} />
      </div>
      <div
        ref={flash}
        className="flash"
        aria-hidden="true"
        onAnimationEnd={(event) => event.currentTarget.classList.remove("flashing")}
      />
    </>
  );
}
