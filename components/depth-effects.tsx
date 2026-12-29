"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";

export function DepthEffects() {
  const pathname = usePathname();
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let lenis: Lenis | undefined;
    const configure = () => {
      lenis?.destroy();
      lenis = undefined;
      if (!reduced.matches) {
        lenis = new Lenis({
          autoRaf: true,
          duration: 1.05,
          smoothWheel: true,
          syncTouch: false,
          anchors: true,
        });
      }
    };
    const progress = () => {
      const distance =
        document.documentElement.scrollHeight - window.innerHeight;
      document.documentElement.style.setProperty(
        "--reading-progress",
        String(distance > 0 ? window.scrollY / distance : 0),
      );
    };
    // Cards light up around the pointer.
    const glow = (event: PointerEvent) => {
      const card = (event.target as Element).closest?.<HTMLElement>("[data-glow]");
      if (!card) return;
      const box = card.getBoundingClientRect();
      card.style.setProperty("--glow-x", `${event.clientX - box.left}px`);
      card.style.setProperty("--glow-y", `${event.clientY - box.top}px`);
    };
    configure();
    progress();
    window.addEventListener("pointermove", glow, { passive: true });
    reduced.addEventListener("change", configure);
    window.addEventListener("scroll", progress, { passive: true });
    window.addEventListener("resize", progress);
    return () => {
      lenis?.destroy();
      reduced.removeEventListener("change", configure);
      window.removeEventListener("pointermove", glow);
      window.removeEventListener("scroll", progress);
      window.removeEventListener("resize", progress);
    };
  }, [pathname]);
  return <div className="reading-progress" aria-hidden="true" />;
}
