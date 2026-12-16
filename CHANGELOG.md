# Changelog

@aaarianme/ui's versions: a minor for something new, a patch for a fix, a major when an app has to
change to keep working. A tag of the version publishes it (README, "Changing it").

## 1.4.0 — 2026-12-15

- **Budget in the app drawer**: `budget`, at budget.aaarian.me, the fifth of the Apps row, so it
  starts a line of its own under ACO — its tile the winged banknote on white
  (aaarian.me/assets/budget-tile.png), the Wallet glyph on its purple (`#A15CE0`) the fallback. The
  bundled catalog matches auth.aaarian.me/services.json again.

## 1.3.0 — 2026-12-10

- **MCP Manager in the app drawer**: `mcp`, at mcp.aaarian.me, the fourth of the second row (under
  Tix) — its tile is its connected-node ring on its tan (`#DDAE7E`,
  aaarian.me/assets/mcp-tile.png), the Cable glyph its fallback. The bundled catalog matches
  auth.aaarian.me/services.json again.

## 1.2.0 — 2026-12-08

The pieces every app kept its own copy of, from Scouter's (the newest), so an app imports them
instead:

- **Lists**: `Group`, a titled card of rows with its fine print under it, and `InfoTip`, an (i)
  that explains on hover; in `@aaarianme/ui/router`, `Row` and `SubRow`. A `Row` is a link (`to`,
  `href`), a button (`onClick`) or neither; `controls` puts controls of its own (a Switch, a ⋯ menu)
  beside a row that's a link or a button, not inside it, so tapping one doesn't open the row; it
  takes `onContextMenu`, and `wrap` lets its subtitle run onto more lines.
- **Page header** (router): `PageHeader` — the large title that gives way to a compact bar once it's
  scrolled under the top bar, with a back link, actions and a sticky bar of its own (`bar`,
  `barTrailing`); `inlineActions` keeps actions beside a long title, and `fitTitle` shrinks a title
  to one line. `useResultsTop` and `STUCK_HEADER_PX` bring a list's results back up under it.
- **Figures**: `Metric` and `MetricStrip` (two to six to a row, values in tabular figures;
  `compact`, a smaller strip; a cell with `onClick` is a filter, `active` while on; an app's own
  colour through `toneClassName`), and `StatusDot`.
- **Forms**: `NumberField` (now with `max` and `className`) and `SaveBar`, the bar that floats up
  while a form has unsaved changes.
- **Imagery**: `FallbackImg` (each URL tried in turn, as a `Thumb` does, then the fallback) and
  `IconTile`, a glyph on a coloured tile (`TILE_TONES`, or `toneClassName`).
- **Links** (router): `LinkButton`, a link that looks like a `Button`; `buttonClassName` gives a
  Button's classes to anything else.
- **Tokens**: `HAIRLINE`, `ROW_HOVER`, `FOCUS_RING`, `DOT`.
- **Helpers**: `safeHref` (a URL only when it's a web page, so a link read off a scraped page can't
  run script) and `inertProps` (a hidden part of the page out of reach, React 18's way).
- **`Modal`'s `bodyClassName`**, for a dialog whose content brings its own padding (`p-0`): a sheet
  of grouped lists on grey reaches its edges without negative margins that know the Modal's.
- **react-router 7**: `@aaarianme/ui/router` takes `react-router-dom` 6.28 or 7.

## 1.1.0 — 2026-10-27

- **`Modal` size `5xl`**: 80rem, for a dialog that's a workspace of its own (Inventory's StockX
  Automations: its automations listed on the left, the one picked beside them).

## 1.0.0 — 2026-10-25

The kit as its own package, in place of the files `sync-ui.sh` copied into each app — the newest,
most complete version of each piece, from whichever app had it:

- **Scouter's** kit as the base: `ui`, `overlays` (stacked dialogs: Esc closes the top one, focus
  moves in and back), the `Picker` dropdown, `ContextMenu` (separators, toggles, `MoreMenu`),
  Settings, the app switcher, `useUrlState`, the time zone.
- **Inventory's** segmented control (`Tabs` "native": a raised thumb that slides to the chosen
  segment, dividers between the others, a tab's own colour), its badge colours (navy, forest,
  black, orange, rust), `SearchInput`'s `inputRef`, a table row's right-click (`Tr`'s
  `onContextMenu`), and its `DatePicker` (Tix's too).
- **ACO's** keyboard focus rings on switches, a dialog's close button and a toast's dismiss.
- One width scale for `Modal`: sm 24rem, md 32rem, lg 42rem, xl 48rem, 2xl 56rem, 3xl 64rem, 4xl
  72rem — where Tix, ACO and Inventory each had an "xl" of their own.
- `configureUi` for what differs between apps: `Tabs`' default look, the ⋯/⋮ menu icon, a
  `Thumb`'s fallback glyph and photo fallbacks, a primary `Button`'s extra classes.
- The Tailwind preset (`@aaarianme/ui/tailwind`) and the kit's CSS classes (`@aaarianme/ui/kit.css`).
