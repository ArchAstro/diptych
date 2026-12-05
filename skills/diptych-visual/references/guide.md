# 07 — Visual / Web Design Craft

How to make complex multi-user web apps look and feel good on desktop and mobile. Sources are linked inline; the full list is at the end. Numbers are given wherever a source gives them.

---

## 0. TL;DR (the 12 rules)

1. **Hierarchy comes from size, weight, and color together.** Size alone is not enough. Reserve the darkest ink and heaviest weight for the one thing per region that matters ([Refactoring UI](https://www.refactoringui.com/)).
2. **Body text 16–20px on screen, 120–145% line-height, 45–90 characters per line** (target about 66) ([Butterick](https://practicaltypography.com/summary-of-key-rules.html), [Bringhurst via webtypography.net](http://webtypography.net/2.1.2)).
3. **Space comes from a constrained scale** (4px base: 4, 8, 12, 16, 24, 32, 48, 64, 96…). Don't pick numbers ad hoc. Gaps should grow non-linearly ([Refactoring UI](https://www.refactoringui.com/)).
4. **Proximity before borders.** Group with spacing first, then background tint, and use a border last ([Refactoring UI](https://www.refactoringui.com/)).
5. **Color is tokens, not hexes:** a 12-step scale per hue, with semantic roles mapped onto steps ([Radix Colors](https://www.radix-ui.com/colors/docs/palette-composition/understanding-the-scale)). Author in **OKLCH** so lightness is predictable ([Evil Martians](https://evilmartians.com/chronicles/oklch-in-css-why-quit-rgb-hsl)).
6. **Contrast:** at least 4.5:1 for body text, 3:1 for large text and UI parts (WCAG). For perceptual tuning use APCA, with Lc 75–90 for body ([APCA](https://git.apcacontrast.com/documentation/APCA_in_a_Nutshell.html)).
7. **Dark mode is a second design.** Don't just invert. Use a near-black base, show elevation with lighter surfaces, desaturate accents, and avoid pure white text ([Material](https://m3.material.io/styles/elevation/overview), [Apple HIG Dark Mode](https://developer.apple.com/design/human-interface-guidelines/dark-mode)).
8. **Shadows:** keep one light source, layer the shadows, and tint them to the background hue. Don't use `rgba(0,0,0,.5)` ([Josh Comeau](https://www.joshwcomeau.com/css/designing-shadows/)).
9. **Motion should be fast and purposeful.** Most UI transitions take 150–300ms with ease-out, start from the trigger's origin, and can be interrupted. Don't animate high-frequency keyboard actions ([Emil Kowalski](https://emilkowal.ski/ui/great-animations)).
10. **Every interactive element has four visible states:** rest, hover (pointer only), active/pressed, and focus-visible. Disabled makes five.
11. **Icons get labels** unless the icon is universally known (close, search, play). Icon-only buttons still need an accessible name ([NN/g](https://www.nngroup.com/articles/icon-usability/)).
12. **Performance is visual design:** CLS ≤ 0.1, INP ≤ 200ms, LCP ≤ 2.5s at p75 ([web.dev](https://web.dev/articles/vitals)).

---

## 1. Typography

### 1.1 Body text numbers
| Parameter | Recommended | Source |
|---|---|---|
| Body size (web) | 15–25px. Use 16–18px for app UI prose and 18–21px for long-form reading | [Butterick summary](https://practicaltypography.com/summary-of-key-rules.html) |
| Line-height | 120–145% of size (1.2–1.45). Use about 1.5 for long-form at small sizes and 1.1–1.2 for headings | Butterick; WCAG 1.4.12 requires layout to survive 1.5× line-height |
| Measure | 45–90 characters (Butterick). 45–75, ideal 66 (Bringhurst). Use `max-width: 60–70ch` | [webtypography.net 2.1.2](http://webtypography.net/2.1.2), [Every Layout axioms](https://every-layout.dev/rudiments/axioms/) |
| Paragraph spacing | 4–10pt space between paragraphs **or** a first-line indent of 1–4em, not both | Butterick |
| All caps | Fine for less than one line. Add **5–12% letter-spacing** (about 0.05–0.12em) | Butterick |
| Kerning | Always on (`font-kerning: normal`, the default). Turn on `font-feature-settings: "kern"` | Butterick |
| Bold + italic | Use as little as possible, and never both together | Butterick |
| Centered text | Use sparingly. Never center paragraphs longer than about 2–3 lines | Butterick |

- **Every Layout's "measure" axiom:** cap every text box at about `60ch` globally (`* { max-inline-size: var(--measure) }`) and exempt `html, body, div, header, nav, main, footer` ([Every Layout](https://every-layout.dev/rudiments/axioms/)).
- **Large display text needs negative tracking** (about −0.01 to −0.03em at 40px+). Small UI text (11–13px) needs slight positive tracking (+0.01em). Inter, Geist, and SF ship optical sizes or "Display" cuts for exactly this reason ([Linear redesign](https://linear.app/now/how-we-redesigned-the-linear-ui) uses Inter Display for headings and Inter for everything else).
- **Use tabular numbers in data:** `font-variant-numeric: tabular-nums` for tables, timers, and counters so digits don't jitter.
- **Text wrapping:** `text-wrap: balance` for headings (balances lines of 6 or fewer) and `text-wrap: pretty` for paragraphs (avoids orphans).
- **Avoid system-font monoculture for brand surfaces.** Butterick argues against "most free and system fonts". For app *chrome*, a well-tuned system stack or Inter/Geist is fine. Expressiveness belongs in display type.

### 1.2 Type scales
- **Modular scale:** each step is the base times a ratio^n. Common ratios: 1.125 (major second, dense apps), 1.2 (minor third, UI), 1.25 (major third), 1.333 (perfect fourth, editorial), 1.5, and 1.618 (dramatic display) ([Every Layout modular scale](https://every-layout.dev/rudiments/modular-scale/)).
- **Fluid type (Utopia):** define a small-screen scale (e.g. **18px @ 360px, ratio 1.2**) and a large-screen scale (e.g. **20px @ 1240px, ratio 1.25**), then let `clamp()` interpolate. Reference sizes by step ("H2 is step 4"), not by breakpoint ([Utopia blog](https://utopia.fyi/blog/designing-with-fluid-type-scales/), [calculator](https://utopia.fyi/type/calculator)).
  - Example step 0: `clamp(1.125rem, 1.0739rem + 0.2273vw, 1.25rem)`.
  - The bigger steps get proportionally more fluid: H1 might go from 31px to 61px. Body barely moves.
  - **Always mix in `rem`** (never pure `vw`) so browser zoom still scales text. This is required for WCAG 1.4.4 Resize Text.
- **Refactoring UI's hand-picked scale** (no ratio, because ratios produce awkward fractions): `12, 14, 16, 18, 20, 24, 30, 36, 48, 60, 72` px ([Refactoring UI](https://www.refactoringui.com/)). Most dense apps need about 5 sizes. More than 7 sizes on one screen is noise.
- **Dense app UI (Linear, Vercel, Stripe dashboards):** 13–14px UI base, 12px meta, 15–16px for reading areas (comments, docs), and 20–32px headings. Productivity apps run smaller than marketing pages because the information density per screen is the product.

### 1.3 Hierarchy without just size (Refactoring UI)
- **Three levers:** *size*, *weight*, *color*. De-emphasize secondary text with a lighter color (grey, about 60–70% of ink contrast) and **don't shrink it below about 13px**.
- **Two weights for UI text:** 400/500 normal and 600/700 emphasis. Avoid weights below 400 for UI text under 20px.
- **Labels are secondary.** In "Name: Calvin", the value is primary. Often you can drop the label entirely if the format is self-evident (an email address, a date).
- **"Emphasize by de-emphasizing":** when the primary element doesn't stand out, mute its competitors instead of making it louder.
- **Don't use grey text on colored backgrounds.** Use the background hue with a lighter or darker L (a white overlay or hand-picked OKLCH) so it doesn't look washed out.
- **Semantics ≠ style:** an `<h2>` can be visually small (a section label in 12px uppercase). Pick the element for document outline and accessibility, and the style for visual hierarchy.

---

## 2. Spacing, grids, alignment

### 2.1 Spacing scale
- **Base 4px, mostly multiples of 8:** `0, 2, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96, 128, 160, 192, 256` ([Refactoring UI](https://www.refactoringui.com/), Material's 4dp baseline / 8dp grid at [m3.material.io](https://m3.material.io/foundations/layout/understanding-layout/spacing)).
- **Non-linear:** no two adjacent values closer than about 25%. That way the choice is always obvious (16 vs 24, never 16 vs 18).
- **Start with too much white space, then remove it** (Refactoring UI). Dense apps can then tighten, but do it consistently.
- **Inner ≤ outer rule:** space inside a group must be smaller than the space between groups. This is Gestalt proximity. Common bug: label-to-input gap = input-to-next-label gap, so labels look orphaned. Fix: label→input 6–8px, field→field 20–24px.
- **Every Layout primitives:** Stack (vertical rhythm via `> * + * { margin-block-start: var(--space) }`), Cluster (wrapping inline groups with `gap`), Sidebar, Switcher, Cover, Grid (`repeat(auto-fit, minmax(min(250px,100%),1fr))`), Center (`max-inline-size` plus auto margins). Layouts respond intrinsically with **no media queries** ([every-layout.dev](https://every-layout.dev/)).
- **Use `gap`** on flex and grid instead of margins on children. Use logical properties (`margin-inline`, `padding-block`) for RTL.

### 2.2 Grids
- **Desktop:** 12 columns, 24px gutters, max content width about 1200–1440px for apps. Reading columns are about 680–720px.
- **Material breakpoints (window size classes):** compact < 600dp, medium 600–839, expanded 840–1199, large 1200–1599, extra-large ≥ 1600 ([M3 layout](https://m3.material.io/foundations/layout/applying-layout/window-size-classes)). Margins are 16dp compact and 24dp medium and up.
- **iOS layout margins:** 16pt on compact iPhone and 20pt on larger ones. Use the readable content guide on iPad ([Apple HIG Layout](https://developer.apple.com/design/human-interface-guidelines/layout)).
- **App shells:** the "inverted L" chrome (sidebar plus top bar) frames the content view. Linear tested every decision across list, board, timeline, split, and fullscreen views ([Linear](https://linear.app/now/how-we-redesigned-the-linear-ui)).
- **Container queries over viewport breakpoints** for components. A card in a sidebar and the same card in main content should adapt to *their container*. Use `container-type: inline-size` plus `@container (min-width: 400px)` ([MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_containment/Container_queries)). Keep viewport media queries for page-level shell changes (sidebar ↔ tab bar).

### 2.3 Alignment
- **Optical over mathematical:** play icons shift 1–2px right, round shapes overshoot, and icon+text pairs align to the text's cap height or x-height center, not the line box.
- **One left edge per region.** Ragged starts (icons at x=16, text at x=20, buttons at x=18) read as sloppy even when nobody can say why.
- **Numbers right-aligned** in tables, text left-aligned, and headers aligned like their column content.
- **Hanging punctuation and icons:** bullets and icons can hang into the margin so the text edge stays clean.

---

## 3. Color

### 3.1 Palette architecture
- **You need more colors than you think** (Refactoring UI): 8–10 shades of grey, 5–10 shades of the primary, and 5–10 each of the semantic hues (red, amber, green, blue). Define them all up front. Never use `lighten()`/`darken()` at runtime.
- **Radix 12-step scale** ([docs](https://www.radix-ui.com/colors/docs/palette-composition/understanding-the-scale)):
  - 1: app background · 2: subtle background (cards, sidebar, striped rows)
  - 3: component background · 4: hover · 5: pressed/selected
  - 6: subtle borders (non-interactive) · 7: interactive borders · 8: strong borders and **focus rings**
  - 9: solid fill (highest chroma) · 10: solid hover
  - 11: low-contrast text · 12: high-contrast text
  - Steps 11 and 12 are guaranteed to pass contrast on steps 1 and 2. Each scale has a matched dark-mode twin.
- **Semantic tokens over raw:** `--color-bg`, `--color-surface`, `--color-surface-raised`, `--color-border`, `--color-text`, `--color-text-muted`, `--color-accent`, `--color-danger`, `--color-success`, `--color-warning`, `--color-focus`. Components reference only semantic tokens, and themes swap the mapping.
- **Material 3 color roles:** primary/on-primary, primary-container/on-container, secondary, tertiary, error, surface plus five **surface-container** tones (lowest → highest) for elevation, outline, and outline-variant. These are generated from a seed color via HCT tonal palettes (tones 0–100) ([M3 color](https://m3.material.io/styles/color/system/overview)). Every "on-X" pairing is guaranteed to be readable.
- **Linear:** went from 98 theme variables down to **3 inputs (base, accent, contrast)**, generated in LCH. The contrast slider enables high-contrast themes for accessibility, and accent use is restrained so the palette feels "neutral and timeless" ([Linear](https://linear.app/now/how-we-redesigned-the-linear-ui)).
- **Stripe:** built its palette in a perceptually uniform space so every hue at a given level has similar contrast. That lets text levels be swapped across hues without failing ([Stripe blog: accessible color systems](https://stripe.com/blog/accessible-color-systems)).

### 3.2 OKLCH
- Syntax `oklch(L C H / a)`: L from 0–1, C from 0 to about 0.37, H from 0–360. Rough hue anchors: red 20–30, orange 50, yellow 90, green 140, teal 180, blue 220–260, purple 300–320 ([Evil Martians](https://evilmartians.com/chronicles/oklch-in-css-why-quit-rgb-hsl), [oklch.com](https://oklch.com)).
- **Why:** equal L looks equally light across hues, unlike HSL where `hsl(60 100% 50%)` yellow and `hsl(240 100% 50%)` blue differ wildly. Predictable contrast, and hover = `calc(l - 0.05)`.
- **Relative color syntax:** `oklch(from var(--accent) calc(l - 0.08) c h)` for hover, and `oklch(from var(--accent) l c h / 0.12)` for tinted backgrounds.
- **P3 gamut:** high chroma (> about 0.2 for many hues) leaves sRGB. Ship an sRGB-safe default and boost inside `@media (color-gamut: p3)`. Browsers clip, which can shift hue.
- **Keep chroma lower at extreme L.** Very light or very dark colors with high C go out of gamut and look garish.

### 3.3 Contrast
- **WCAG 2.x:** 4.5:1 for normal text and **3:1 for large text** (≥ 24px regular or ≥ 18.66px bold) ([1.4.3](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)). 7:1 / 4.5:1 for AAA. **3:1 for UI components and meaningful graphics** ([1.4.11](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html)), which covers input borders, focus rings, chart lines, and icon-only buttons. No rounding: 2.999 fails. Disabled controls are exempt.
- **APCA (the WCAG 3 candidate, perceptual and polarity-aware)** ([APCA in a nutshell](https://git.apcacontrast.com/documentation/APCA_in_a_Nutshell.html)):
  - **Lc 90:** preferred for body text (14px/400 or 18px/300)
  - **Lc 75:** minimum for body columns (18px/400, 16px/500, 14px/700)
  - **Lc 60:** minimum for other readable content (24px/400, 16px/700)
  - **Lc 45:** headlines (36px/400, 24px/700) and outline icons
  - **Lc 30:** absolute minimum for placeholder, disabled, and copyright text
  - **Lc 15:** dividers. Below this counts as invisible.
- **WCAG 2's math overstates the contrast of dark-on-dark.** In dark mode, mid-grey text on near-black can pass 4.5:1 and still feel faint. Use APCA as a sanity check.
- **Real-world failure rate:** low-contrast text appears on about 80% of the top million home pages (WebAIM Million, [webaim.org/projects/million](https://webaim.org/projects/million/)). It is the most common detectable failure.

### 3.4 Color usage rules
- **Accent is scarce.** One primary action per view gets the solid accent. Everything else is neutral or ghost. Von Restorff only works if there is a single outlier.
- **Destructive ≠ brand.** Red solid is reserved for irreversible actions, ideally inside a confirmation step. Don't make "Delete" the primary-styled button on a page.
- **Never color-only.** Status needs an icon or text too (WCAG 1.4.1). About 8% of men have color-vision deficiency, mostly red/green.
- **Saturated colors on large areas vibrate.** Use tinted containers (Radix step 3, or M3 primary-container) for banners, and solid fills only for small elements.
- **Neutrals with a hint of hue** (chroma 0.005–0.02 toward the brand hue) feel richer than pure grey (Refactoring UI: "greys don't have to be grey"). Cool for tech and warm for editorial.

---

## 4. Dark mode
- **Base surface around L 0.13–0.20, not `#000`.** Material's baseline dark surface is `#121212`. Pure black with white text causes halation and smear on OLED when scrolling ([Material dark theme](https://m2.material.io/design/color/dark-theme.html)).
- **Text is not pure white:** about L 0.93–0.96, with secondary text around L 0.70–0.75. Material uses high-emphasis 87% opacity, medium 60%, disabled 38%.
- **Elevation = lighter surface, not a shadow** (shadows disappear on dark). Material 2 overlaid white at 0% (dp0) through 16% (dp24). M3 uses the tonal surface-container ladder ([M3 elevation](https://m3.material.io/styles/elevation/overview)). Apple uses "base" and "elevated" background sets, so modals and popovers get lighter backgrounds ([HIG Dark Mode](https://developer.apple.com/design/human-interface-guidelines/dark-mode)).
- **Desaturate accents** by lowering chroma about 10–20% and raising L. Saturated colors vibrate on dark backgrounds. Material uses tone 80 (light pastel) for primary in dark and tone 40 in light.
- **Borders do more work in dark mode.** Use a 1px border at about L+0.08 from the surface, or an inner highlight `inset 0 1px 0 oklch(1 0 0 / .06)`.
- **Respect the OS:** `prefers-color-scheme`, `color-scheme: light dark` (for native form controls and scrollbars), and `<meta name="theme-color" media="(prefers-color-scheme: dark)">`. Offer a three-way toggle (System / Light / Dark), and stop flash-of-wrong-theme with an inline script before paint.
- **Images:** dim photos slightly (`filter: brightness(.9)`). Swap illustrations or provide dark variants. Never invert screenshots.
- **NN/g:** light mode wins for reading performance in people with normal vision. Dark mode matters for preference, low light, and some low-vision users. Offer both ([NN/g dark mode](https://www.nngroup.com/articles/dark-mode/)).

---

## 5. Depth: elevation, shadows, borders vs spacing

### 5.1 Shadows
- **One light source** (top, slightly left or straight above). Every shadow shares the **x:y ratio**, e.g. y = 2x ([Josh Comeau](https://www.joshwcomeau.com/css/designing-shadows/)).
- **Higher elevation = bigger offset, bigger blur, lower opacity.**
- **Layer 3–5 shadows** to fake real penumbra:
  `0 1px 1px hsl(var(--shadow) / .08), 0 2px 2px hsl(var(--shadow) / .08), 0 4px 4px …, 0 8px 8px …, 0 16px 16px …`
- **Tint the shadow to the background hue** (`--shadow-color: 220 40% 30%`). Black at low alpha greys out colored backgrounds.
- **Two-part shadows** (Refactoring UI): a tight, darker shadow (`0 1px 2px`) for the contact edge plus a large soft one (`0 8px 24px`) for lift.
- **Elevation should mean something:** raised = interactive or floating (menus, popovers, dialogs, toasts, dragged items). M3 levels are 0, 1, 3, 6, 8, 12dp.
- **Don't animate `box-shadow`** (it repaints). Animate the `opacity` of a pseudo-element that carries the bigger shadow.
- **`filter: drop-shadow()`** follows alpha contours (tooltips with arrows, PNG cutouts).

### 5.2 Borders vs spacing (Refactoring UI "use fewer borders")
Ways to separate elements, from least to most visual weight:
1. More space between groups.
2. A different background tint (Radix step 2 vs 1).
3. A subtle shadow (cards).
4. A 1px border at low contrast (Radix step 6).
5. A strong border. Reserve these for interactive inputs (≥ 3:1 per 1.4.11).

- **"Boxitis" anti-pattern:** every section boxed in a bordered card inside a bordered panel. It produces visual noise and double borders.
- **Tables:** use horizontal rules only, or zebra striping at step 2, rather than full gridlines. Columns are separated by alignment and padding.
- **Accent borders** (a 3–4px colored top or left border on a card or alert) add personality cheaply.

### 5.3 Materials (Apple)
- Translucent materials (ultra-thin → thick) with vibrancy for sidebars and toolbars over content. In CSS: `backdrop-filter: blur(20px) saturate(180%)` plus a semi-opaque background. Always provide a fallback opaque color, and respect `prefers-reduced-transparency` ([HIG Materials](https://developer.apple.com/design/human-interface-guidelines/materials)).
- Make sure text on materials still meets contrast against the *worst-case* content behind it.

---

## 6. Iconography
- **Icons + labels > icons alone.** Few icons are universally understood: home, search, print, close ✕, play, share (debatable). Hamburger and "kebab" ⋯ are learned but low-discoverability ([NN/g icon usability](https://www.nngroup.com/articles/icon-usability/)).
- **Labels go on primary navigation always.** Toolbars of 10 or more actions in pro apps may go icon-only *with tooltips plus shortcut hints* (Figma, Linear), but the first-run experience suffers.
- **One icon set, one stroke weight** (1.5px at 24px, or 1.25px at 16px is typical). Size icons to the text cap height: a 16px icon with 14px text, 20px with 16px.
- **Color:** icons use the text color (or muted), not the accent, unless they *are* the status.
- **Tap target ≠ glyph size.** A 16px icon sits in a 32–44px hit area.
- **Tooltips:** show after about 400–700ms of hover, then *instantly* for neighbors once one is open (Emil's "skip delay" trick). Never put essential information *only* in a tooltip, because it is unreachable on touch.

---

## 7. Motion

### 7.1 Purpose
Animate only when the motion explains something:
1. Spatial relationships: where an item came from or went (origin-aware popovers, shared-element transitions).
2. State change: toggles and expand/collapse.
3. Feedback: press, success, error shake.
4. Attention: a new item arriving (a brief highlight).

- **Decorative motion** (parallax, bouncy entrances on every card) costs time and attention, and it triggers vestibular issues.
- **Frequency rule** ([Emil](https://emilkowal.ski/ui/great-animations), [Rauno](https://rauno.me/craft/interaction-design)): actions used hundreds of times a day (command palette, context menu, keyboard navigation) should be instant or near-instant. Never animate keyboard-initiated actions.

### 7.2 Durations
| Interaction | Duration | Source |
|---|---|---|
| Press/hover color change | 0–100ms in, 150–200ms out | common practice; Rauno |
| Tooltip | ~125ms (`transform .125s ease-out, opacity .125s`) | [Emil 7 tips](https://emilkowal.ski/ui/7-practical-animation-tips) |
| Dropdown / select / popover | 150–200ms ("180ms select feels more responsive than 400ms") | Emil |
| Modal / dialog enter | 200–300ms; exit ~20–30% faster | Emil, Material |
| Drawer / bottom sheet | 300–500ms (spring) | [Vaul](https://vaul.emilkowal.ski/) |
| Toast | 300–400ms, `ease` | [Sonner](https://sonner.emilkowal.ski/) |
| Page / large layout | 300–500ms; never > 1s | Material "long" |
| General ceiling | **< 300ms** for UI | Emil |

- **Material 3 duration tokens:** short1–4 = 50/100/150/200ms, medium1–4 = 250/300/350/400ms, long1–4 = 450/500/550/600ms, extra-long1–4 = 700/800/900/1000ms ([M3 tokens](https://m3.material.io/styles/motion/easing-and-duration/tokens-specs), [MDC-Android Motion](https://github.com/material-components/material-components-android/blob/master/docs/theming/Motion.md)).
- Bigger travel distance → longer duration. Small elements move faster. Mobile durations are about 20–30% shorter than tablet (Material).

### 7.3 Easing
- **ease-out for entering and for responding to the user** (fast start = instant feedback). **ease-in-out for on-screen moves.** ease-in only for exits *to off-screen* (rare). **Never `linear`** except for opacity loops and progress spinners.
- **Built-in CSS easings are weak.** Use custom curves:
  - Strong ease-out: `cubic-bezier(0.23, 1, 0.32, 1)` (easeOutQuint-ish), or `cubic-bezier(0.16, 1, 0.3, 1)` (easeOutExpo).
  - Ease-in-out: `cubic-bezier(0.77, 0, 0.175, 1)` (easeInOutQuart).
  - Vaul drawer (iOS sheet curve): `cubic-bezier(0.32, 0.72, 0, 1)`, 500ms.
  - Material 3: **standard** `cubic-bezier(0.2, 0, 0, 1)`, **emphasized decelerate** `cubic-bezier(0.05, 0.7, 0.1, 1)` (enter), **emphasized accelerate** `cubic-bezier(0.3, 0, 0.8, 0.15)` (exit), standard decelerate `(0, 0, 0, 1)`, standard accelerate `(0.3, 0, 1, 1)` ([MDC Motion](https://github.com/material-components/material-components-android/blob/master/docs/theming/Motion.md), [Flutter Easing](https://api.flutter.dev/flutter/material/Easing/emphasizedDecelerate-constant.html)).
- **Springs** for gestures and anything that can be interrupted. They carry velocity, so there is no fixed duration ([Josh Comeau springs](https://www.joshwcomeau.com/animation/a-friendly-introduction-to-spring-physics/)). Typical UI spring: stiffness 300–400, damping 25–35, mass 1 (no visible bounce). Apple's default is "smooth" (no bounce, response about 0.5s), with "snappy" and "bouncy" variants ([HIG Motion](https://developer.apple.com/design/human-interface-guidelines/motion)). CSS now has `linear()` to approximate springs.

### 7.4 Craft details (Emil Kowalski, Rauno Freiberg)
- **Press = `scale(0.97)`** on `:active`, with a near-instant transition ([Emil 7 tips](https://emilkowal.ski/ui/7-practical-animation-tips)).
- **Never animate from `scale(0)`.** Start at 0.9–0.95 plus opacity 0, because nothing in the real world grows from nothing.
- **Origin-aware:** popovers scale from the trigger (`transform-origin: var(--radix-popover-content-transform-origin)`).
- **Interruptible:** CSS *transitions* retarget mid-flight and keyframe *animations* don't. Use transitions or springs for anything the user can toggle quickly (Emil; Rauno "interruptibility").
- **Animate only `transform` and `opacity`** (compositor). Animating `height`, `top`, `padding`, or `box-shadow` triggers layout or paint. For height use `grid-template-rows: 0fr → 1fr`, or `interpolate-size: allow-keywords`.
- **Crossfade glitches:** add `filter: blur(2px)` during the swap (Emil).
- **Sonner toasts:** stack with scale and offset, expand on hover, swipe to dismiss, and pause timers when the tab is hidden or on hover. Default duration 4000ms ([Sonner](https://sonner.emilkowal.ski/), [Building a toast component](https://emilkowal.ski/ui/building-a-toast-component)).
- **Vaul drawers:** follow the finger 1:1, dismiss on velocity *or* distance threshold, apply rubber-band resistance past bounds, scale the background (iOS sheet metaphor), and snap points ([Vaul](https://vaul.emilkowal.ski/)).
- **Rauno's invisible details** ([interaction design](https://rauno.me/craft/interaction-design), [devouringdetails.com](https://devouringdetails.com/)):
  - Lightweight actions trigger mid-gesture. *Destructive* ones wait for gesture end.
  - Respond to input immediately (apply the delta), then animate after a threshold.
  - Content emerges from its source (spatial consistency).
  - Preserve momentum on throw. Lighter objects bounce less.
  - A selection "blink" (brief accent flash) confirms the pick, and a subtle fade-out makes dismissal feel intentional.
  - Fitts: screen edges and corners are infinite targets.

### 7.5 Reduced motion
- `@media (prefers-reduced-motion: reduce)`: replace movement (translate, scale, parallax, auto-play) with **opacity fades or instant changes**. Don't remove all feedback ([MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion), WCAG [2.3.3 Animation from Interactions](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html)).
- Pattern: write motion inside `@media (prefers-reduced-motion: no-preference)` so it is opt-in.
- Auto-playing motion longer than 5s needs pause, stop, or hide controls (WCAG 2.2.2).
- Never flash more than 3 times per second (WCAG 2.3.1).

---

## 8. Micro-interactions and states
| State | Treatment |
|---|---|
| Rest | Clear affordance. Buttons look like buttons (fill or border ≥ 3:1). Links are underlined or otherwise distinct |
| Hover (`@media (hover:hover)`) | Background step +1 (Radix 3→4), cursor pointer. Instant in, ~150ms out |
| Active/pressed | Step 5, `scale(.97)`, no delay |
| Focus-visible | 2px solid ring at ≥ 3:1, offset 2px, *always* visible for keyboard users (`:focus-visible`) |
| Selected | Step 5 background plus an accent indicator (left bar or check). Not color alone |
| Disabled | Lower contrast (exempt from 1.4.11), `cursor:not-allowed`. Better: keep it enabled and explain on click. Disabled buttons give no reason ([Smashing: disabled buttons](https://www.smashingmagazine.com/2021/08/frustrating-design-patterns-disabled-buttons/)) |
| Loading | Keep the width fixed (no layout shift). Spinner inside the button and the label stays for screen readers. Delay the spinner about 300–400ms to avoid flashing on fast responses |
| Success | Brief check morph and a toast or inline confirmation. Optimistic UI for low-risk actions |

- **Hover-only reveals** (row actions appear on hover) must have a touch and keyboard fallback. See [08-mobile-web.md](./08-mobile-web.md).
- **Skeletons over spinners** for content regions longer than 1s. Skeletons must match the final layout so they don't cause CLS.

---

## 9. Performance is UX (Core Web Vitals)
- **Thresholds (p75 of page loads):** LCP ≤ 2.5s good / > 4s poor. **INP ≤ 200ms** good / > 500ms poor. **CLS ≤ 0.1** good / > 0.25 poor ([web.dev vitals](https://web.dev/articles/vitals), [INP](https://web.dev/articles/inp), [CLS](https://web.dev/articles/cls)).
- **Avoiding CLS:**
  - Give media `width`/`height` or `aspect-ratio`.
  - Reserve space for ads, embeds, and banners.
  - Insert new content below the viewport or on user action.
  - Prevent font-swap reflow with `font-display: optional`, or `size-adjust`/`ascent-override` metric-matched fallbacks.
  - Animate with `transform`, not `top`/`height`.
- **Avoiding poor INP:**
  - Yield to the main thread (`scheduler.yield()`, `setTimeout` chunks).
  - Paint feedback first (pressed state or optimistic update), then do the work.
  - Virtualize long lists.
  - Avoid layout thrash.
  - **Doherty threshold:** responses under 400ms keep people in flow.
- **Response time limits (Nielsen):** 0.1s feels instant, 1s keeps flow, 10s holds attention. Beyond 1s show progress, and beyond 10s show percent done or allow backgrounding ([NN/g](https://www.nngroup.com/articles/response-times-3-important-limits/)).

---

## 10. What "gorgeous" sites have in common (Awwwards / SiteInspire / Linear / Stripe / Vercel)
- **A strong typographic voice.** Often a single expressive display face at huge sizes (72–160px) next to a quiet sans. Tight negative tracking on display.
- **Restraint in color:** near-monochrome plus one accent. Vercel Geist is essentially black/white/grey scales with a high-contrast accessible system and Geist Sans/Mono ([Geist](https://vercel.com/geist/introduction)).
- **Visible grid and structure:** hairline rules, visible column lines (Vercel's grid motif), and generous margins.
- **Details reward attention:** consistent radii, aligned baselines, polished focus states, cursor-following light, and noise or grain texture for depth.
- **Motion choreographed on scroll** but subtle: staggered reveals 30–60ms apart, entering with 8–16px translate plus opacity.
- **Real content in mocks**, never lorem ipsum. The product *is* the hero (Linear, Stripe dashboards rendered in HTML).
- **Anti-slop markers to avoid:** purple-to-blue gradient blobs, glassmorphism everywhere, emoji bullets, three identical feature cards with icons, centered everything, Inter at default tracking for display, uniform 8px radius on all things, drop shadows on flat text.

---

## 11. Anti-pattern catalog (visual)
| Anti-pattern | Fix |
|---|---|
| Hierarchy via size only (5 sizes, all black, all 400) | 3 sizes × 2 weights × 3 ink levels |
| Full-width paragraphs at 1440px (180+ chars per line) | `max-width: 65ch` |
| Line-height 1.0 on body, or 2.0 on headings | 1.5 body, 1.1–1.2 display |
| Random spacing (13px, 17px, 22px) | 4/8 scale tokens |
| Equal space inside and between groups | inner < outer |
| Boxes in boxes in boxes | space and tint first |
| Grey text on a colored background | tinted text of the same hue |
| `#000` on `#fff` everywhere, `#999` placeholders | ink ~L 0.2. Placeholder ≥ Lc 30, label ≥ 4.5:1 |
| Inverted colors as "dark mode" | separate token set, lighter = higher |
| Black 50% drop shadows | layered, hue-tinted, consistent light |
| Bouncy 600ms modal | 200ms ease-out from 0.96 scale |
| Animating height/top/shadow | transform/opacity |
| Unlabeled icon toolbar | labels, or tooltip + aria-label + shortcut |
| Rainbow status colors with no icons | semantic tokens + icon + text |
| Spinner replacing the button label (width jumps) | fixed width, spinner overlay |

---

## Sources
- Refactoring UI (Adam Wathan & Steve Schoger), book + site — https://www.refactoringui.com/
- Refactoring UI, "7 Practical Tips for Cheating at Design" — https://medium.com/refactoring-ui/7-practical-tips-for-cheating-at-design-40c736799886
- Matthew Butterick, Practical Typography — Summary of key rules — https://practicaltypography.com/summary-of-key-rules.html
- Butterick, Line length — https://practicaltypography.com/line-length.html
- Bringhurst, *The Elements of Typographic Style* (web adaptation) — http://webtypography.net/2.1.2
- Every Layout — https://every-layout.dev/ ; Axioms — https://every-layout.dev/rudiments/axioms/ ; Modular scale — https://every-layout.dev/rudiments/modular-scale/
- Utopia, Designing with fluid type scales — https://utopia.fyi/blog/designing-with-fluid-type-scales/ ; Type calculator — https://utopia.fyi/type/calculator
- Josh W. Comeau, Designing Beautiful Shadows — https://www.joshwcomeau.com/css/designing-shadows/
- Josh W. Comeau, A Friendly Introduction to Spring Physics — https://www.joshwcomeau.com/animation/a-friendly-introduction-to-spring-physics/
- Rauno Freiberg, Invisible Details of Interaction Design — https://rauno.me/craft/interaction-design
- Devouring Details — https://devouringdetails.com/
- Emil Kowalski, Great animations — https://emilkowal.ski/ui/great-animations
- Emil Kowalski, 7 practical animation tips — https://emilkowal.ski/ui/7-practical-animation-tips
- Emil Kowalski, Building a toast component — https://emilkowal.ski/ui/building-a-toast-component
- Sonner — https://sonner.emilkowal.ski/ ; Vaul — https://vaul.emilkowal.ski/
- Apple HIG — Layout https://developer.apple.com/design/human-interface-guidelines/layout ; Typography https://developer.apple.com/design/human-interface-guidelines/typography ; Color https://developer.apple.com/design/human-interface-guidelines/color ; Dark Mode https://developer.apple.com/design/human-interface-guidelines/dark-mode ; Motion https://developer.apple.com/design/human-interface-guidelines/motion ; Materials https://developer.apple.com/design/human-interface-guidelines/materials
- Material 3 — Color system https://m3.material.io/styles/color/system/overview ; Elevation https://m3.material.io/styles/elevation/overview ; Motion tokens https://m3.material.io/styles/motion/easing-and-duration/tokens-specs ; Spacing https://m3.material.io/foundations/layout/understanding-layout/spacing ; Window size classes https://m3.material.io/foundations/layout/applying-layout/window-size-classes
- Material Components Android, Motion theming (easing values) — https://github.com/material-components/material-components-android/blob/master/docs/theming/Motion.md
- Flutter, Easing.emphasizedDecelerate — https://api.flutter.dev/flutter/material/Easing/emphasizedDecelerate-constant.html
- Material 2, Dark theme — https://m2.material.io/design/color/dark-theme.html
- Radix Colors, Understanding the scale — https://www.radix-ui.com/colors/docs/palette-composition/understanding-the-scale
- APCA in a Nutshell — https://git.apcacontrast.com/documentation/APCA_in_a_Nutshell.html
- Evil Martians, OKLCH in CSS — https://evilmartians.com/chronicles/oklch-in-css-why-quit-rgb-hsl ; picker https://oklch.com
- Linear, How we redesigned the Linear UI — https://linear.app/now/how-we-redesigned-the-linear-ui
- Vercel Geist — https://vercel.com/geist/introduction
- Stripe, Designing accessible color systems — https://stripe.com/blog/accessible-color-systems
- WCAG 2.2 Understanding 1.4.3 — https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html ; 1.4.11 — https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html ; 2.3.3 — https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html
- WebAIM Million — https://webaim.org/projects/million/
- NN/g, Icon usability — https://www.nngroup.com/articles/icon-usability/ ; Dark mode — https://www.nngroup.com/articles/dark-mode/ ; Response times — https://www.nngroup.com/articles/response-times-3-important-limits/
- Smashing, Frustrating design patterns: disabled buttons — https://www.smashingmagazine.com/2021/08/frustrating-design-patterns-disabled-buttons/
- MDN, Container queries — https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_containment/Container_queries ; prefers-reduced-motion — https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion
- web.dev — Web Vitals https://web.dev/articles/vitals ; INP https://web.dev/articles/inp ; CLS https://web.dev/articles/cls
