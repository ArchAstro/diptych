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

### Overlap, Crowding & Chrome (measured, not eyeballed)
- No two interactive elements' rects intersect unless one contains the other; no control's center is covered by another element (`scripts/probes.mjs` → `no_overlap`). **P0** when it hides or blocks a control.
- No header/nav/toolbar children overlap; no title or label is clipped to fewer than ~12 visible characters (`nav_collision`). Check `320`, `390`, `768`, `1024`, `1280`, `1440`.
- A crowded bar is fixed by moving items out (utility links into the account menu, labels to icons with tooltips when tight), not by `overflow: hidden` or a one-off breakpoint.
- Fixed + sticky chrome ≤ 30% of viewport height on phones, ≤ 20% on desktop, summed over every fixed/sticky element found by computed style.
- The route's primary action (composer, New, Approve) is in the viewport without scrolling and not covered by a bar or floating button.
- Floating launchers (chat, assistant, feedback) never cover list content or the bottom bar's last tab.

### Redundancy & Hidden Actions
- One item, one place: the same question, status or count shown as an inline marker **and** a summary pill **and** a side panel is a **P2**; name the home and remove the rest.
- An action the user is being asked to take (answer, approve, reply) is never collapsed by default to save height.
- Used destinations are not buried: anything with meaningful user-time keeps a visible one-tap path, not ⌘K-only or menu-only.
- Destructive or exit actions (Sign out, Delete) never sit above the page's content on mobile.

### Palette Integrity
- Every hue on the densest screen is in the token contract. Legacy message bubbles, info banners and third-party widgets in an old hue are **P2** each.
- The solid accent is spent on the single primary action per viewport; status pills, idle indicators and badges do not use it.

### Evidence & Shipping Hygiene (PR and verification reviews)
- Proof is captured at or after the last structural commit; stale screenshots or live runs → **BLOCK** until re-run.
- Verification scripts contain no checks that cannot fail (constants, catch-all selectors, hand-picked chrome lists).
- At least one real-backend run on the head commit; console errors explained.
- Remote CI on the head SHA is green, including e2e; tests were not edited to route around a regression.
- Fixture/mock backends and debug query params are excluded from production builds (**P0** if reachable in production); fixture identities are invented.
- Tickets or checks marked "verified" by the same agent that wrote the code are reported as self-verified.
