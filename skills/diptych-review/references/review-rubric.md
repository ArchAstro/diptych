# Diptych Review Rubric (P0–P3)

## Severity Definitions
- **P0 (Blocker)**: Prevents completing a task, causes horizontal scroll at 320px, fails critical contrast (text unreadable), traps keyboard focus, or crashes.
- **P1 (Major)**: Violates WCAG 2.2 AA (contrast, ARIA widget keyboard contract, focus management, target size, reduced motion), drops user data/filters, or leaves async errors stuck.
- **P2 (Moderate)**: Causes sticky hover on touch, layout shift on state/modal change, obscured focus behind sticky bars, stale document titles, or broken Back scroll restoration.
- **P3 (Polish)**: Copy hygiene, minor concentric radius mismatch, missing `type="button"`, un-themed `caret-color`/`theme-color`.

## Domain Checklists

### Color & Contrast
- Body text `≥ 4.5:1` on every surface it appears on (including sunken/tinted surfaces).
- UI boundaries (`--line-strong`, input borders, focus rings) `≥ 3:1`.
- Dark mode & `@media (color-gamut: p3)` overrides never clobber each other.
- No color-only status indicators (must pair with glyph/icon + text).

### Typography & Stability
- Fluid/responsive type uses `rem` intercepts so 200% browser zoom works.
- Body measure `65–75ch`; headings use `text-wrap: balance`; paragraphs use `text-wrap: pretty`.
- Swapping text (button states, counters, live status) reserves the longest variant (`grid-area: 1/1` + `visibility: hidden` + `aria-hidden`).
- Counters and numeric columns use `font-variant-numeric: tabular-nums`.
- Metric-matched `@font-face` fallbacks declared for web fonts.

### Layout, Spacing & Mobile
- `scrollWidth <= clientWidth` at `320px` on every route (grids use `minmax(min(X, 100%), 1fr)`, grid/flex children have `min-width: 0`).
- Safe-area insets applied on page gutters and fixed bottom bars (`env(safe-area-inset-*)`).
- Touch targets `≥ 44×44px` inside `@media (pointer: coarse)`.
- Every `:hover` rule gated inside `@media (hover: hover) and (pointer: fine)`.
- Inputs `≥ 16px` font size on mobile; `touch-action: manipulation` on controls.
- `html { scrollbar-gutter: stable; scroll-padding-block: 72px 96px; }`.

### Accessibility & Keyboard
- `:focus-visible` ring visible everywhere, `border-radius: inherit`, `@media (forced-colors: active)` fallback.
- Skip link targets `<main id="main" tabIndex={-1}>`; client-side navigation moves focus on `PUSH`.
- `role="tablist"` / `role="radiogroup"` implement roving `tabIndex` + arrow keys.
- `role="combobox"` has accessible label, `aria-autocomplete="list"`, `aria-controls`, `aria-activedescendant`, and a polite live region for result count.
- Search results and navigation cards are real `<a href>` links.
- Decorative SVGs have `aria-hidden="true"`; external links announce `(opens in new tab)`.

### Motion & Perceived Speed
- `prefers-reduced-motion: reduce` disables transforms/scales/translates/infinite keyframes while keeping gentle opacity/color fades (`120ms`).
- JS `scrollIntoView` checks `matchMedia('(prefers-reduced-motion: reduce)')`.
- `box-shadow` is never animated directly (fade a `::after` pseudo-element instead).
- Theme toggles suppress transitions for 1 frame.
- Back navigation (`POP`) restores scroll position; filter state lives in the URL.
