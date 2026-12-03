import { PALETTE } from "@/lib/sprites";

/**
 * Voxel colour characters: the sprite palette plus the room-only colours
 * defined in styles/tokens.css. Values are CSS custom properties; the engine
 * resolves them at runtime with getComputedStyle, so this file holds no colours.
 */
export const VOXEL_PALETTE: Record<string, string> = {
  ...Object.fromEntries(Object.entries(PALETTE).filter(([ch]) => ch !== "|")),
  c: "var(--px-cream)",
  C: "var(--px-cream-deep)",
  x: "var(--px-cream-shade)",
  d: "var(--px-slate)",
};

/** Palette order: also the order of the quantiser palette inside the post pass. */
export const VOXEL_CHARS: string[] = Object.keys(VOXEL_PALETTE);

/** "var(--px-ink)" -> "--px-ink" */
export function cssVarName(value: string): string {
  return value.replace(/^var\(/, "").replace(/\)$/, "");
}
