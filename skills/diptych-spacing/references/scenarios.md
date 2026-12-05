# Spacing, Layout, Density & Logical Properties — Worked Scenarios (10)

Each scenario includes the problem, exact Don't vs Do patterns, 3 proven idioms with trade-offs, underlying principles, primary sources, and the live React/CSS demo path.

## Spacing values: one-off pixels vs a token scale (`space-scale-tokens`)
**Platform:** desktop | **Principles:** `constrained-spacing-scale`, `consistency-standards`, `shared-alignment-lines` | **Live demo:** `site/src/demos/spacing/space-scale-tokens.tsx`

**Problem:** A project dashboard (page header, 3 stat cards, a 'Recent activity' list) was built by four engineers. How do you keep spacing consistent as more people touch it?

### ✕ Don't — Eyeballed one-off paddings
Header padding is 18px 22px, stat cards use padding 13px / 15px / 20px (one each), card-to-card gaps are 14px and 19px, and activity rows have 7px vertical padding with an 11px gap. A 'Show spacing overlay' toggle paints each gap in pink with its px label, revealing 11 distinct values (7, 11, 13, 14, 15, 18, 19, 20, 22, 27, 30). The cards are subtly different heights and their text starts at different x positions.
- ✕ Near-identical values (13 vs 15, 18 vs 19) read as mistakes, not intent: the eye detects the inconsistency without being able to name it.
- ✕ Every new contributor invents another value, so spacing entropy grows over time.
- ✕ No shared vocabulary makes reviews ('make it a bit bigger') subjective.

### ✓ Do — Everything snaps to a 4/8 scale
The same screen uses only scale tokens: header padding 24px 32px, card padding 24px, card gap 24px, card title→value 8px, activity row padding 12px 16px, list section gap 48px. The overlay shows 6 distinct values (8, 12, 16, 24, 32, 48), each tagged with its token name (space-300 = 24). A side legend lists the scale 4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 and highlights the tokens used.
- ✓ Steps ≥ 25% apart make every choice obvious (16 vs 24, never 16 vs 18).
- ✓ Tokens give designers and engineers a shared language and allow global retuning (density, breakpoints).
- ✓ Fewer distinct values produce visible rhythm and aligned edges.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Numeric primitive tokens (space-100 = 4/8)** | Any design system. Atlassian, Polaris, and Carbon all use this | Ordered and insertable (space-150). Names are abstract until learned. |
| **T-shirt / fluid tokens (Utopia s, m, l)** | Marketing and content sites with fluid type | Memorable and scale with the viewport. Harder to insert new steps, and too fluid for control internals. |
| **Semantic aliases on top of primitives (space-card-padding)** | Large apps needing density modes and themes | Retune globally in one place. Alias sprawl if not curated (keep about 10). |

**Sources:** [IBM Carbon – Spacing](https://carbondesignsystem.com/elements/spacing/overview/) · [Atlassian – Spacing](https://atlassian.design/foundations/spacing) · [Spec.fm – The 8-Point Grid](https://spec.fm/specifics/8-pt-grid) · [Refactoring UI](https://www.refactoringui.com/)

---

## Member list grouping: internal vs external spacing (`space-internal-external`)
**Platform:** all | **Principles:** `internal-lte-external`, `gestalt-proximity`, `gestalt-common-region`, `chunking` | **Live demo:** `site/src/demos/spacing/space-internal-external.tsx`

**Problem:** A team panel lists members grouped by role (Admins, Editors, Viewers). Each member row has an avatar, name, email, and a role dropdown. How do you space it so each person and each group reads as a unit?

### ✕ Don't — Internal gaps larger than external gaps
Inside a member row, the name and email are 12px apart and the avatar is 16px from the text, but rows are only 8px apart. Group headings ('Editors') sit 12px below the previous row and 12px above the first row of their group. With the spacing overlay on, inner gaps are blue and outer gaps are orange, and the blue gaps are visibly bigger. An email looks like it belongs to the next person's name.
- ✕ Proximity overrides similarity: when the inside gap is larger than the outside gap, the eye pairs the wrong items.
- ✕ An equidistant heading belongs to nothing, so group boundaries vanish.
- ✕ Users misattribute emails and roles, which is a real error risk when changing permissions.

### ✓ Do — Ladder: 4 → 8 → 16 → 32
Name→email 2px (stacked two-line text), avatar→text 12px, row padding 8px with 4px between rows (hover background makes each row a unit), group heading 32px above and 8px below. The overlay shows each level's value increasing outward (2 < 12 < 16 < 32). A ratio badge reads 'outer/inner ≥ 2×' in green for each level.
- ✓ Each level of hierarchy gets at least 1.5–2× more space than the level inside it, so grouping is pre-attentive.
- ✓ Headings with 4:1 above:below spacing clearly own the group below.
- ✓ Row hover backgrounds (common region) reinforce the unit without borders.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Pure whitespace ladder** | Calm UIs and short lists | Cleanest look. Needs vertical room. Breaks if a breakpoint compresses the outer gaps. |
| **Whitespace + row hover/selection background** | Interactive lists (pick, edit, drag) | Rows read as units even when tight. Hover-only cues don't help touch. |
| **Sticky group headers with tinted band** | Long lists with many groups (>50 rows) | Group context persists while scrolling. Adds chrome and visual weight. |

**Sources:** [NN/g – Proximity principle](https://www.nngroup.com/articles/gestalt-proximity/) · [Refactoring UI notes – Layout and spacing](https://rjseymour66.github.io/webdev/refactoring-ui/) · [Atlassian – Spacing](https://atlassian.design/foundations/spacing)

---

## Toolbar buttons: component margins vs layout gap (`space-margin-vs-gap`)
**Platform:** desktop | **Principles:** `layout-owns-spacing`, `internal-lte-external`, `consistency-standards` | **Live demo:** `site/src/demos/spacing/space-margin-vs-gap.tsx`

**Problem:** A document toolbar holds three groups (Bold/Italic/Underline · Align left/center/right · Share/Export) built from a shared IconButton component. How should the space between buttons be owned?

### ✕ Don't — Each button carries margin: 8px
The IconButton component has margin: 8px baked in. Inside a group, adjacent buttons sit 16px apart (8 + 8, since flex doesn't collapse margins). The first button sits 8px further in than the toolbar title, so the left edge is ragged. When the same button is dropped into a card footer, it pushes 8px of stray space outside the card. A 'Show box model' toggle paints margins orange: orange bars double between buttons and stick out at both ends.
- ✕ Margin breaks encapsulation. The component affects layout outside itself and is wrong in every new context.
- ✕ Flex and grid don't collapse margins, so values double unpredictably compared with block layout.
- ✕ The outer margin misaligns the group with the edges of the surrounding content.

### ✓ Do — Buttons have zero margin, parents use gap
IconButton is 32×32 with no margin. Each group is a Cluster with gap: 4px. Groups are separated by gap: 16px plus a 1px × 20px divider. The toolbar has padding-inline: 12px, and the first icon aligns exactly with the content edge below. The box-model overlay shows only green gap bars between items and nothing outside the ends.
- ✓ Spacing is a relationship, so it belongs to the parent that knows the context.
- ✓ Internal ≤ external: 4px within a group and 16px between groups makes groups obvious.
- ✓ The component drops into any context (toolbar, card footer, menu) without stray space.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Flex/Grid gap on the parent (Cluster/Stack)** | Default for all modern layouts | Simple and no collapse surprises. Can't vary one child's spacing without a nested group. |
| **Owl selector (.stack > * + * { margin-block-start })** | Flow content such as prose and rich text, where children are arbitrary elements | Works without flex. Margin-collapse rules still apply inside. |
| **Spacer component / split (margin-inline-start: auto)** | Pushing one item to the far end (e.g. Share button right-aligned) | Explicit intent. Overuse recreates margin soup. |

**Sources:** [Max Stoiber – Margin considered harmful](https://mxstbr.com/thoughts/margin) · [Every Layout – The Stack](https://every-layout.dev/layouts/stack/) · [Josh Comeau – Rules of margin collapse](https://www.joshwcomeau.com/css/rules-of-margin-collapse/) · [Gap is the new margin](https://blog.master.dev/gap-is-the-new-margin/)

---

## Project settings page: ragged edges vs shared alignment lines (`space-alignment-edges`)
**Platform:** desktop | **Principles:** `shared-alignment-lines`, `gestalt-continuity`, `consistency-standards` | **Live demo:** `site/src/demos/spacing/space-alignment-edges.tsx`

**Problem:** A project settings page stacks a page title, a breadcrumb, a 'General' section with fields, a members table, and a danger-zone card. How do you make it feel orderly?

### ✕ Don't — Every section starts somewhere different
The title starts at x=32, the breadcrumb at x=36, the section heading at x=24, input labels at x=40, the members table text at x=48 (cell padding 16 inside a 32 margin), and the danger card's text at x=56 (24 card padding). Panel headers in a right inspector are 52px tall while the main header is 48px. A 'Show alignment lines' toggle draws a red vertical line at each distinct left edge and shows 6 lines.
- ✕ Each extra edge is visual noise. The eye reads misalignment as carelessness even without noticing it consciously.
- ✕ Ragged starts break vertical scanning, so users lose their place between sections.
- ✕ Header heights that don't match across panes create a broken seam along the top.

### ✓ Do — Two vertical lines, one header line
Everything starts at the content edge x=32: title, breadcrumb, section headings, labels, the first table column text (table padding-inline equals page padding), and the danger card (outlined, bleeding 16px into the margin so its text still starts at 32). A second line at x=272 aligns all input fields and the table's second column. All pane headers are 48px. The overlay shows 2 green vertical lines and 1 horizontal header line.
- ✓ Few shared edges create strong continuity lines the eye can follow.
- ✓ Hanging card chrome into the margin keeps the text edge clean.
- ✓ A shared header height makes multi-pane layouts read as one surface.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Single content edge + bleed for chrome** | Settings pages, docs, forms | Very clean. Cards need negative margins (bleed) to keep the text edge. |
| **Two-column label/control grid (CSS Grid or subgrid)** | Long settings with many fields on desktop | Strong second alignment line. Collapses to one column on mobile. |
| **Hanging icons in a fixed icon column** | Navigation lists, activity feeds | Text aligns with headings. Needs a consistent icon size. |

**Sources:** [Linear – How we redesigned the Linear UI](https://linear.app/now/how-we-redesigned-the-linear-ui) · [MDN – Subgrid](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_grid_layout/Subgrid) · [Atlassian – Spacing (Bleed)](https://atlassian.design/foundations/spacing)

---

## Button content: geometric vs optical centering (`space-optical-alignment`)
**Platform:** all | **Principles:** `optical-alignment`, `aesthetic-usability`, `gestalt-symmetry` | **Live demo:** `site/src/demos/spacing/space-optical-alignment.tsx`

**Problem:** A toolbar has a '▶ Run' button, a '+ New issue' button with a leading icon, a 'Beta' badge, and a round play button. Everything is mathematically centered, yet it looks off. How do you fix it?

### ✕ Don't — Bounding-box centering everywhere
Buttons are 36px tall with padding 10px 12px (ratio 1:1.2), so they look boxy. The label sits 1–2px low because the font's half-leading is larger above the cap height. '+ New issue' has 16px padding on both sides, so the icon side looks heavier. The 'Beta' badge has padding 4px all round and the text sits low. The round play button centers the triangle's bounding box, so the triangle looks pushed left. Toggle 'Show centerlines' draws the geometric center (blue) and visual center (red) for each, offset by 1–3px.
- ✕ Font metrics add uneven space above and below glyphs, so equal padding doesn't look equal.
- ✕ Icons carry visual weight differently than text. Equal padding beside an icon looks larger.
- ✕ A triangle's centroid sits 1/3 from its flat side, so box centering looks off.

### ✓ Do — Optically balanced content
Buttons are 36px tall with padding 8px 16px (about 1:2), and labels use text-box: trim-both cap alphabetic with 10px padding-block so cap height sits dead center. '+ New issue' uses 12px on the icon side and 16px on the text side with a 6px icon↔label gap. The badge uses padding 2px 6px with trimmed text. The play triangle is shifted +2px toward its point (fixed in the SVG). With the centerline overlay, red and blue now differ but each element looks centered.
- ✓ Horizontal padding about 2× vertical (squish inset) gives buttons a balanced, readable shape.
- ✓ Trimming to cap height makes vertical padding perceptually equal.
- ✓ Material 3 itself uses 16dp on the icon side vs 24dp text-only, so icon-side reduction is established practice.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **text-box-trim + symmetric tokens** | Modern browsers (Chrome 133+, Safari 18.2+). Buttons, badges, tags | Clean and font-independent. Needs a fallback nudge in older browsers. |
| **Per-font padding compensation (e.g. padding-top 1px less)** | A single brand font, legacy browser support | Pixel-exact. Breaks if the font or size changes. |
| **Fix optics in the asset (SVG centroid, icon frames)** | Directional icons (play, arrow, chevron) | No layout hacks, consistent everywhere. Requires icon-set discipline. |

**Sources:** [Chrome for Developers – CSS text-box-trim](https://developer.chrome.com/blog/css-text-box-trim) · [MDN – text-box-trim](https://developer.mozilla.org/en-US/docs/Web/CSS/text-box-trim) · [jakub.kr – Optical alignment](https://jakub.kr/components/optical-alignment) · [icons8 – Why great designers break alignment rules](https://blog.icons8.com/articles/why-great-designers-break-alignment-rules/) · [EightShapes – Space in Design Systems](https://eightshapes.com/articles/space-in-design-systems/)

---

## Nested rounded corners: same radius vs concentric (`space-nested-radius`)
**Platform:** all | **Principles:** `concentric-radius`, `gestalt-pragnanz`, `aesthetic-usability` | **Live demo:** `site/src/demos/spacing/space-nested-radius.tsx`

**Problem:** A file card (radius 16, padding 8) contains a thumbnail image, and a segmented control (radius 10, padding 2) contains a selected thumb. How should the inner corners be rounded?

### ✕ Don't — Same radius inside and out
The thumbnail has radius 16 inside the 16-radius card with 8px padding, and the segmented thumb has radius 10 inside the 10-radius track. A 'Show radius circles' toggle draws each corner's circle. The circles don't share a center, so the 8px band between the edges swells to about 11px at each corner. In a second variant the inner element is square (radius 0) inside a rounded card, producing sharp points that clash.
- ✕ Non-concentric arcs make the gap between edges uneven at corners, a classic 'cheap' tell.
- ✕ The inner shape looks too round or bloated relative to its frame.
- ✕ Square inside round reads as two unrelated design languages.

### ✓ Do — inner = outer − padding
Thumbnail radius = 16 − 8 = 8, segmented thumb radius = 10 − 2 = 8, popover (12) menu-item hover with 4 padding = 8. The radius overlay shows each pair of circles sharing one center, and the gap band is a uniform 8px around the corner. A slider lets you change padding (0–20px). The inner radius recomputes as max(0, 16 − padding) and reaches 0 at padding ≥ 16.
- ✓ Concentric arcs keep the gap constant, so the nesting looks intentional.
- ✓ A calc() rule (--r-inner: max(0px, calc(var(--r-outer) - var(--pad)))) keeps it right when tokens change.
- ✓ Apple's concentric corner APIs encode the same rule natively.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Derived token via calc()** | Design systems with radius and padding tokens | Always correct. Readers must understand the formula. |
| **Paired radius tokens (outer-lg / inner-lg)** | Teams without CSS custom-property math, or Figma-first workflows | Explicit. Can drift when padding changes. |
| **Media flush to edge (bleed) inheriting the outer radius** | Cover images at the top of cards | No inner radius needed, use overflow:hidden. Only works when the media touches the edge. |

**Sources:** [Cloud Four – The math behind nesting rounded corners](https://cloudfour.com/thinks/the-math-behind-nesting-rounded-corners/) · [CSSWG issue #7707 – concentric radius](https://github.com/w3c/csswg-drafts/issues/7707) · [CSS-Tricks – Nested border radius](https://css-tricks.com/?p=15151)

---

## Wide screens: full-bleed text vs max-width and gutters (`space-max-width`)
**Platform:** desktop | **Principles:** `readable-measure`, `shared-alignment-lines`, `cognitive-load` | **Live demo:** `site/src/demos/spacing/space-max-width.tsx`

**Problem:** On a 1440px monitor, a workspace shows an issue description (long text), a comment thread, and a settings form. How wide should content be?

### ✕ Don't — Everything stretches to 1440px
The page has 8px side margins. The issue description runs edge to edge at about 190 characters per line in 15px text. Form inputs are 1380px wide, so a ZIP code field stretches across the screen and the Save button sits alone at far left, 1300px from the help text at the right. A viewport-width slider (768–1920) shows lines getting ever longer, and a characters-per-line counter shows 190.
- ✕ Lines over about 75 characters make readers lose their place on the return sweep.
- ✕ Giant inputs misrepresent the expected input length and waste the eye's travel.
- ✕ Tiny margins on a huge canvas look unfinished. Space is used, not designed.

### ✓ Do — Measure-capped content inside responsive gutters
The page margin is 32px. The description and comments are capped at max-inline-size: 34em (about 560px at 16px; note `68ch` would give ~93 characters in Geist, because `ch` is the width of "0", which is wider than an average letter) and left-aligned in the content area next to a 320px right metadata panel. The form is capped at 560px with inputs sized to content (ZIP 8ch, email 32ch). The issues table below spans full width. The slider shows text width freezing at 720px while the table keeps growing, and the counter stays at 66–72.
- ✓ 60–75ch is the readable measure, and Every Layout treats 60ch as an axiom.
- ✓ Width is reserved for content whose value is width (tables, boards, canvases).
- ✓ Unused space at 1440+ is acceptable. Don't fill the screen just because it's there.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Center primitive (max-inline-size + margin-inline:auto)** | Docs, settings, single-column reading | Simple and readable. Large empty side areas on ultra-wide screens. |
| **Capped text + side panel using the spare width** | Issue/detail pages in collaborative tools | Uses width productively (metadata, activity). More layout complexity and breakpoints. |
| **Full-width only for grids, capped for everything else** | Mixed dashboards and data apps | Best of both. Left edges of capped and full-width blocks must still align. |

**Sources:** [Every Layout – Axioms](https://every-layout.dev/rudiments/axioms/) · [Refactoring UI notes – Layout and spacing](https://rjseymour66.github.io/webdev/refactoring-ui/) · [Android codelab – Adaptive layout (60-character body)](https://developer.android.com/codelabs/adaptive-material-guidance)

---

## Data table density: one size vs compact/comfortable modes (`space-density-modes`)
**Platform:** desktop | **Principles:** `density-as-mode`, `flexibility-efficiency`, `perpetual-intermediates`, `fitts-law` | **Live demo:** `site/src/demos/spacing/space-density-modes.tsx`

**Problem:** An ops team triages 500 tickets a day in a table (checkbox, ID, title, assignee avatar, status, priority, updated). Casual stakeholders open the same table weekly. What density should it be?

### ✕ Don't — One fixed, spacious density
Rows are 64px tall with 20px cell padding and 14px text. Only 9 rows fit above the fold on a 900px-tall viewport. An earlier 'compact' attempt shrank the font to 11px and the checkbox to 12px, but kept the padding. There is no density control, and a 'rows visible' counter reads 9.
- ✕ Power users scan and compare many rows. Too much padding forces constant scrolling and hurts comparison.
- ✕ Shrinking text instead of padding hurts legibility and fails accessibility.
- ✕ One size forces either experts or newcomers into the wrong trade-off.

### ✓ Do — Density toggle in the table toolbar
A 'Density' segmented control (Compact · Default · Comfortable) in the table's View menu sets --row-h 32 / 40 / 52 and --pad-cell 6×8 / 10×12 / 16×16. Text stays 14px (13px in compact), and checkboxes keep a 24×24 hit area via hit-slop. The 'rows visible' counter updates live (22 / 17 / 13 rows). The choice persists per user. On a touch device (pointer: coarse) Compact is disabled with a tooltip, 'Compact is unavailable on touch'.
- ✓ Density is value per space and time. Experts get more rows, newcomers get breathing room.
- ✓ Changing padding and row height only keeps legibility and alignment intact.
- ✓ Hit areas stay WCAG 2.5.8-compliant (≥ 24px), and touch keeps ≥ 44px.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **User density setting with 3 presets** | Tables, inboxes, and lists used daily by mixed audiences | Satisfies both groups. Every component must honor density tokens, which costs QA. |
| **Context density (dense table, airy forms) fixed by design** | Single audience, narrow scope | No settings to build. Can't serve outliers. |
| **Adaptive by input (pointer:coarse → comfortable)** | Apps used on both desktop and tablet | Automatic and safe for touch. Users may not understand why density changed. |

**Sources:** [Carbon – Data table style (row sizes)](https://carbondesignsystem.com/components/data-table/style/) · [Material density package](https://www.npmjs.com/package/@material/density) · [MUI Data Grid – Row height](https://mui.com/x/react-data-grid/row-height/) · [Matt Ström – UI Density](https://matthewstrom.com/writing/ui-density/) · [W3C – Understanding 2.5.8 Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)

---

## Mobile web edges: cramped margins vs 16px + safe areas (`space-mobile-margins`)
**Platform:** mobile-web | **Principles:** `safe-area-plus-margin`, `fitts-law`, `consistency-standards` | **Live demo:** `site/src/demos/spacing/space-mobile-margins.tsx`

**Problem:** A mobile web view of a team chat shows a header, message list, and a sticky composer at the bottom, on an iPhone with a Dynamic Island and home indicator. How do you set edge spacing?

### ✕ Don't — 8px margins, no safe-area handling
Page padding is 8px, so message text sits 8px from the rounded screen edge and the corner curve clips the first letter on some rows. The viewport meta lacks viewport-fit=cover. In landscape, the notch overlaps message avatars. The sticky composer has bottom:0 with 8px padding, so the Send button sits under the home indicator. A device-frame toggle (portrait/landscape) and a 'Show safe areas' overlay (red insets) make the collisions visible.
- ✕ 8px is too tight for thumbs and corner curves, and content feels jammed against the bezel.
- ✕ The home indicator swipe zone conflicts with bottom controls, causing accidental app switches.
- ✕ Landscape insets (about 44–59px) on the notch side hide content entirely.

### ✓ Do — 16px margins combined with safe-area insets
Uses viewport-fit=cover. Page padding-inline is max(16px, env(safe-area-inset-left/right)). Message bubbles have 12px 14px padding with a 4px gap within a sender's run and 16px between senders. The composer is 56px tall with padding-block-end: calc(8px + env(safe-area-inset-bottom)) and its background extends behind the home indicator. The message list has a matching bottom padding so the last message isn't hidden. The safe-area overlay shows green content fully inside the insets in both orientations.
- ✓ max() keeps a real margin in portrait (inset 0) and honors the notch in landscape.
- ✓ The background extends into the inset for an edge-to-edge look, while tap targets stay out of it.
- ✓ 16px is the Material compact and iOS standard margin, so the page feels native.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **max(margin, env(safe-area-inset-*))** | Any viewport-fit=cover layout | Robust in both orientations. Requires viewport-fit=cover. |
| **calc(base + env(inset)) for fixed bars** | Sticky composers, bottom tab bars, FABs | Keeps the base spacing above the indicator. Adds height, so reserve scroller padding. |
| **Default viewport-fit=auto (letterboxed)** | Quick wins on legacy pages | Zero work and safe. Wastes edge areas and looks non-native in landscape. |

**Sources:** [WebKit – Designing Websites for iPhone X](https://webkit.org/blog/7929/designing-websites-for-iphone-x/) · [Apple HIG – Layout](https://developer.apple.com/design/human-interface-guidelines/layout) · [Android – Use window size classes](https://developer.android.com/develop/adaptive-apps/guides/use-window-size-classes)

---

## RTL readiness: physical margins vs logical properties (`space-rtl-logical`)
**Platform:** all | **Principles:** `flow-relative-spacing`, `layout-owns-spacing`, `universal-usability`, `consistency-standards` | **Live demo:** `site/src/demos/spacing/space-rtl-logical.tsx`

**Problem:** A notification list item has an unread dot, an avatar, a title with a trailing chevron, and a timestamp aligned to the end. The app is launching in Arabic and Hebrew. How do you write the spacing?

### ✕ Don't — left/right everywhere
The avatar has margin-right: 12px, the unread dot is positioned left: -10px, the timestamp uses text-align: right with margin-left: auto, the row has padding-left: 24px and padding-right: 16px, and the chevron always points right. A 'dir: ltr / rtl' toggle flips the document: in RTL the avatar touches the title (its 12px gap is now on the wrong side), the unread dot overlaps the timestamp, padding is asymmetric on the wrong side, and the chevron points backwards.
- ✕ Physical properties don't mirror, so every spacing relationship breaks in RTL.
- ✕ Teams then fork a separate RTL stylesheet that drifts from LTR.
- ✕ A backwards chevron mis-signals the navigation direction.

### ✓ Do — Flow-relative spacing
The row uses padding-inline: 24px 16px and gap: 12px (no margins). The unread dot uses inset-inline-start: -10px. The timestamp uses margin-inline-start: auto, and text-align: start/end. The chevron flips with :dir(rtl) { transform: scaleX(-1) }, while the checkmark and avatar don't flip. Toggling dir shows a perfectly mirrored row with identical gaps (the overlay labels are the same values on both sides).
- ✓ One stylesheet serves LTR and RTL. Spacing follows the reading direction automatically.
- ✓ Using gap instead of margins removes most directional spacing entirely.
- ✓ Selective icon mirroring keeps meaning (directional icons flip, symbols don't).

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Logical properties + gap (inline/block start/end)** | All new CSS, even English-only products | Free RTL. border-*-radius logical support is newer, so check targets. |
| **Build-time RTL flipping (e.g. rtlcss)** | Legacy codebases full of physical properties | Fast migration. Generated output is opaque, and exceptions need comments. |
| **Separate RTL overrides ([dir=rtl] .x { … })** | A few hotspots only | Explicit. Drifts quickly and doubles the maintenance. |

**Sources:** [CSS-Tricks – CSS Logical Properties and Values](https://css-tricks.com/css-logical-properties-and-values/) · [MDN – CSS logical properties and values](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_logical_properties_and_values)

---
