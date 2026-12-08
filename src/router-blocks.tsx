import { useEffect, useLayoutEffect, useRef, useState, type AnchorHTMLAttributes, type MouseEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight, CornerDownRight } from "lucide-react";
import { cn } from "./cn";
import { inertProps, safeHref } from "./dom";
import { ROW_HOVER } from "./tokens";
import { buttonClassName } from "./ui";

// ===========================================================================
// The building blocks that link with react-router: a grouped list's Row, a page's header, and a
// link that looks like a Button. (Group and the rest are in @aaarianme/ui.)
// ===========================================================================

export interface RowProps {
  leading?: ReactNode;
  title: ReactNode;
  subtitle?: ReactNode;
  /** Right-aligned, secondary — the current value of a setting, a count. */
  value?: ReactNode;
  /** Right-aligned, inside the row: what a tap on the row also covers (a status, a check, a badge). */
  trailing?: ReactNode;
  /**
   * Right-aligned controls of their own (a Switch, a ⋯ menu) on a row that's itself a link or a
   * button: beside it, not inside it, so tapping one doesn't open the row.
   */
  controls?: ReactNode;
  to?: string;
  /** A page elsewhere, opened in a new tab — only an http(s) one: anything else is a plain row. */
  href?: string;
  onClick?: () => void;
  onContextMenu?: (e: MouseEvent) => void;
  /** A row that opens what's under it: said to a screen reader as expanded or not. */
  expanded?: boolean;
  /** Defaults to on for a row that navigates. */
  chevron?: boolean;
  /** The subtitle wraps onto more lines rather than being cut off. */
  wrap?: boolean;
  className?: string;
  muted?: boolean;
}

export function Row({
  leading,
  title,
  subtitle,
  value,
  trailing,
  controls,
  to,
  href,
  onClick,
  onContextMenu,
  expanded,
  chevron,
  wrap,
  className,
  muted,
}: RowProps) {
  const link = safeHref(href);
  const interactive = Boolean(to || link || onClick);
  const showChevron = chevron ?? Boolean(to || link);
  // Controls beside a link or button sit outside it; on a plain row they're just its last part.
  const split = interactive && controls != null && controls !== false;
  const body = (
    <>
      {leading}
      {/* On a phone a row has little room beside its control: the words wrap rather than cut off,
          the label keeps room for a word or two, and a value beside it wraps rather than crowd it. */}
      <div className="min-w-0 flex-1 max-sm:min-w-[7rem]">
        <div className={cn("truncate text-[15px] max-sm:whitespace-normal max-sm:break-words", muted ? "text-slate-400" : "text-slate-900 dark:text-slate-100")}>
          {title}
        </div>
        {subtitle && (
          <div
            className={cn(
              "text-[13px] text-slate-500 dark:text-slate-400",
              wrap ? "leading-snug" : "truncate max-sm:whitespace-normal max-sm:break-words",
            )}
          >
            {subtitle}
          </div>
        )}
      </div>
      {value != null && (
        <div className="flex-none text-[15px] text-slate-500 max-sm:min-w-0 max-sm:flex-initial max-sm:text-right dark:text-slate-400">{value}</div>
      )}
      {trailing && <div className="flex flex-none items-center gap-2">{trailing}</div>}
      {!split && controls && <div className="flex flex-none items-center gap-2">{controls}</div>}
      {showChevron && <ChevronRight className="h-4 w-4 flex-none text-slate-300 dark:text-slate-600" />}
    </>
  );

  const cls = split
    ? "flex min-h-[52px] min-w-0 flex-1 items-center gap-3 self-stretch py-2.5 pl-4 pr-1 text-left focus-visible:bg-slate-500/[0.06] focus-visible:outline-none"
    : cn("flex min-h-[52px] w-full items-center gap-3 px-4 py-2.5 text-left", interactive && ROW_HOVER, className);
  // The context menu is the whole row's: on the outer line when it's split.
  const menu = split ? undefined : onContextMenu;
  let main: ReactNode;
  if (to)
    main = (
      <Link to={to} className={cls} onContextMenu={menu}>
        {body}
      </Link>
    );
  else if (link)
    main = (
      <a href={link} target="_blank" rel="noopener noreferrer" className={cls} onContextMenu={menu}>
        {body}
      </a>
    );
  else if (onClick)
    main = (
      <button type="button" onClick={onClick} aria-expanded={expanded} className={cls} onContextMenu={menu}>
        {body}
      </button>
    );
  else
    main = (
      <div className={cls} onContextMenu={menu}>
        {body}
      </div>
    );
  if (!split) return main;
  return (
    <div className={cn("flex items-center pr-4", ROW_HOVER, className)} onContextMenu={onContextMenu}>
      {main}
      <div className="flex flex-none items-center gap-2">{controls}</div>
    </div>
  );
}

/** A sub-item of the row above it: indented past its icon, on a faint tint. */
export function SubRow(props: Omit<RowProps, "leading" | "className">) {
  return (
    <Row
      {...props}
      className="min-h-[44px] bg-slate-500/[0.03] pl-[3.75rem] dark:bg-white/[0.02]"
      leading={<CornerDownRight className="h-4 w-4 flex-none text-slate-400" />}
    />
  );
}

/** The app's top bar height (h-12): the sticky page header sits under it. */
const TOP_BAR_PX = 48;

/** Where the stuck page header ends (top bar + its own h-12 bar): scroll targets land below this. */
export const STUCK_HEADER_PX = TOP_BAR_PX + 48;

/**
 * A list page's results: `ref` goes on them, and `toTop()` brings their top back up under the
 * stuck header when it's been scrolled past — after a filter from the sticky bar, or a page turn.
 */
export function useResultsTop() {
  const ref = useRef<HTMLDivElement>(null);
  const toTop = () => {
    const top = (ref.current?.getBoundingClientRect().top ?? 0) - STUCK_HEADER_PX - 16;
    if (top < 0) window.scrollBy({ top, behavior: "smooth" });
  };
  return { ref, toTop };
}

/** The smallest a fitted title gets (fitTitle) before it's cut off with an ellipsis. */
const FIT_MIN_PX = 16;

/**
 * A line kept to one line: set at its own size, then made smaller, a pixel at a time, until it
 * fits — never under `min`, cut off with an ellipsis past that. Fitted again whenever it renders
 * or its width changes.
 */
function useFitLine(ref: { current: HTMLElement | null }, on: boolean, min = FIT_MIN_PX) {
  useLayoutEffect(() => {
    const el = ref.current;
    if (!on || !el) return;
    let width = -1;
    const fit = () => {
      if (el.clientWidth === width) return;
      width = el.clientWidth;
      el.style.fontSize = "";
      let size = Number.parseFloat(getComputedStyle(el).fontSize);
      while (size > min && el.scrollWidth > el.clientWidth) {
        size -= 1;
        el.style.fontSize = `${size}px`;
      }
    };
    fit();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  });
}

/**
 * A page's large title, the iOS way: it scrolls away normally, and once it's gone under the top
 * bar a compact bar (back · title · actions) fades in and stays. Shrinking the header itself
 * instead would shift the page under your finger as it collapses.
 */
export function PageHeader({
  title,
  subtitle,
  actions,
  back,
  backTrailing,
  below,
  bar,
  barTrailing,
  inlineActions,
  fitTitle,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  /** Rendered once, and moved into whichever bar is showing — so a button with its own state (an open sheet) keeps it. */
  actions?: ReactNode;
  /** iOS-style back link above the title. */
  back?: { to: string; label: string };
  /** At the right end of the back link's line, and the end of the compact bar — a page's own settings, say. */
  backTrailing?: ReactNode;
  /** A full-width line under the title, for what a subtitle's width can't hold. */
  below?: ReactNode;
  /** What the compact bar shows in place of the title — a list page's filters, so they stay to hand. */
  bar?: ReactNode;
  /** In the compact bar only, before the actions. */
  barTrailing?: ReactNode;
  /** The actions stay beside the title, at its top, rather than wrapping under it on a narrow screen. */
  inlineActions?: boolean;
  /** The title kept to one line: made smaller to fit, rather than wrapping. */
  fitTitle?: boolean;
}) {
  const ref = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  useFitLine(titleRef, Boolean(fitTitle));
  const [stuck, setStuck] = useState(false);
  // A bar you're typing in stays put, even if the results shrink and scroll the title back.
  const [focused, setFocused] = useState(false);
  const shown = stuck || focused;
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([entry]) => setStuck(!entry!.isIntersecting), {
      rootMargin: `-${TOP_BAR_PX}px 0px 0px 0px`,
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // The actions live in one element, portalled into it once, which moves between the two bars:
  // React keeps one copy of them, rather than two with the hidden one inert.
  const [host] = useState(() => document.createElement("div"));
  const bigSlot = useRef<HTMLDivElement>(null);
  const barSlot = useRef<HTMLDivElement>(null);
  const hasActions = actions != null && actions !== false;
  useLayoutEffect(() => {
    if (!hasActions) return;
    host.className = "flex items-center gap-2";
    const slot = shown ? barSlot.current : bigSlot.current;
    if (slot && host.parentElement !== slot) slot.appendChild(host);
  }, [host, shown, hasActions]);
  useEffect(() => () => host.remove(), [host]);

  return (
    <>
      <header ref={ref} className="space-y-1">
        {backTrailing ? (
          <div className="flex items-center justify-between gap-3">
            {back ? <BackLink {...back} /> : <span />}
            {backTrailing}
          </div>
        ) : (
          back && <BackLink {...back} />
        )}
        <div className={cn("flex justify-between gap-3", inlineActions ? "items-start" : "flex-wrap items-end")}>
          <div className={cn("min-w-0", inlineActions && "flex-1")}>
            <h1
              ref={titleRef}
              className={cn("text-[28px] font-bold leading-tight tracking-tight sm:text-[32px]", fitTitle && "overflow-hidden text-ellipsis whitespace-nowrap")}
            >
              {title}
            </h1>
            {subtitle && <p className="mt-0.5 text-[15px] text-slate-500 dark:text-slate-400">{subtitle}</p>}
          </div>
          {hasActions && <div ref={bigSlot} className="flex flex-none items-center gap-2" />}
        </div>
        {below}
      </header>

      {/* Zero-height sticky anchor; the bar hangs off it over the content. */}
      <div className="sticky top-12 z-[5] -mx-4 !mt-0 h-0 sm:-mx-6" aria-hidden={!shown}>
        <div
          // Hidden, it's out of the tab order too — not a row of invisible controls.
          {...inertProps(!shown)}
          // Typing pins it; tabbing on from the field to the bar's other controls keeps it pinned
          // (unpinned, it would go inert under the focused control).
          onFocus={(e) => {
            const typing = e.target instanceof HTMLInputElement;
            setFocused((pinned) => pinned || typing);
          }}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false);
          }}
          className={cn(
            "glass absolute inset-x-0 top-0 flex h-12 items-center gap-3 border-b px-4 transition duration-200 sm:px-6",
            shown ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-1 opacity-0",
          )}
        >
          {back && <BackLink {...back} compact />}
          {bar ? (
            <div className="flex min-w-0 flex-1 items-center gap-2">{bar}</div>
          ) : (
            <div className="min-w-0 flex-1 truncate text-[17px] font-semibold tracking-tight">{title}</div>
          )}
          {barTrailing && <div className="flex flex-none items-center gap-2">{barTrailing}</div>}
          {hasActions && <div ref={barSlot} className="flex flex-none items-center gap-2" />}
          {backTrailing && <div className="flex flex-none items-center">{backTrailing}</div>}
        </div>
      </div>
      {hasActions && createPortal(actions, host)}
    </>
  );
}

function BackLink({ to, label, compact }: { to: string; label: string; compact?: boolean }) {
  return (
    <Link
      to={to}
      className={cn(
        "-ml-1 inline-flex flex-none items-center gap-0.5 text-[15px] font-medium text-brand-500 transition hover:text-brand-600",
        compact && "max-w-[40%]",
      )}
    >
      <ChevronLeft className="h-[18px] w-[18px] flex-none" />
      <span className={cn("truncate", compact && "max-sm:sr-only")}>{label}</span>
    </Link>
  );
}

/**
 * The kit's Button as a link: its classes on a router <Link> (`to`, a page of the app) or an <a>
 * (`href`, a page elsewhere, opened in a new tab: http and https only — anything else renders
 * nothing). One tab stop, not a <button> inside an <a>.
 */
export function LinkButton({
  to,
  href,
  variant = "primary",
  size = "md",
  className,
  children,
  ...rest
}: {
  to?: string;
  href?: string | null;
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md";
  className?: string;
  children: ReactNode;
} & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href" | "className" | "children">) {
  const cls = buttonClassName({ variant, size, className });
  if (to) {
    return (
      <Link to={to} className={cls} {...rest}>
        {children}
      </Link>
    );
  }
  const link = safeHref(href);
  if (!link) return null;
  return (
    <a href={link} target="_blank" rel="noopener noreferrer" className={cls} {...rest}>
      {children}
    </a>
  );
}
