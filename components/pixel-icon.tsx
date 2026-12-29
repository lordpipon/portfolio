"use client";

import type { CSSProperties } from "react";
import { sprites, type SpriteName } from "@/lib/pixel-sprites";

/** A pixel picture whose pixels can fly in and hop (see styles/icons.css). */
export function PixelIcon({
  name,
  pixel,
  className = "",
}: {
  name: SpriteName;
  /** Size of one pixel on screen. */
  pixel: number;
  className?: string;
}) {
  const rows: readonly string[] = sprites[name].rows;
  const wide = rows[0].length;
  return (
    <svg
      className={`pixel-icon ${className}`}
      viewBox={`0 0 ${wide} ${rows.length}`}
      style={{ "--wide": wide, "--tall": rows.length, "--pixel": `${pixel}px` } as CSSProperties}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {rows.flatMap((row, y) =>
        [...row].map((letter, x) =>
          letter === "." ? null : (
            <rect
              key={`${x}-${y}`}
              x={x}
              y={y}
              width="1"
              height="1"
              className={`px-${letter === "#" ? "ink" : letter}`}
            />
          ),
        ),
      )}
    </svg>
  );
}
