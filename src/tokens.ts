// ===========================================================================
// The classes the kit's grouped lists, tiles and dots share — exported so an app's own pieces
// match them (a list of its own with the same hairlines, a control with the same focus ring).
// ===========================================================================

/** Hairlines between a grouped list's rows. */
export const HAIRLINE = "divide-black/[0.06] dark:divide-white/[0.07]";

/** A tappable row's hover and press. */
export const ROW_HOVER = "transition hover:bg-slate-500/[0.05] active:bg-slate-500/[0.08] dark:hover:bg-white/[0.04]";

/** The ring a control shows when it has the keyboard's focus. */
export const FOCUS_RING = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/50";

/** An icon tile's fills. An app with a colour of its own passes its classes as the tile's `toneClassName`. */
export const TILE_TONES = {
  brand: "bg-brand-500 text-white",
  emerald: "bg-emerald-500 text-white",
  amber: "bg-amber-500 text-white",
  // Apple's system yellow: golden, so it carries a white glyph.
  gold: "bg-[#ffcc00] text-white",
  rose: "bg-rose-500 text-white",
  blue: "bg-blue-500 text-white",
  teal: "bg-teal-500 text-white",
  purple: "bg-purple-500 text-white",
  slate: "bg-slate-500 text-white",
} as const;
export type TileTone = keyof typeof TILE_TONES;

/** A status dot's colours. */
export const DOT = {
  positive: "bg-emerald-500",
  warning: "bg-amber-500",
  negative: "bg-rose-500",
  active: "bg-brand-500",
  idle: "bg-slate-300 dark:bg-slate-600",
} as const;
export type DotTone = keyof typeof DOT;
