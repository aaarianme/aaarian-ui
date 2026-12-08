import { useId, useState, type ImgHTMLAttributes, type ReactNode } from "react";
import { Info, type LucideIcon } from "lucide-react";
import { cn } from "./cn";
import { uiConfig, type ThumbSrc } from "./config";
import { inertProps } from "./dom";
import { DOT, FOCUS_RING, HAIRLINE, TILE_TONES, type DotTone, type TileTone } from "./tokens";

// ===========================================================================
// The suite's building blocks: the inset grouped list (iOS Settings' Group of rows), icon tiles,
// a strip of figures, a status dot, and a settings form's number field and save bar. Row and
// PageHeader, which link with react-router, are in @aaarianme/ui/router.
// ===========================================================================

/** An (i) that explains on hover (or focus, or a tap), so a group's fine print doesn't sit under it. */
export function InfoTip({ children, label = "More about this" }: { children: ReactNode; label?: string }) {
  const id = useId();
  return (
    <span className="group/info relative inline-flex align-middle normal-case tracking-normal">
      <button
        type="button"
        aria-label={label}
        aria-describedby={id}
        className={cn("grid h-4 w-4 place-items-center rounded-full text-slate-400 transition hover:text-slate-600 dark:hover:text-slate-300", FOCUS_RING)}
      >
        <Info className="h-4 w-4" strokeWidth={2} />
      </button>
      <span
        id={id}
        role="tooltip"
        className="pointer-events-none invisible absolute -left-2 top-full z-30 mt-2 w-72 max-w-[80vw] rounded-xl bg-white p-3 text-left text-[13px] font-normal leading-relaxed text-slate-600 opacity-0 shadow-lg ring-1 ring-black/[0.08] transition group-focus-within/info:visible group-focus-within/info:opacity-100 group-hover/info:visible group-hover/info:opacity-100 dark:bg-[#2c2c2e] dark:text-slate-300 dark:ring-white/10"
      >
        {children}
      </span>
    </span>
  );
}

/** A titled card of rows, separated by hairlines, with its fine print under it. */
export function Group({
  title,
  action,
  footer,
  children,
  className,
  cardClassName,
}: {
  title?: ReactNode;
  /** At the right end of the title's line (a link, a small button). */
  action?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
  className?: string;
  /** Classes for the card itself, not the section around it. */
  cardClassName?: string;
}) {
  return (
    <section className={className}>
      {(title || action) && (
        <div className="mb-2 flex items-end justify-between gap-3 px-1">
          {title && <h2 className="text-[13px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">{title}</h2>}
          {action && <div className="flex flex-none">{action}</div>}
        </div>
      )}
      {/* clip, not hidden: it rounds the corners without becoming a scroll box, so a sticky
          header inside (a table's column titles) still sticks to the page or sheet. */}
      <div className={cn("card divide-y overflow-clip p-0", HAIRLINE, cardClassName)}>{children}</div>
      {footer && <p className="px-1 pt-2 text-xs leading-relaxed text-slate-400">{footer}</p>}
    </section>
  );
}

/**
 * An image that falls back: each URL tried in turn (configureUi's photoCandidates, as a Thumb),
 * and `fallback` once none loads. Without an alt it's a picture beside its name, so decorative.
 */
export function FallbackImg({
  src,
  fallback,
  alt = "",
  ...img
}: { src: ThumbSrc; fallback: ReactNode } & Omit<ImgHTMLAttributes<HTMLImageElement>, "src">) {
  const [failed, setFailed] = useState<string[]>([]);
  const current = uiConfig()
    .photoCandidates(src)
    .find((u) => !failed.includes(u));
  if (!current) return <>{fallback}</>;
  return <img key={current} src={current} alt={alt} {...img} onError={() => setFailed((f) => [...f, current])} />;
}

/**
 * A filled, rounded icon tile — the iOS Settings row glyph. Its corners scale with it (9px at 30).
 * With `imageUrl` it shows that mark instead (an app's own), falling back to the glyph if it
 * doesn't load. `toneClassName` is a fill of the app's own, in place of `tone`.
 */
export function IconTile({
  icon: Icon,
  tone = "brand",
  toneClassName,
  size = 30,
  imageUrl,
}: {
  icon: LucideIcon;
  tone?: TileTone;
  toneClassName?: string;
  size?: number;
  imageUrl?: string;
}) {
  const style = { width: size, height: size, borderRadius: Math.round(size * 0.3) };
  return (
    <FallbackImg
      src={imageUrl}
      alt=""
      className="flex-none bg-white object-cover shadow-sm ring-1 ring-black/[0.06]"
      style={style}
      fallback={
        <span className={cn("grid flex-none place-items-center shadow-sm", toneClassName ?? TILE_TONES[tone])} style={style}>
          <Icon style={{ width: size * 0.55, height: size * 0.55 }} strokeWidth={2.2} />
        </span>
      }
    />
  );
}

export interface Metric {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  tone?: "default" | "positive" | "warning" | "negative" | "brand";
  /** The value's colour of the app's own, in place of `tone`. */
  toneClassName?: string;
  /** A click shows what it counts (the list filtered to them); `active` while it does. */
  onClick?: () => void;
  active?: boolean;
}

const METRIC_TONE = {
  default: "text-slate-900 dark:text-white",
  positive: "text-emerald-600 dark:text-emerald-400",
  warning: "text-amber-600 dark:text-amber-400",
  negative: "text-rose-600 dark:text-rose-400",
  // The deep shade: an app's brand-500 can be too light to read on white (Proxies' lime).
  brand: "text-brand-700 dark:text-brand-300",
};

const CELL_LINE = "border-black/[0.06] dark:border-white/[0.07]";

/**
 * Several numbers in one card, separated by hairlines: two to a row on a phone; four in a row from
 * a laptop up; six in rows of three, then all six on a wide screen. `compact` is the smaller one,
 * over a list.
 */
export function MetricStrip({ items, className, compact }: { items: Metric[]; className?: string; compact?: boolean }) {
  const six = items.length === 6;
  const four = items.length >= 4 && !six;
  return (
    <div
      className={cn(
        "card grid overflow-hidden p-0",
        six ? "grid-cols-2 sm:grid-cols-3 xl:grid-cols-6" : four ? "grid-cols-2 lg:grid-cols-4" : items.length === 3 ? "grid-cols-3" : "grid-cols-2",
        className,
      )}
    >
      {items.map((m, i) => {
        const Cell = m.onClick ? "button" : "div";
        return (
          <Cell
            key={m.label}
            {...(m.onClick ? { type: "button" as const, onClick: m.onClick, "aria-pressed": Boolean(m.active) } : {})}
            className={cn(
              "min-w-0",
              compact ? "px-3.5 py-2.5 sm:px-4" : "px-4 py-3.5 sm:px-5 sm:py-4",
              m.onClick &&
                "text-left transition hover:bg-slate-500/[0.05] focus-visible:bg-slate-500/[0.06] focus-visible:outline-none dark:hover:bg-white/[0.04] dark:focus-visible:bg-white/[0.05]",
              m.active && "bg-brand-500/[0.07] hover:bg-brand-500/[0.1] dark:bg-brand-500/[0.12] dark:hover:bg-brand-500/[0.16]",
              // Hairlines between cells: on the left of all but a row's first, above every row but the first.
              i > 0 && cn("border-l", CELL_LINE),
              four && i % 2 === 0 && "max-lg:border-l-0",
              four && i >= 2 && cn("max-lg:border-t", CELL_LINE),
              six && i % 2 === 0 && "max-sm:border-l-0",
              six && i % 3 === 0 && "sm:max-xl:border-l-0",
              six && i >= 2 && cn("max-sm:border-t", CELL_LINE),
              six && i >= 3 && cn("sm:max-xl:border-t", CELL_LINE),
            )}
          >
            <div className={cn("truncate font-medium text-slate-500 dark:text-slate-400", compact ? "text-xs" : "text-[13px]")}>{m.label}</div>
            <div
              className={cn(
                "mt-0.5 truncate font-semibold tabular-nums tracking-tight",
                compact ? "text-lg leading-6" : "text-[22px] sm:text-2xl",
                m.toneClassName ?? METRIC_TONE[m.tone ?? "default"],
              )}
            >
              {m.value}
            </div>
            {/* Six to a row leaves a narrow cell: its small print runs onto a second line rather than being cut. */}
            {m.hint && <div className={cn("text-xs text-slate-400", six ? "line-clamp-2" : "truncate")}>{m.hint}</div>}
          </Cell>
        );
      })}
    </div>
  );
}

/** A small coloured dot for a status; `pulse` while it's under way. */
export function StatusDot({ tone, pulse }: { tone: DotTone; pulse?: boolean }) {
  return (
    <span className="relative inline-flex h-2 w-2 flex-none">
      {pulse && <span className={cn("absolute inset-0 animate-ping rounded-full opacity-60", DOT[tone])} />}
      <span className={cn("relative h-2 w-2 rounded-full", DOT[tone])} />
    </span>
  );
}

/** A floating bar that appears only while a form has unsaved changes. */
export function SaveBar({
  dirty,
  saving,
  onSave,
  onReset,
  label = "Unsaved changes",
}: {
  dirty: boolean;
  saving?: boolean;
  onSave: () => void;
  onReset: () => void;
  label?: string;
}) {
  return (
    <div
      className={cn(
        "pointer-events-none fixed inset-x-0 bottom-4 z-20 flex justify-center px-4 transition duration-200",
        dirty ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0",
      )}
      aria-hidden={!dirty}
      // Hidden, it's out of the way entirely: no invisible pill catching clicks meant for the page
      // under it, and no buttons to tab onto.
      {...inertProps(!dirty)}
    >
      <div className={cn("glass flex items-center gap-3 rounded-full border py-1.5 pl-4 pr-1.5 shadow-lg", dirty && "pointer-events-auto")}>
        <span className="text-sm font-medium text-slate-600 dark:text-slate-300">{label}</span>
        <button
          type="button"
          onClick={onReset}
          disabled={!dirty}
          className="rounded-full px-3 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-slate-500/10 dark:text-slate-300"
        >
          Revert
        </button>
        <button
          type="button"
          onClick={onSave}
          disabled={!dirty || saving}
          className="rounded-full bg-brand-500 px-4 py-1.5 text-sm font-medium text-white shadow-sm transition hover:bg-brand-600 active:scale-[0.97] disabled:opacity-60"
        >
          {saving ? "Saving…" : "Save"}
        </button>
      </div>
    </div>
  );
}

/**
 * A compact number input for the right side of a settings row. Takes and returns the raw string,
 * so "" can mean "use the default": a controlled number input can't tell an empty field from zero.
 */
export function NumberField({
  value,
  onChange,
  placeholder,
  prefix,
  suffix,
  step = "any",
  min = 0,
  max,
  ariaLabel,
  invalid,
  className,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  prefix?: string;
  suffix?: string;
  step?: number | "any";
  min?: number;
  max?: number;
  ariaLabel?: string;
  /** What's typed isn't a number it can save: outlined, and said to a screen reader. */
  invalid?: boolean;
  /** Classes for the input (its width: w-[5.5rem] unless said). */
  className?: string;
}) {
  return (
    <div className="flex items-center gap-1.5">
      {prefix && <span className="text-[15px] text-slate-400">{prefix}</span>}
      <input
        type="number"
        inputMode="decimal"
        step={step}
        min={min}
        max={max}
        value={value}
        placeholder={placeholder}
        aria-label={ariaLabel}
        aria-invalid={invalid || undefined}
        onChange={(e) => onChange(e.target.value)}
        className={cn(
          "input w-[5.5rem] py-1.5 text-right tabular-nums [appearance:textfield] placeholder:text-slate-400 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none",
          invalid && "ring-2 ring-rose-500/60",
          className,
        )}
      />
      {suffix && <span className="w-4 text-[15px] text-slate-400">{suffix}</span>}
    </div>
  );
}
