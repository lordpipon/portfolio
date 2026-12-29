import type { CSSProperties } from "react";
import { brands, type BrandName } from "@/lib/brand-icons";

/** A logo from the sheet in brand-sheet.tsx, in the colour of the text. */
export function BrandIcon({ name, size }: { name: BrandName; size: number }) {
  return (
    <svg className="brand-icon" width={size} height={size} aria-hidden="true">
      <use href={`#brand-${name}`} />
    </svg>
  );
}

/** Makes --brand available to an element with the "branded" class. */
export const brandColours = (name: BrandName) =>
  ({ "--on-dark": brands[name].dark, "--on-light": brands[name].light }) as CSSProperties;
