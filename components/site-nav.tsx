"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { PixelIcon } from "@/components/pixel-icon";
import { ThemeToggle } from "@/components/theme-toggle";
import { sections } from "@/lib/content";

/** The section the reader is in: the last one to pass the upper half. */
function useCurrentSection() {
  const [current, setCurrent] = useState<string>("home");
  const pathname = usePathname();
  useEffect(() => {
    let frame = 0;
    const read = () => {
      frame = 0;
      let found: string = "";
      for (const { id } of sections) {
        const top = document.getElementById(id)?.getBoundingClientRect().top;
        if (top !== undefined && top < window.innerHeight * 0.45) found = id;
      }
      setCurrent(found);
    };
    const later = () => {
      frame ||= requestAnimationFrame(read);
    };
    read();
    window.addEventListener("scroll", later, { passive: true });
    window.addEventListener("resize", later);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", later);
      window.removeEventListener("resize", later);
    };
  }, [pathname]);
  return current;
}

export function SiteNav() {
  const pathname = usePathname();
  const current = useCurrentSection();
  const [open, setOpen] = useState(false);
  const list = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const [pill, setPill] = useState<{ left: number; width: number } | null>(null);
  const to = (id: string) => (pathname === "/" ? `#${id}` : `/#${id}`);

  useLayoutEffect(() => {
    const place = () => {
      const link = list.current?.querySelector<HTMLElement>("[aria-current]");
      setPill(link ? { left: link.offsetLeft, width: link.offsetWidth } : null);
    };
    place();
    document.fonts.ready.then(place);
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [current]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      toggle.current?.focus();
    };
    const onDown = (event: PointerEvent) => {
      if (!(event.target as Element).closest(".site-nav")) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  const links = (className: string) =>
    sections.map(({ id, label }) => (
      <a
        key={id}
        href={to(id)}
        className={className}
        aria-current={current === id ? "location" : undefined}
        onClick={() => setOpen(false)}
      >
        {label}
      </a>
    ));

  return (
    <header className="site-nav" data-open={open || undefined}>
      <nav aria-label="Main">
        <div className="nav-row">
          <a href={to("home")} className="wordmark" onClick={() => setOpen(false)}>
            <PixelIcon name="cat" pixel={2} />
            lordpipon
          </a>
          <div className="nav-links" ref={list}>
            {pill && (
              <span
                className="nav-pill"
                aria-hidden="true"
                style={{ width: pill.width, transform: `translateX(${pill.left}px)` }}
              />
            )}
            {links("nav-link")}
          </div>
          <ThemeToggle />
          <button
            ref={toggle}
            type="button"
            className="icon-button menu-button"
            aria-expanded={open}
            aria-controls="menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen(!open)}
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
        {open && (
          <div className="nav-sheet" id="menu">
            {links("nav-link")}
          </div>
        )}
      </nav>
    </header>
  );
}
