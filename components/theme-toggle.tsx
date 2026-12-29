"use client";

import { flushSync } from "react-dom";
import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";

/** Switches between dark and light, with rings spreading from it. */
export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const toggle = (event: React.MouseEvent<HTMLButtonElement>) => {
    const next = resolvedTheme === "dark" ? "light" : "dark";
    const root = document.documentElement;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still || !document.startViewTransition) {
      setTheme(next);
      return;
    }
    const box = event.currentTarget.getBoundingClientRect();
    root.style.setProperty("--wipe-x", `${box.left + box.width / 2}px`);
    root.style.setProperty("--wipe-y", `${box.top + box.height / 2}px`);
    root.classList.add("wiping");
    const change = document.startViewTransition(() => {
      flushSync(() => setTheme(next));
      root.classList.toggle("dark", next === "dark");
      root.classList.toggle("light", next === "light");
    });
    change.finished.finally(() => root.classList.remove("wiping"));
  };
  return (
    <button
      type="button"
      className="icon-button theme-button"
      onClick={toggle}
      aria-label="Switch between dark and light"
    >
      <Sun size={19} />
      <Moon size={19} />
    </button>
  );
}
