# The Award-Caliber Craft Bar (Soleio / rsms Standard)

Use this rubric in **Phase 2** (evaluating concepts), **Phase 4** (verifying every ticket), and **Ticket 98** (the subtractive pass). Passing WCAG and avoiding 320px overflow is the *floor*; this is the *ceiling*.

## 1. Five Principles of Award-Caliber Interface Design

1. **Radical Reduction (Soleio)**
   - Every pixel must earn its rent. If a border, eyebrow, pill, icon, or helper sentence can be deleted without hurting comprehension, delete it.
   - One primary idea per viewport. Secondary controls stay quiet until summoned.
   - Replace chrome with content: show the real artifact, data, or interactive tool immediately instead of wrapping it in marketing scaffolding.

2. **Typographic Architecture (rsms)**
   - Typography *is* the layout. Before adding a box or background fill, try solving the grouping with size, weight, ink opacity, and whitespace alone.
   - Optical alignment over mathematical bounding boxes: hang punctuation, align baselines across columns, nudge icons optically inside buttons.
   - Crisp tracking discipline: slightly tight display (`-0.02em`), neutral body (`0`), tracked micro-labels (`+0.06em`), and `tabular-nums` on every counter/table/timestamp.

3. **Material Honesty & Quiet Neutrals**
   - Let warm or cool tinted paper/slate neutrals carry **90%+** of the interface.
   - Spend **one** intentional accent color — and spend it sparingly so it still means something.
   - Declare elevation once: a hairline border *or* a soft layered shadow *or* a surface step, never all three stacked together.

4. **Physical, Instant Feel**
   - Immediate tactile response (`< 100ms`), subtle press feedback (`scale(0.97–0.98)`), zero gratuitous animation on frequent actions (`⌘K`, tab switches, list selection).
   - Zero layout shift on state changes, font load, or text swaps (`grid-area: 1/1` reserved width/height, `scrollbar-gutter: stable`, metric-matched `@font-face` fallbacks).

5. **Subject-Specific Identity (Anti-Template)**
   - Fail the **Competitor Swap Test**? Reject the concept. If you could swap the logo and copy for any generic AI startup and the layout still "fits", the direction is too timid.
   - Every site earns **one signature element** — a bespoke interactive specimen, a distinctive editorial grid, a tactile tool — while keeping standard UI controls (inputs, menus, links, scrollbars) effortlessly familiar.

## 2. The Subtractive Pass Checklist (Ticket `98-subtractive-pass`)

Before running the final `diptych-review`, walk every route in the browser at `1440px` and `320px` and answer:

Each removal is a **visible element on a named route**, logged as `route · element · before crop · after crop`. Dead code, unused CSS and refactors are worth doing but do not count toward "≥ 1 per screen".

- [ ] **Remove one box**: Find at least one card/container per screen that can become open whitespace + a single `1px` hairline rule.
- [ ] **Remove one label**: Cut redundant eyebrows, "Welcome to...", or labels that repeat the heading 12px below.
- [ ] **Remove one competing accent**: Verify only one primary action per viewport claims the accent color. Status pills, badges and idle indicators never use the solid accent.
- [ ] **Hunt legacy color**: Screenshot the densest surface and list every hue that is not in the token contract (old message bubbles, info banners, third-party widgets). Each one is migrated or justified.
- [ ] **Check alignment edges**: Trace vertical alignment lines down the page — do left edges snap to a small, disciplined set of grid rails?
- [ ] **Check worst-case copy**: Test long titles, empty states, and 0-result filters — does the elegance hold up when the data isn't curated?
- [ ] **Check first 3 seconds**: Does the page feel calm, confident, and unmistakably made by a human who cared?
