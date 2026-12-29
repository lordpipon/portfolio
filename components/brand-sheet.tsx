"use client";

import { brands } from "@/lib/brand-icons";

/** Draws every logo once, so the page can point at them by name. */
export function BrandSheet() {
  return (
    <svg className="brand-sheet" aria-hidden="true">
      {Object.entries(brands).map(([name, brand]) => (
        <symbol key={name} id={`brand-${name}`} viewBox="0 0 24 24">
          <path d={brand.path} />
        </symbol>
      ))}
    </svg>
  );
}
