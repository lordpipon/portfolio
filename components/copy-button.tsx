"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";

/** Copies something, and says so. The children get told whether it worked. */
export function CopyButton({
  value,
  label,
  className,
  children,
  style,
  glow,
}: {
  value: string;
  /** What a screen reader hears, when there is no text to read. */
  label?: string;
  className: string;
  children: (icon: React.ReactNode, done: boolean) => React.ReactNode;
  style?: React.CSSProperties;
  glow?: boolean;
}) {
  const [state, setState] = useState<"idle" | "done" | "failed">("idle");
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setState("done");
    } catch {
      setState("failed");
    }
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState("idle"), 2200);
  };
  const done = state === "done";
  return (
    <button
      type="button"
      className={className}
      onClick={copy}
      aria-label={label}
      data-copied={done || undefined}
      data-glow={glow || undefined}
      style={style}
    >
      {children(done ? <Check size={18} /> : <Copy size={18} />, done)}
      <span className="only-heard" role="status">
        {done ? "Copied" : state === "failed" ? `Could not copy. It is ${value}` : ""}
      </span>
    </button>
  );
}
