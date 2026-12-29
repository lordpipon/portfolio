"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const find = (event: Event, selector: string) =>
  (event.target as Element).closest?.<HTMLElement>(selector) ?? null;

/**
 * Page-wide movement, driven by attributes in the markup:
 * - data-reveal: plays its entrance once, when it comes into view
 * - data-scrub: gets --p, 0 to 1, while it travels up the screen
 * - data-glow / data-tilt: follow the mouse
 * Hidden starting states only apply once this runs, so the page is complete
 * without it. With reduced motion none of it starts.
 */
export function MotionEffects() {
  const pathname = usePathname();
  useEffect(() => {
    const root = document.documentElement;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    const start = () => {
      const lenis = new Lenis({
        autoRaf: true,
        duration: 1.05,
        smoothWheel: true,
        syncTouch: false,
        anchors: true,
      });

      const seen = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            (entry.target as HTMLElement).dataset.shown = "";
            seen.unobserve(entry.target);
          }
        },
        { threshold: 0.12, rootMargin: "0px 0px -7% 0px" },
      );
      document.querySelectorAll("[data-reveal]").forEach((el) => seen.observe(el));

      const scrubbed = [...document.querySelectorAll<HTMLElement>("[data-scrub]")];
      let frame = 0;
      const scrub = () => {
        frame = 0;
        const view = window.innerHeight;
        const tops = scrubbed.map((el) => el.getBoundingClientRect().top);
        scrubbed.forEach((el, i) =>
          el.style.setProperty("--p", clamp((view - tops[i]) / (view * 0.72)).toFixed(3)),
        );
      };
      const onScroll = () => {
        frame ||= requestAnimationFrame(scrub);
      };

      let magnet: HTMLElement | null = null;
      let tilted: HTMLElement | null = null;
      const letGo = () => {
        magnet?.style.removeProperty("translate");
        tilted?.style.removeProperty("--tilt-x");
        tilted?.style.removeProperty("--tilt-y");
        magnet = tilted = null;
      };
      const onMove = (event: PointerEvent) => {
        if (event.pointerType !== "mouse") return;
        const { clientX, clientY } = event;
        const card = find(event, "[data-glow]");
        const button = find(event, ".btn-large, .social-button");
        const tilt = find(event, "[data-tilt]");
        if (button !== magnet || tilt !== tilted) letGo();
        if (card) {
          const box = card.getBoundingClientRect();
          card.style.setProperty("--glow-x", `${clientX - box.left}px`);
          card.style.setProperty("--glow-y", `${clientY - box.top}px`);
        }
        if (button) {
          magnet = button;
          const box = button.getBoundingClientRect();
          const dx = clientX - box.left - box.width / 2;
          const dy = clientY - box.top - box.height / 2;
          button.style.translate = `${(dx * 0.13).toFixed(1)}px ${(dy * 0.22).toFixed(1)}px`;
        }
        if (tilt) {
          tilted = tilt;
          const box = tilt.getBoundingClientRect();
          tilt.style.setProperty("--tilt-x", ((clientX - box.left) / box.width - 0.5).toFixed(3));
          tilt.style.setProperty("--tilt-y", ((clientY - box.top) / box.height - 0.5).toFixed(3));
        }
      };

      scrub();
      root.dataset.motion = "on";
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onScroll);
      window.addEventListener("pointermove", onMove, { passive: true });
      root.addEventListener("pointerleave", letGo);
      return () => {
        lenis.destroy();
        seen.disconnect();
        cancelAnimationFrame(frame);
        letGo();
        delete root.dataset.motion;
        window.removeEventListener("scroll", onScroll);
        window.removeEventListener("resize", onScroll);
        window.removeEventListener("pointermove", onMove);
        root.removeEventListener("pointerleave", letGo);
      };
    };

    let stop: (() => void) | undefined;
    const apply = () => {
      stop?.();
      stop = reduced.matches ? undefined : start();
    };
    apply();
    reduced.addEventListener("change", apply);
    return () => {
      reduced.removeEventListener("change", apply);
      stop?.();
    };
  }, [pathname]);
  return null;
}
