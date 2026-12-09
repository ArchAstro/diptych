# Craft Floor (non-negotiable mechanics)

Load this immediately before any UI edit. Taste is open; these mechanics are not.

## 1. Layout & Viewport Stability
- **Zero horizontal overflow at 320px, in the page and in every scroll container** — Use `minmax(min(300px, 100%), 1fr)` on grids, `minmax(0, 1fr)` columns and `min-width: 0` on flex/grid children inside narrow panels, ellipsis on long chips and titles, and `overflow-wrap: anywhere` on long strings/URLs. Check each `overflow: auto | scroll | hidden` element's `scrollWidth <= clientWidth`, not only the document's.
- **Stable text metrics** — Text that swaps in place (button labels, status lines, counters) must reserve the longest variant (`grid-area: 1/1` with inactive variants `visibility: hidden` + `aria-hidden="true"`) so nothing shifts.
- **Tabular numerals** — Apply `font-variant-numeric: tabular-nums` to all counters, timers, table numbers, and live metrics.
- **Stable scrollbar gutter** — Set `html { scrollbar-gutter: stable; }` so modals and dynamic content never shift the page horizontally.
- **Real viewport height** — Use `100dvh` (not `100vh`) for full-height shells and drawers; combine padding with `env(safe-area-inset-*)`.
- **Concentric radii** — `inner-radius = outer-radius - padding`. Never nest equal radii.
- **No weight change on hover/selection** — Changing `font-weight` causes reflow jitter; change color or add an indicator instead.

## 2. Accessibility & Keyboard
- **Contrast (WCAG 2.2 AA)** — Body text `≥ 4.5:1` (target `7:1+`), large text & UI boundaries (inputs, borders, icons) `≥ 3:1`. Check light, dark, and P3 gamut overrides.
- **Never color alone** — Every status or Don't/Do indicator pairs color with shape/glyph (`✕`/`✓`) and text.
- **Visible focus** — `:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; border-radius: inherit; }` plus `@media (forced-colors: active) { :focus-visible { outline-color: Highlight; } }`. Never `outline: none` without a replacement.
- **Focus not obscured (WCAG 2.4.11)** — Set `scroll-padding-block` to clear sticky headers and fixed bottom bars.
- **Real links for navigation** — Use `<a href>` (never `<div onClick>`) so ⌘-click, middle-click, and copy-link work.
- **Focus management** — Move focus on route change; trap focus in modals and return it to the trigger on close (unless navigating away); after deleting a list item, focus the next (or previous) item; after a failed submit, focus the first error.
- **Accessible names & live regions** — Every icon-only button has an accessible name; every decorative SVG has `aria-hidden="true"`; async status updates and search result counts announce via `role="status" aria-live="polite"`.
- **Complete ARIA widget patterns** — `tablist`/`tab`, `radiogroup`/`radio`, and `combobox`/`listbox` must implement roving `tabIndex`, arrow keys, and `aria-controls`/`aria-activedescendant`.

## 3. Touch & Mobile Web
- **Targets** — `≥ 44×44px` on coarse pointers (`@media (pointer: coarse)`), `≥ 24×24px` minimum everywhere. Expand small icon hit areas with `::after { inset: -6px }`.
- **Touch-safe hover** — Wrap every `:hover` rule in `@media (hover: hover) and (pointer: fine)` to prevent sticky hover on touchscreens.
- **Fast tap** — Set `touch-action: manipulation` on interactive controls.
- **No iOS input zoom** — Form inputs must be `≥ 16px` font size on mobile viewports.
- **Never block paste or pinch-zoom** — Never `onPaste={e => e.preventDefault()}` or `maximum-scale=1`.

## 4. Motion & Perceived Speed
- **GPU-only properties** — Animate `transform` and `opacity`; never animate `box-shadow`, `width`, `height`, or `top/left`.
- **Frequency budget** — Never animate keyboard shortcuts or 100+/day actions (like ⌘K open/close).
- **Delayed spinners** — Show spinners only after `150–300ms` of wait, and keep them visible for at least `300–500ms` once shown.
- **Reduced motion** — Under `@media (prefers-reduced-motion: reduce)`, drop all `translate`, `scale`, `rotate`, and infinite keyframes; retain gentle `opacity`/`color` transitions (`120ms`). Also respect `prefers-reduced-motion` in JS `scrollIntoView`.
- **No theme-switch transition storm** — Suppress transitions for one frame when toggling light/dark theme.

## 5. Browser Surfaces & Hygiene
- Theme `color-scheme`, `<meta name="theme-color">` (synced on manual toggle), `::selection`, `caret-color`, and `accent-color`.
- Use `text-wrap: balance` on headings (`h1`–`h3`), `text-wrap: pretty` on paragraphs, curly quotes, `…` (single glyph), and `&nbsp;` before units (`10&nbsp;MB`).
- Always ship `type="button"` on non-submit `<button>` elements.
- Respect `@media (prefers-reduced-transparency: reduce)` on any translucent `backdrop-filter` bar.
