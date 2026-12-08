// ===========================================================================
// Small DOM helpers the kit's pieces use, exported for an app's own.
// ===========================================================================

/** The URL when it's a web page (http or https, or a path on this site); undefined otherwise. */
export function safeHref(url: string | null | undefined): string | undefined {
  if (!url) return undefined;
  try {
    const base = typeof window === "undefined" ? "http://localhost" : window.location.origin;
    const parsed = new URL(url, base);
    return parsed.protocol === "http:" || parsed.protocol === "https:" ? url : undefined;
  } catch {
    return undefined;
  }
}

/**
 * The props that take a hidden part of the page out of reach: no tab stops, no clicks, nothing
 * read out. React 18 passes `inert` through only as a string ("" is on, leaving it out is off);
 * React 19 takes a boolean — this is the one place to change when the suite moves to it.
 */
export function inertProps(hidden: boolean): { inert?: "" } {
  return hidden ? { inert: "" } : {};
}
