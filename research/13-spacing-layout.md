# 13 — Spacing, Margins, Padding & Layout (complex multi-user web apps)

> Scope: desktop + mobile web for dense, collaborative tools (dashboards, tables, editors, inboxes).
> Builds on [07-visual-design.md §2](./07-visual-design.md) (scale basics, Every Layout list, M3 classes, one-left-edge rule). This file goes deeper and does **not** repeat those basics.
> Principles referenced: `gestalt-proximity`, `consistency-standards`, `fitts-law`, plus new ids in [principles-spacing.json](./principles-spacing.json).
> Scenarios: [scenarios/spacing.json](./scenarios/spacing.json).

---

## 0. TL;DR (the 15 rules)

1. **Pick one scale, ban everything else.** 4px base: `0 2 4 6 8 12 16 20 24 32 40 48 64 80 96`. Off-scale values (13, 15, 22, 27) are lint errors.
2. **Adjacent steps differ by about 25% or more** above 16px. Below 16, 4px steps are fine because 4→8 is already +100%.
3. **Internal ≤ external.** Space inside a group must be smaller than the space around it. Ratio target is **≥ 1.5×**, and 2× reads instantly.
4. **Components own padding. Layouts own gap.** A component never sets an outside `margin`. Parents space children with `gap` or the Stack/owl selector.
5. **Start too loose, then tighten.** It's easier to remove space than to find room in a cramped layout (Refactoring UI).
6. **Don't fill the screen.** Cap readable content at about 60–75ch (≈ 640–760px at 16px). Cap app content at 1200–1440px, but let data grids go full width.
7. **Page margins are per breakpoint, not per page:** 16px under 600, 24px from 600 to 1239, 32px from 1240 up. Every page uses the same values.
8. **Density is a mode, not a per-screen whim.** Ship at most 3 densities (compact, default, comfortable). Change padding and row height, never font size or touch targets below 24px.
9. **Touch ≠ pointer.** Touch targets are 44–48px. Pointer targets can be 24–32px. Use `@media (pointer: coarse)` to bump the hit area, not just the look.
10. **Nested radius:** `inner = outer − padding`, clamped at ≥ 0. Same radius on both looks wrong.
11. **Optical > geometric.** Trim text with `text-box: trim-both cap alphabetic`, and give the icon side of a button about 4px less padding. Nudge play icons +1–2px.
12. **Few alignment lines.** Each region gets 1 left edge, 1 right edge, and a shared top line for side-by-side panels.
13. **Logical properties everywhere** (`margin-inline-start`, `padding-block`, `inset-inline-end`) so RTL is free.
14. **Fluid space with `clamp()`** for marketing and page-level gutters. Use fixed tokens inside components.
15. **Container queries** for component spacing and layout. Use viewport queries only for app-shell changes.

---

## 1. Spacing scales in the wild (verified values)

### 1.1 Comparison table

| System | Base | Tokens (px) | Notes |
|---|---|---|---|
| **IBM Carbon** | 8 (mini unit), 2 and 4 allowed | `01`=2, `02`=4, `03`=8, `04`=12, `05`=16, `06`=24, `07`=32, `08`=40, `09`=48, `10`=64, `11`=80, `12`=96, `13`=160 | The same scale is used inside components and between them. "Tokens don't change by screen size, but you may step down the scale at breakpoints." ([Carbon spacing](https://carbondesignsystem.com/elements/spacing/overview/)) |
| **Atlassian** | 8 (`space.100`) | `025`=2, `050`=4, `075`=6, `100`=8, `150`=12, `200`=16, `250`=20, `300`=24, `400`=32, `500`=40, `600`=48, `800`=64, `1000`=80; negatives −2…−32 | Three usage bands: **small 0–8** (icon↔text, badge, input padding, menu offset), **medium 12–24** (button padding, card internals), **large 32–80** (page sections). Use the Bleed primitive before negative tokens. ([Atlassian spacing](https://atlassian.design/foundations/spacing)) |
| **Shopify Polaris** | 4 (`space-100`=4) | `space-400`=16 … names are ×4 multipliers | Semantic aliases: `space-card-padding` → `space-400` (16), `space-table-cell-padding` → `space-150` (6). The new design language moved content padding from `space-500` to `space-400`, which is a densification. ([Polaris tokens](https://polaris-react.shopify.com/tokens/space)) |
| **Refactoring UI** | 16 (1rem) | 4, 8, 12, 16, 24, 32, 48, 64, 96, 128, 192, 384, 512, 640, 768 | "No two values closer than about 25%." Think in ratios, not multiples. ([RUI notes](https://rjseymour66.github.io/webdev/refactoring-ui/)) |
| **Material 3** | 4dp baseline / 8dp grid | Margins 16 (compact) and 24 (medium+). Density step = −4dp | ([M3 spacing](https://m3.material.io/foundations/layout/understanding-layout/spacing)) |
| **Utopia (fluid)** | 18→20px over a 360→1240 viewport | 3xs 5, 2xs 9–10, xs 14–15, s 18–20, m 27–30, l 36–40, xl 54–60, 2xl 72–80, 3xl 108–120 | Multipliers 0.25/0.5/0.75/1/1.5/2/3/4/6. "Space pairs" such as `s-l` (18→40) for dramatic gutters. ([Utopia space](https://utopia.fyi/space/calculator/)) |

**Takeaway:** every mature system converges on **2, 4, 8, 12, 16, 24, 32, 40/48, 64, 80/96**. The 6 (Atlassian, Polaris) and 20 (Atlassian) values exist for dense UI internals. Treat them as "component-only" tokens.

### 1.2 Why 8 (and when 4)
- 8 divides most common screen dimensions and scales cleanly to @1.5x, @2x, and @3x without half-pixels ([Spec.fm 8pt grid](https://spec.fm/specifics/8-pt-grid)).
- **Hard grid** (every element sits in 8pt bricks, Material style) vs **soft grid** (only measure the 8pt gaps between elements, iOS style). The web is effectively a soft grid because CSS boxes don't snap. Enforce it through tokens, not visible overlays.
- **4pt for type and icon internals:** line-heights (20, 24, 28), icon gaps (4, 6), and badge padding (2×6). Use 8 multiples for everything structural.
- Odd viewport widths (375, 390): keep margins fixed and let the content block absorb the remainder.

### 1.3 Naming tokens: t-shirt vs numeric vs semantic
| Style | Example | Pro | Con |
|---|---|---|---|
| Numeric ×base | `space-400` (=16) | Ordered, insertable (`space-150`) | Abstract |
| T-shirt | `--space-m` | Memorable, fluid-friendly (Utopia) | Hard to insert between sizes |
| Semantic alias | `space-card-padding`, `space-table-cell-padding` | Can be retuned globally (density) | Too many aliases leads to sprawl |
**Recommendation:** numeric primitives plus **about 10 semantic aliases** for the things density modes change (`--pad-cell-y`, `--pad-card`, `--gap-form-field`, `--row-h`).

### 1.4 EightShapes spacing vocabulary ([Nathan Curtis, Space in Design Systems](https://eightshapes.com/articles/space-in-design-systems/))
1. **Inset:** equal padding on all sides (card: 16 all round).
2. **Squish inset:** vertical padding about half the horizontal. Used for buttons, pills, and tabs (8×16, 4×8).
3. **Stretch inset:** more vertical than horizontal. Used for text fields and textareas (12×8).
4. **Stack:** vertical gap between stacked items. Most UI scrolls vertically, so stack is the dominant relationship.
5. **Inline:** horizontal gap between siblings (tags, breadcrumbs, button groups).
6. **Grid:** gutters between columns.

---

## 2. Padding vs margin vs gap: who owns the space

### 2.1 The ownership rule
```
Component  → owns PADDING (inset)    → its own inside
Layout     → owns GAP (stack/inline) → between its children
Nobody     → owns MARGIN on the outside of a reusable component
```
- "Margin breaks component encapsulation. A well-built component should not affect anything outside itself." ([Max Stoiber, Margin considered harmful](https://mxstbr.com/thoughts/margin))
- Every Layout's Stack: "style the context, not the individual element(s)." The spacing comes from `.stack > * + * { margin-block-start: var(--space) }`. The first child gets none, so nothing is left over to double with container padding ([Every Layout Stack](https://every-layout.dev/layouts/stack/)).
- Counterpoint: gap lives on the parent, so it can't express "this one child needs extra space." Use a **split** (`margin-block-end: auto` on one child in a flex column) or a nested Stack with a different value ([blog.master.dev, Gap is the new margin](https://blog.master.dev/gap-is-the-new-margin/)). CSS-Tricks called the strict ban "a little dogmatic." The real issue is that a component doesn't know its context.

### 2.2 Margin-collapse traps ([Josh Comeau](https://www.joshwcomeau.com/css/rules-of-margin-collapse/))
1. Only **vertical** margins collapse, and only between **adjacent** siblings or parent and child.
2. The bigger margin wins: 24 + 16 → 24, not 40. Designers spec 40 and get 24.
3. A child's margin can **escape through the parent** when no padding or border separates them, so a card's internal heading margin pushes the card itself down. Fix with `display: flow-root` or padding.
4. **Flex and grid never collapse**, so the same component suddenly gets double spacing when its parent switches from block to flex. This is the classic "it looked fine on the other page" bug.
5. A 0 margin still collapses, so a child's margin can end up applied to the parent.
→ All of this goes away if components have no outside margin and parents use `gap`.

### 2.3 Layout algorithm awareness ([Josh Comeau, layout algorithms](https://www.joshwcomeau.com/css/understanding-layout-algorithms/))
- `width` is a hard constraint in Flow but a hypothetical size in Flex. The same "padding 16" card can be squeezed narrower in a flex row.
- **Mystery 4px under images** comes from inline baseline and descender space, not margin. Fix with `display:block`.
- **z-index works on flex and grid items without `position`.**

### 2.4 Every Layout primitives: concrete recipes ([every-layout.dev](https://every-layout.dev/))
| Primitive | Core CSS | Use in an app |
|---|---|---|
| **Stack** | `display:flex; flex-direction:column; gap:var(--s)` (or the owl) | Form fields, card bodies, sidebar sections |
| **Box** | `padding:var(--s); border:1px solid transparent` (keeps a box in forced-colors mode) | Cards, panels |
| **Center** | `box-sizing:content-box; max-inline-size:60ch; margin-inline:auto; padding-inline:var(--gutter)` | Settings pages, docs, long forms |
| **Cluster** | `display:flex; flex-wrap:wrap; gap:var(--s); align-items:center` | Toolbars, tag lists, filter chips |
| **Sidebar** | parent `flex-wrap:wrap; gap`; side `flex-basis:20rem; flex-grow:1`; main `flex-basis:0; flex-grow:999; min-inline-size:50%` | Inspector panels, settings nav. Stacks when main would be ≤ 50%, **no media query** ([Sidebar](https://every-layout.dev/layouts/sidebar/)) |
| **Switcher** | `flex-basis: calc((var(--measure) - 100%) * 999)` | KPI rows: 4-up → 1-up with no 2-up orphan |
| **Cover** | min-block-size 100vh, centered principal element | Empty states, auth pages |
| **Grid** | `repeat(auto-fit, minmax(min(16rem,100%),1fr))` | Card galleries, dashboards |
- **Axioms:** set **tolerances, not sizes** (`max-inline-size`, `min-inline-size`). Be "the browser's mentor, rather than its micro-manager." Write rules with an exception list, e.g. `* { max-inline-size: var(--measure) }` with exceptions for `html, body, div, main` ([Axioms](https://every-layout.dev/rudiments/axioms/)).

---

## 3. Internal ≤ external: proximity done precisely

### 3.1 The rule
For any group G with internal spacing `i` and spacing to neighbors `e`: **e ≥ 1.5·i** (preferably 2×). Typical ladders:

| Level | Example | Value |
|---|---|---|
| Glyph-level | icon ↔ label | 4–8 |
| Pair | label ↔ input, title ↔ meta | 4–8 |
| Item | field ↔ field, list item ↔ item | 16–24 |
| Group | fieldset ↔ fieldset, card ↔ card | 32–48 |
| Section | page section ↔ section | 48–80 |

- VS Code Settings: **8px** label→control and **24px** between settings (Refactoring UI, cited in [RUI notes](https://rjseymour66.github.io/webdev/refactoring-ui/)).
- **Headings:** space above is larger than space below, about 2–3:1 (e.g. 32 above, 12 below). Otherwise the heading belongs to nothing.
- **Lists:** gap between items must exceed the line-height inside an item, or multi-line items blur together.
- **Card padding ≥ gap between cards' children.** A card with 12px padding and 16px internal gaps reads as "content spilling out of the box." Use padding 16–24 with internal gaps 8–12.

### 3.2 Proximity beats other cues
- NN/g: proximity "can overpower competing visual cues such as similarity of color or shape." It also warns that grouping unrelated items camouflages them (CA.gov **Add** button lost among Next/Save/Cancel), and items too far apart get missed (Kayak's lone top-left **Skip**) ([NN/g proximity](https://www.nngroup.com/articles/gestalt-proximity/)).
- **Responsive regrouping bug:** when desktop side-by-side items stack on mobile, the spacing ladder can invert (TfL zone links). Re-check the internal ≤ external ladder at every breakpoint.

### 3.3 Toolbar grouping recipe
- Buttons within a group get a 4px gap (or 0 with a shared border). Groups are separated by 16–24px or a 1px × 20px divider with 8px on each side.
- Destructive actions sit in their own group, at least 16px away from frequent actions (`fitts-law`).

---

## 4. Page margins, gutters, max widths

### 4.1 Per-breakpoint page margins (consolidated)
| Width | Material 3 | IBM Carbon 2x | iOS | **Recommended web app** |
|---|---|---|---|---|
| < 600 | 16dp margin | sm 320: 4 col, 0 margin + 16 padding | 16pt (20pt larger phones) | **16px** (20px ≥ 390 wide is fine) + safe-area |
| 600–839 | 24dp | md 672: 8 col, 16 margin | — | **24px** |
| 840–1199 | 24dp | lg 1056: 16 col, 16 margin | readable guide | **24–32px** |
| 1200–1599 | 24dp | xlg 1312: 16 col | — | **32px** |
| ≥ 1600 | 24dp | max 1584: 16 col, 24 margin | — | **32–48px**, content capped |
- Carbon 2x grid: 8px mini unit, **32px gutter (16 + 16)**, 16px padding at all breakpoints ([Carbon 2x Grid](https://carbondesignsystem.com/elements/2x-grid/overview/)).
- M3 adaptive codelab: 12-column, **24dp** between header group and cards, **16dp** padding inside the detail pane, body text capped at **60 characters** ([Android codelab](https://developer.android.com/codelabs/adaptive-material-guidance)).
- **Pane spacer** between list and detail is commonly **24dp** in M3 implementations. Treat as unverified (no primary source fetched), but it is consistent with the margin values.

### 4.2 Max content width: "don't fill the screen"
| Content | Max width |
|---|---|
| Prose, settings forms, docs | **60–75ch ≈ 640–760px** (Every Layout axiom: never > 60ch) |
| Single-column form | 480–560px. Inputs sized to their expected content (zip 6ch, not 1100px) |
| App page with mixed cards | 1200–1440px, centered, with page margin outside |
| Data grids, boards, canvases | **Full width.** Width is the content's value (columns), so no cap |
| Modals | 400 / 560 / 720 / 960 (s/m/l/xl) |
- **`ch` is not "a character".** `1ch` is the advance width of the digit "0". In geometric or wide sans faces "0" is wider than the average letter, so `68ch` overshoots. Measured in Geist at 16px, `68ch` gave about 93 characters per line, while `34em` gave about 70. Calibrate the measure per typeface: render a paragraph, count characters per line, and set `max-inline-size` in `em` or `ch` to land at 60–75 (measured in this repo's `space-max-width` demo).
- Refactoring UI: give elements a `max-width` and let them shrink. Fixed-width things (sidebars 240–280px) stay fixed px, not %. Large elements should shrink faster than small ones on small screens ("relative sizing doesn't scale").
- Notion's editor uses about 80–96px horizontal padding on desktop as a luxury cue in a writing tool ([RUI notes](https://rjseymour66.github.io/webdev/refactoring-ui/)).

### 4.3 App shell dimensions (typical modern SaaS)
- Sidebar 240–280px expanded, 48–64px rail collapsed. Item height 28–32px (pointer) or 40–44px (touch). Item padding-inline 8–12px.
- Top bar 48–56px. Inspector or right panel 320–400px.
- Content padding inside panes 24–32px desktop, 16px mobile.
- Linear's redesign aimed to "reduce visual noise, maintain visual alignment, and increase the hierarchy and density of navigation elements." The team spent its effort "aligning labels, icons, and buttons, both vertically and horizontally in the sidebar and tabs," something "you'll feel after a few minutes of using the app." Layouts were tested "from very condensed to more spacious configurations" ([Linear](https://linear.app/now/how-we-redesigned-the-linear-ui)).

---

## 5. Grids: 12-col, CSS Grid, subgrid, container queries

### 5.1 When a column grid helps (and when it doesn't)
- Column grids (12 or 16 columns) are for **page composition**: dashboards, marketing, M3 list-detail (5/6/11-column panes).
- Inside components, **intrinsic layouts** (Sidebar, Switcher, auto-fit Grid) beat column math. Refactoring UI: grids are overrated for fixed things like sidebars.
- **Named template areas** for app shells:
```css
.shell { display:grid; grid-template: "nav top top" 56px "nav main side" 1fr / 256px 1fr 360px; }
```

### 5.2 Subgrid: card internals aligned across a row ([MDN Subgrid](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_grid_layout/Subgrid))
- `grid-template-rows: subgrid` on each card makes titles, bodies, and footers line up across siblings even when the titles wrap differently.
- Gaps are **inherited** from the parent and can be overridden. `row-gap:0` on the subgrid gives the gap back to the item.
- Baseline "widely available" since Sep 2023. No reason to use JS height-matching.
```css
.cards { display:grid; grid-template-columns:repeat(auto-fill,minmax(16rem,1fr)); gap:24px; }
.card  { display:grid; grid-row:span 3; grid-template-rows:subgrid; row-gap:8px; padding:16px; }
```

### 5.3 Container queries for spacing ([MDN container queries](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_containment/Container_size_and_style_queries))
- `container-type: inline-size` on the slot (sidebar, main, modal), then `@container (width >= 28rem) { .card { padding: 24px } }`.
- **Container units:** `padding-inline: clamp(12px, 4cqi, 32px)` scales padding with the slot, not the viewport. Ideal for cards that live in both a 320px panel and a 900px main area.
- Rule of thumb: **viewport media queries** only switch the shell (sidebar ↔ bottom tabs, margin 16 → 24 → 32). **Container queries** handle everything inside.

### 5.4 Narrow containers: let grid and flex items shrink ([CSS-Tricks: Preventing a grid blowout](https://css-tricks.com/preventing-a-grid-blowout/))
- Grid and flex items default to `min-width: auto`: an item will not shrink below its content's min-content width. One `nowrap` chip or long title inside a 340px panel makes the row wider than the panel, and the panel's own scroller grows a horizontal scrollbar. The page is still exactly viewport-wide, so a document-level overflow check passes.
- An implicit grid column is `auto` sized, which has the same problem. Declare columns as `minmax(0, 1fr)` (or `grid-template-columns: minmax(0, 1fr) auto` for title + trailing meta), not bare `1fr` or nothing.
- Every flex or grid item that holds text gets `min-width: 0`; the text inside it truncates: `overflow: hidden; text-overflow: ellipsis; white-space: nowrap`, with the full value in `title` or a tooltip. Chips and badges get a `max-inline-size` and the same ellipsis, so a long epic name shortens instead of pushing the row.
- **Bad:** `.row { display: grid; gap: 8px }` with a `white-space: nowrap` chip, in a 367px `overflow-y: auto` panel: the row measures 499px and the panel scrolls sideways. **Good:** `.row { display: grid; grid-template-columns: minmax(0, 1fr) auto }`, `.chip { display: inline-block; min-width: 0; max-inline-size: 12rem; overflow: hidden; white-space: nowrap; text-overflow: ellipsis }`.

---

## 6. Responsive and fluid spacing

### 6.1 Utopia-style clamp ([Utopia](https://utopia.fyi/space/calculator/))
```css
--space-s:   clamp(1.125rem, 1.0739rem + 0.2273vw, 1.25rem);  /* 18→20 */
--space-s-l: clamp(1.125rem, 0.5625rem + 2.5vw, 2.5rem);      /* 18→40 */
```
- Use **pairs** (`s-l`, `m-xl`) for page gutters and section spacing, where the extra drama on large screens is wanted.
- **Keep component internals fixed.** Fluid padding inside buttons and table cells breaks alignment with icons and line-heights.
- Use `rem` (not `em`) for padding so a small-font badge doesn't get proportionally tiny padding (RUI: "padding should follow the element's size, not its font size").
- Accessibility: clamp with `rem` endpoints respects user zoom. Pure `vw` does not.

### 6.2 Step-down instead of fluid (Carbon approach)
- Same token names, one step smaller below 672px (e.g. section gap `spacing-10` 64 → `spacing-09` 48, card padding 24 → 16). Easier to QA than fluid values in dense apps.

---

## 7. Density modes for data apps

### 7.1 Evidence and values
- **Material density:** scale 0, −1, −2, −3, where each step removes **4px** of component height (36px button at −3 → 24px). Density does not cascade into children, so a table's row checkbox needs its own setting ([Material density package](https://www.npmjs.com/package/@material/density)). Material recommends against high density for touch-first or primary-action surfaces.
- **Carbon data table rows:** xs **24**, sm **32**, md **40**, lg **48** (default), xl **64** (only for 2-line rows). Header row and pagination height match row size. 16px column spacing ([Carbon data table style](https://carbondesignsystem.com/components/data-table/style/)).
- **MUI Data Grid:** default 52px rows (the Material standard), with compact and comfortable presets ([MUI row height](https://mui.com/x/react-data-grid/row-height/)).
- **AG Grid:** density is a theme "compactness" parameter that scales spacing tokens, not fonts ([AG Grid compactness](https://www.ag-grid.com/angular-data-grid/theming-compactness.md)).
- **Gmail:** Default, Comfortable, and Compact. Google historically called Comfortable "the spacing that we recommend for most people," and Compact matched legacy density for power users ([Gmail blog 2011](https://gmail.googleblog.com/2011/11/changing-information-density-in-gmails.html)). Google Chat added a density setting in 2024 ([Workspace updates](https://workspaceupdates.googleblog.com/2024/10/new-density-setting-in-google-chat.html)).
- **Matt Ström, "UI Density":** density = **value delivered ÷ (space × time)**. Visual density alone is a poor proxy, so don't "densify" by deleting whitespace. Remove redundant ink and steps ([Ström, UI density](https://matthewstrom.com/writing/ui-density/), [Gigazine summary](https://gigazine.net/gsc_news/en/20240526-ui-density)).

### 7.2 Recommended density token set
| Token | Compact | Default | Comfortable |
|---|---|---|---|
| `--row-h` (table) | 32 | 40 | 52 |
| `--pad-cell-y` / `--pad-cell-x` | 6 / 8 | 10 / 12 | 16 / 16 |
| `--list-item-h` | 28 | 36 | 48 |
| `--pad-card` | 12 | 16 | 24 |
| `--gap-form-field` | 12 | 16 | 24 |
| `--control-h` (input/button) | 28 | 32 | 40 |
| Font size | **13–14 (unchanged)** | 14 | 14–15 |
- **What changes:** padding, row height, and gaps. **What doesn't:** font size (except ±1px), icon size, hit areas. Hit areas stay ≥ 24×24 (WCAG 2.5.8) via a pseudo-element hit-slop when the visual is 20px ([W3C 2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)).
- **Persist per user, per surface.** Respect `pointer: coarse` by forcing default or comfortable on touch, whatever the setting.
- Put the toggle in the table toolbar's View/Display menu (Linear and Jira style), not buried in global settings.

### 7.3 Whitespace: luxury vs waste
| Surface | Whitespace posture | Why |
|---|---|---|
| Onboarding, marketing, empty states, writing canvas | Generous (64–128 section gaps, 80px editor padding) | Low info, high emotion. Whitespace signals quality (`aesthetic-usability`) |
| Settings, forms | Medium (24 field gap, 48 group gap, 640px max) | Clarity and grouping |
| Tables, inboxes, boards, logs | Tight (32–40 rows, 8–12 cell padding), full width | Value is comparison across rows. Every 8px of row padding costs about 20% of visible rows |
| Toolbars, nav | Tight but **aligned** | Linear: density in chrome, calm in content |
- Bloomberg-terminal density is fine for *expert, sovereign-posture* users (`application-posture`, `perpetual-intermediates`). Default to the middle and let experts opt into compact.

---

## 8. Touch vs pointer spacing

| Input | Min target | Gap between targets | Source |
|---|---|---|---|
| Pointer (mouse/trackpad) | 24×24 CSS px (WCAG AA). Comfortable 28–32 | ≥ 4–8 | [WCAG 2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) |
| Touch, iOS | 44×44pt | ≥ 8 | Apple HIG |
| Touch, Android | 48×48dp | ≥ 8 | Material |
- WCAG spacing exception: an undersized target passes if a 24px circle centered on it doesn't hit another target or its circle. So 20px icons with 4px gaps can pass on desktop, but not on touch.
- `@media (pointer: coarse) { :root { --control-h: 44px; --list-item-h: 48px; --gap-inline: 8px; } }`. Swap density tokens rather than writing a separate mobile stylesheet.
- **Hit-slop without visual bloat:** `.icon-btn::after { content:""; position:absolute; inset:-8px; }`. The visual stays 24, the hit area becomes 40.

---

## 9. Mobile margins and safe areas

- **Page margin 16px** (20px is fine on ≥ 390 wide). 8px margins make text collide with the bezel curve and with thumbs. Cards inside get 16px padding, so text sits 32px from the edge in carded layouts. Alternatively use full-bleed cards with 16px padding.
- **Safe areas** ([WebKit, Designing websites for iPhone X](https://webkit.org/blog/7929/designing-websites-for-iphone-x/)):
  1. `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">`. Without `cover`, `env()` returns 0.
  2. `padding-inline: max(16px, env(safe-area-inset-left))` / `-right`. "Safe area insets are not a replacement for margins": a portrait left inset is 0, so plain `env()` leaves text touching the edge.
  3. Bottom bars: `padding-block-end: calc(8px + env(safe-area-inset-bottom))`. The background extends into the inset, the tap targets don't.
  4. Landscape: the notch side's inset grows to about 44–59px, and `max()` picks it up automatically.
- **Sticky bottom action bar:** 56–64px tall plus the inset. Add an equal `padding-bottom` on the scroller so the last item isn't hidden.
- **Keyboard:** use `dvh` / `interactive-widget=resizes-content` so the bottom action stays visible. See [08-mobile-web.md](./08-mobile-web.md).

---

## 10. Alignment lines and edges

1. **Count the left edges.** A well-aligned settings page has 2–3 vertical lines: the page margin, the content start (after the icon column), and the control column. Draw them with an overlay and every element must sit on one.
2. **Hang icons in the gutter** so text aligns with headings. A list with 16px icons plus an 8px gap gives text-start = 24. The section heading then also starts at 24 (or the icons hang outside the text edge).
3. **Shared top line** for side-by-side panels: headers of the sidebar, main, and inspector sit at the same y with equal heights (e.g. all 48px), or the seams look broken.
4. **Inputs and buttons in a row share height** (32/32 or 40/40) and **text baselines.** Never a 36px input beside a 32px button.
5. **Table cells:** the header label's padding-inline equals the cell padding-inline, or the header text sits 4px off its column. Numbers are right-aligned with `font-variant-numeric: tabular-nums`.
6. **Optical edge:** round avatars and icons with internal whitespace appear inset. Large display text with side bearings looks indented by 1–3px. Shift with a small negative `margin-inline-start` or use `text-box-trim` for the vertical case.

---

## 11. Optical alignment

### 11.1 Text box trimming ([MDN text-box-trim](https://developer.mozilla.org/en-US/docs/Web/CSS/text-box-trim), [Chrome blog](https://developer.chrome.com/blog/css-text-box-trim))
- Browsers split leading into half-leading above and below. Every font's ascender and descender metrics differ, so **"padding: 10px" looks unequal**, usually with more space on top.
- `text-box: trim-both cap alphabetic;` trims to cap height and baseline, so equal padding *looks* equal. `ex alphabetic` centers on x-height (better for lowercase-heavy labels).
- Support: Chrome/Edge 133, Safari 18.2. MDN lists it as Baseline 2026, newly available. Fallback: hand-tune with `padding-top: calc(var(--pad) - 1px)`.
- Uses: buttons, badges and tags, headings aligned to an adjacent image's top edge, card titles aligning with avatar tops.

### 11.2 Icon + text
- Center the icon on the **x-height or cap-height center**, not the line box. For 14px Inter with a 16px icon, `align-items:center` on a 20px line-height is usually 0.5–1px low, so nudge `translateY(-0.5px)` or trim the text.
- Icon↔label gap: 4px at 12–13px text, 6px at 14px, 8px at 16px+.
- **Button with leading icon:** reduce the icon-side padding by about 4px. Material 3 buttons use **16dp** padding on the icon side and **24dp** on the text-only side. Jakub Krehel: "slightly less padding on the side of the icon" ([jakub.kr optical alignment](https://jakub.kr/components/optical-alignment)).
- **Play, arrow, and chevron icons:** align the centroid, not the bounding box. A play triangle shifts about +1–2px toward the point (for a 24px icon). Fix it in the SVG, not with margins ([icons8](https://blog.icons8.com/articles/why-great-designers-break-alignment-rules/)).

### 11.3 Button padding ratio
- **Horizontal ≈ 2× vertical** (squish inset): 8×16 at 32–36px height, 10×20 or 12×24 at 40–44px. Height comes from line-height + 2×padding-y, and should land on 32/36/40/44.
- **Min width** about 64–80px so "OK" doesn't become a tiny square.
- Icon-only buttons are square (32×32 with a 16 icon, 40×40 with a 20 icon), with padding = (size − icon)/2.

---

## 12. Nested radius

- **inner = outer − gap** (gap = padding + border width). The arcs then share a center, so the band between them is uniform ([Cloud Four](https://cloudfour.com/thinks/the-math-behind-nesting-rounded-corners/), [CSS-Tricks](https://css-tricks.com/?p=15151)).
- Same radius inside and out makes the band **swell at the corners**. This is the most common "looks slightly cheap" tell.
- `--r-inner: max(0px, calc(var(--r-outer) - var(--pad)));`. If the padding is ≥ the outer radius, the inner goes to 0. That's acceptable, or reduce padding at the corners instead.
- Examples: card 16 radius, 8 padding → image 8 radius. Segmented control 10 radius, 2 padding → thumb 8. Popover 12 radius, 4 padding → menu item hover 8.
- A CSS WG proposal for automatic concentric radius exists ([csswg #7707](https://github.com/w3c/csswg-drafts/issues/7707)). SwiftUI ships `ConcentricRectangle` / concentric corner radii natively. Some designers go 1–2px smaller than the formula by eye.

---

## 13. Forms, cards, lists, and tables: spacing specs

### 13.1 Forms (beyond [visual-spacing-proximity](./scenarios/visual.json))
- Label → input **6–8**. Input → helper/error **4–6**. Field → field **16–24**. Fieldset → fieldset **40–48**. Form → actions **24–32**.
- Inline field pairs (First / Last name): column gap **16**, equal to or smaller than the row gap.
- Input inner padding is stretch or even: **8×12** at 36px height, **10×12** at 40px.
- Checkbox and radio: control ↔ label **8**, option ↔ option **8–12** (tighter than field ↔ field, so the group reads as one field).

### 13.2 Cards
- Padding: **16** (compact or mobile), **20–24** (default desktop), **32** (hero or settings panel). Card ↔ card gap equals the card padding or is up to 1.5× larger, never smaller.
- Header ↔ body **8–12**. Body ↔ footer actions **16**. Footer actions sit flush to the padding edge, right-aligned in LTR (`justify-content: flex-end`, logical).
- Media flush to the card edge: use negative inline margin equal to the padding (Atlassian's "Bleed"), and apply the concentric radius to the media.

### 13.3 Lists and rows
- Single-line list item **32–36** (pointer) or **44–48** (touch). Two-line items **56–64**.
- Padding-inline matches the page or pane padding so row text aligns with the pane heading (§10).
- Dividers: inset to the text start (after the avatar or icon column), not full bleed, so the icon column reads as one strip.

### 13.4 Tables
- Cell padding-inline **12–16**. The first and last cells get the pane padding (24) so the table edge aligns with the page heading.
- Column gap is achieved via cell padding (2×12 = 24 between texts).
- Row height per density (§7.2). Header row = body row height. Sticky header gets a 1px bottom border, not extra spacing.

---

## 14. Logical properties and RTL ([CSS-Tricks logical properties](https://css-tricks.com/css-logical-properties-and-values/))

| Physical | Logical |
|---|---|
| `margin-left` / `-right` | `margin-inline-start` / `-end` |
| `padding-top` / `-bottom` | `padding-block-start` / `-end` |
| `left` / `right` | `inset-inline-start` / `-end` |
| `border-top-left-radius` | `border-start-start-radius` |
| `text-align: left` | `text-align: start` |
| `width` / `height` | `inline-size` / `block-size` |
- **Typical RTL bugs:** an icon with `margin-right:8px` touches its label in Arabic. A chevron points the wrong way. A badge `left:-4px` overlaps text. A drawer slides from the wrong side.
- Directional icons (back, forward, chevrons, progress) flip with `:dir(rtl) { transform: scaleX(-1) }`. Don't mirror clocks, checkmarks, media play, or logos.
- Even English-only apps should use logical properties. It costs nothing and prevents a future rewrite.
- Lint with `stylelint-use-logical` or equivalent. Physical properties should only appear for genuinely physical things (a drop shadow's light direction).

---

## 15. Vertical rhythm and the baseline grid debate

- **Print lineage:** every line sits on a 4 or 8px baseline grid. On the web this breaks as soon as an `h1` with a different line-height appears, or an image, border, or 1px rule adds height ([Zell Liew](https://zellwk.com/blog/why-vertical-rhythms/), [Smashing 2012](https://www.smashingmagazine.com/2012/12/css-baseline-the-good-the-bad-and-the-ugly)). The CSS Line Grid spec was never implemented.
- **Pragmatic stance (2026):**
  1. Make all line-heights multiples of 4 (16/20/24/28/32/40).
  2. Make all spacing tokens multiples of 4.
  3. Then component heights land on the 4 grid automatically (e.g. 20 line + 2×6 = 32).
  4. Use `text-box-trim` where text must align with non-text edges.
  5. Don't chase a true baseline grid across columns in an app UI. Users see grouping and alignment, not baselines.

---

## 16. Anti-patterns

| # | Anti-pattern | Symptom | Fix |
|---|---|---|---|
| 1 | **Magic numbers** | 13, 15, 22, 27px paddings. Each dev "eyeballs" a new one | Token-only scale. Lint for raw px in `padding`, `margin`, `gap` |
| 2 | **Equal spacing everywhere** | 16px between everything, so no groups | Internal ≤ external ladder (§3) |
| 3 | **Inverted proximity** | Card padding 12 but internal gaps 20, so content feels loose in a tight box | Padding ≥ internal gap |
| 4 | **Component outside margins** | `Button { margin: 8px }` adds up to 16px in a toolbar and 8px stray space at the edges | Remove. Parent uses `gap` |
| 5 | **Margin collapse surprise** | Designer specs 40, browser shows 24. Flex parent doubles it | `gap`, `flow-root`, no outer margins |
| 6 | **Last-child leftovers** | `p { margin-bottom:16px }` plus card padding 16 gives 32 at the bottom, 16 at the top | Owl selector or `gap` |
| 7 | **Full-bleed prose** | 1440px-wide paragraphs, about 200 characters per line | `max-inline-size: 65ch` + centered + gutters |
| 8 | **Squeezed mobile margins** | 8px page margin, text touching the bezel curve, landscape notch eats text | 16px + `max(16px, env(safe-area-inset-*))` |
| 9 | **Ragged left edges** | Section headings at 16, cards at 24, table at 20 | 1 content edge per region, overlay check |
| 10 | **Radius mismatch** | Inner image radius 16 inside a 16-radius card with 8 padding | inner = outer − padding |
| 11 | **Geometric centering** | Play icon drifts left. Button text sits low. Icon-side padding looks fat | `text-box-trim`, icon-side −4px, fix SVG centroid |
| 12 | **One density for all** | Ops users scroll 3× more. Or casual users drown in a 28px grid | 3 density modes, persisted per user |
| 13 | **Density by shrinking fonts** | "Compact" = 11px text | Reduce padding and row height. Keep 13–14px text |
| 14 | **Touch targets shrink with density** | Compact mode on iPad gives 24px taps | `pointer: coarse` overrides density |
| 15 | **Physical properties** | RTL: icon glued to text, chevrons reversed | Logical properties + `:dir(rtl)` icon flips |
| 16 | **Viewport queries for components** | Card breaks inside the 360px inspector at a desktop viewport | Container queries |
| 17 | **Fluid padding inside controls** | Buttons change height between 1280 and 1440, misaligning with inputs | Fluid only at the page level, fixed tokens inside |
| 18 | **Header misalignment across panes** | Sidebar header 52, main 48, inspector 56 tall, so a broken seam | Shared header height token |
| 19 | **Boxed inside boxed padding stacking** | Card (24) in panel (24) in page (32), so content sits 80px from the edge on a 390 phone | Collapse nested padding on small containers, or use bleed |
| 20 | **Heading equidistant** | 24 above and 24 below a section heading | 2–3:1 above:below |
| 21 | **Grid blowout in a narrow panel** | A `nowrap` chip or long title makes rows wider than a side panel; a sideways scrollbar appears inside the panel while the page passes its overflow check | `minmax(0, 1fr)` columns, `min-width: 0` items, ellipsis on long text and chips (§5.4) |

---

## 17. Checklist for reviewers
1. Any raw px values not on the scale? (grep `padding:|margin:|gap:`)
2. Does every group pass internal ≤ external at every breakpoint?
3. Do any reusable components set outside margins?
4. How many left edges per region? (overlay)
5. Is prose capped at 75ch or less? Is the data grid full width?
6. Mobile: 16px margin, `viewport-fit=cover`, and `max()` with safe-area insets?
7. Density toggle exists for tables and lists. Does it hold touch ≥ 44 and pointer ≥ 24?
8. Nested radii follow concentric math?
9. Button padding ratio about 1:2, icon side −4, text trimmed or nudged?
10. Zero `left`/`right`/`margin-left` in the component CSS?
11. Every scroll container, not only the page: `scrollWidth <= clientWidth` at its narrowest width?

---

## Sources
- Refactoring UI (Wathan & Schoger), [refactoringui.com](https://www.refactoringui.com/); chapter notes: [rjseymour66 Refactoring UI notes](https://rjseymour66.github.io/webdev/refactoring-ui/); [TalTech Design Systems lecture citing RUI](https://courses.cs.taltech.ee/w/images/f/ff/ITI0209_25_09_Design_Systems_03.pdf)
- Every Layout: [Axioms](https://every-layout.dev/rudiments/axioms/), [Stack](https://every-layout.dev/layouts/stack/), [Sidebar](https://every-layout.dev/layouts/sidebar/), [every-layout.dev](https://every-layout.dev/)
- Bryn Jackson, [Spec.fm: The 8-Point Grid](https://spec.fm/specifics/8-pt-grid)
- [Material 3: Spacing](https://m3.material.io/foundations/layout/understanding-layout/spacing); [Android: Use window size classes](https://developer.android.com/develop/adaptive-apps/guides/use-window-size-classes); [Android codelab: Adaptive layout with Material](https://developer.android.com/codelabs/adaptive-material-guidance)
- [Material density npm package](https://www.npmjs.com/package/@material/density); [Using Material Density on the Web](https://medium.com/google-design/using-material-density-on-the-web-59d85f1918f0)
- [Apple HIG: Layout](https://developer.apple.com/design/human-interface-guidelines/layout); [WebKit: Designing Websites for iPhone X](https://webkit.org/blog/7929/designing-websites-for-iphone-x/)
- [IBM Carbon: Spacing](https://carbondesignsystem.com/elements/spacing/overview/); [Carbon 2x Grid](https://carbondesignsystem.com/elements/2x-grid/overview/); [Carbon Data table style](https://carbondesignsystem.com/components/data-table/style/)
- [Atlassian: Spacing](https://atlassian.design/foundations/spacing)
- [Shopify Polaris: Space tokens](https://polaris-react.shopify.com/tokens/space); [Polaris layout tokens](https://polaris.shopify.com/design/layout/layout-tokens)
- [Linear: How we redesigned the Linear UI](https://linear.app/now/how-we-redesigned-the-linear-ui)
- Josh W. Comeau: [Rules of margin collapse](https://www.joshwcomeau.com/css/rules-of-margin-collapse/), [Understanding layout algorithms](https://www.joshwcomeau.com/css/understanding-layout-algorithms/)
- Max Stoiber, [Margin considered harmful](https://mxstbr.com/thoughts/margin); [Gap is the new margin](https://blog.master.dev/gap-is-the-new-margin/)
- Nathan Curtis, [Space in Design Systems (EightShapes)](https://eightshapes.com/articles/space-in-design-systems/)
- [Utopia fluid space calculator](https://utopia.fyi/space/calculator/)
- MDN: [text-box-trim](https://developer.mozilla.org/en-US/docs/Web/CSS/text-box-trim), [Subgrid](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_grid_layout/Subgrid), [Container size and style queries](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_containment/Container_size_and_style_queries)
- [Chrome for Developers: CSS text-box-trim](https://developer.chrome.com/blog/css-text-box-trim)
- [CSS-Tricks: Logical properties and values](https://css-tricks.com/css-logical-properties-and-values/); [CSS-Tricks: Preventing a grid blowout](https://css-tricks.com/preventing-a-grid-blowout/)
- [Cloud Four: The math behind nesting rounded corners](https://cloudfour.com/thinks/the-math-behind-nesting-rounded-corners/); [CSSWG issue #7707](https://github.com/w3c/csswg-drafts/issues/7707)
- [NN/g: Proximity principle in visual design](https://www.nngroup.com/articles/gestalt-proximity/)
- [W3C: Understanding 2.5.8 Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)
- [jakub.kr: Optical alignment](https://jakub.kr/components/optical-alignment); [icons8: Why great designers break alignment rules](https://blog.icons8.com/articles/why-great-designers-break-alignment-rules/)
- [MUI Data Grid row height](https://mui.com/x/react-data-grid/row-height/); [AG Grid compactness](https://www.ag-grid.com/angular-data-grid/theming-compactness.md)
- [Gmail blog: Changing information density (2011)](https://gmail.googleblog.com/2011/11/changing-information-density-in-gmails.html); [Google Chat density setting (2024)](https://workspaceupdates.googleblog.com/2024/10/new-density-setting-in-google-chat.html)
- Matt Ström, [UI Density](https://matthewstrom.com/writing/ui-density/); [Gigazine summary](https://gigazine.net/gsc_news/en/20240526-ui-density)
- Vertical rhythm debate: [Smashing: CSS Baseline, the good, the bad and the ugly](https://www.smashingmagazine.com/2012/12/css-baseline-the-good-the-bad-and-the-ugly), [Zell Liew: Why vertical rhythms](https://zellwk.com/blog/why-vertical-rhythms/), [Zell Liew: Web typography broken](https://zellwk.com/blog/web-typography-broken/)
