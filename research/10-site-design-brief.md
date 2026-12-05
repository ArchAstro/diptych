# 10 — Design Brief: the teaching site itself

The site shows good and bad design side by side in atomic, interactive scenarios. It must be **the best example of its own lessons**: every rule in 07/08/09 applies to the site's own chrome. Any visitor who opens DevTools, tabs through, zooms to 400%, or turns on Reduce Motion should find nothing to critique.

Research basis: [07-visual-design.md](./07-visual-design.md), [08-mobile-web.md](./08-mobile-web.md), [09-accessibility.md](./09-accessibility.md).

---

## 1. Concept: "The Field Guide"

The site is a **printed field guide or type specimen book that became interactive**. Think a Penguin design manual crossed with a lab notebook crossed with Linear-grade software polish.

- **Paper and ink.** A warm off-white "paper" in light mode and a deep blue-black "darkroom" in dark mode. No gradient blobs, no glassmorphism, no purple haze.
- **Plates, not cards.** Each live mock is a numbered *plate* ("Fig. 3.2"), framed by hairline rules, with a caption underneath in italic serif.
- **Red-pencil marginalia.** On the "Don't" plate, the flaws are annotated with hand-feeling serif-italic notes and hairline leader lines that point at the exact pixel problem. This is the signature move, and it teaches by pointing.
- **Two stamps.** `✕ DON'T` in vermilion and `✓ DO` in verdigris, set in mono caps. Shape plus word plus color, so the site itself never relies on color alone.
- **Restraint.** One accent (ultramarine) for interactive UI. Vermilion and verdigris are reserved *only* for the bad/good semantics. Everything else is ink on paper.

Voice: confident, editorial, slightly dry. Headlines are declarative ("Hover doesn't exist on glass."), not "Tip #4".

---

## 2. Typography

### 2.1 Pairing (all free, OFL)
| Role | Face | Why | Load |
|---|---|---|---|
| **Display** (H1–H3, plate captions, marginalia) | **Instrument Serif** (Regular + *Italic*) — [Google Fonts](https://fonts.google.com/specimen/Instrument+Serif) | Condensed, high-contrast editorial serif with a gorgeous italic. Reads "magazine", not "SaaS template". Only used ≥ 24px | ~25KB ×2, `font-display: swap` |
| **Text / UI** | **Geist Sans** (variable 100–900) — [vercel.com/font](https://vercel.com/font) | Neutral and precise, with tabular figures. Matches the "software craft" half of the identity. Body and all UI | variable woff2, subset Latin |
| **Mono / labels** | **Geist Mono** — same source | Specs, token values, ms/px callouts, stamps, metadata in caps | variable woff2 |

- **Fallback alternative pairing** if Instrument Serif feels too fashion-forward: **Newsreader** (opsz axis, text + display) with **Inter** / **JetBrains Mono**.
- **Metric-matched fallbacks** to keep CLS at 0: `@font-face { font-family: "Geist Fallback"; src: local("Arial"); size-adjust: 104%; ascent-override: 92%; }` (tune with [Fontaine](https://github.com/unjs/fontaine) or Capsize).
- **Mock interiors use a system-ui stack** so the scenarios feel like "real apps" and never compete with the site's voice.

### 2.2 Fluid type scale (Utopia-style)
Range 360px → 1440px. Base 16 → 18px. Ratio 1.2 (minor third) on phones → 1.333 (perfect fourth) on desktop.

| Token | Use | Min (360) | Max (1440) | CSS |
|---|---|---|---|---|
| `--step--2` | legal, tiny meta | 12 | 12 | `0.75rem` |
| `--step--1` | captions, labels, mono stamps | 13 | 14 | `clamp(0.8125rem, 0.7917rem + 0.0926vw, 0.875rem)` |
| `--step-0` | body | 16 | 18 | `clamp(1rem, 0.9583rem + 0.1852vw, 1.125rem)` |
| `--step-1` | lead paragraph, H4 | 19.2 | 24 | `clamp(1.2rem, 1.1rem + 0.4444vw, 1.5rem)` |
| `--step-2` | H3, plate caption | 23 | 32 | `clamp(1.44rem, 1.2533rem + 0.8296vw, 2rem)` |
| `--step-3` | H2 | 27.6 | 42.6 | `clamp(1.728rem, 1.416rem + 1.387vw, 2.665rem)` |
| `--step-4` | scenario title H1 | 33.2 | 56.8 | `clamp(2.074rem, 1.581rem + 2.19vw, 3.552rem)` |
| `--step-5` | section opener | 39.8 | 75.8 | `clamp(2.488rem, 1.739rem + 3.329vw, 4.735rem)` |
| `--step-6` | home hero | 47.8 | 101 | `clamp(2.986rem, 1.878rem + 4.926vw, 6.311rem)` |

The `rem` intercepts keep browser zoom working (WCAG 1.4.4).

### 2.3 Settings
| Context | Size | Weight | Line-height | Tracking | Other |
|---|---|---|---|---|---|
| Body (Geist) | step-0 | 400 | 1.55 | 0 | `max-inline-size: 66ch`; `text-wrap: pretty` |
| UI labels/buttons | 15px (16px for inputs on coarse pointers) | 500 | 1.2 | -0.005em | |
| Display (Instrument Serif) | step-3…6 | 400 | 1.0–1.08 | -0.02em (step-5+: -0.025em) | `text-wrap: balance`; italic for the emphasized word |
| Marginalia (Instrument Serif *italic*) | step-1 | 400 | 1.25 | 0 | in `--bad-ink` |
| Mono stamps / eyebrows (Geist Mono) | step--1 | 500 | 1 | +0.08em | uppercase |
| Numbers | — | — | — | — | `font-variant-numeric: tabular-nums` on all specs |

Hierarchy rule: use at most **3 sizes per viewport region**, plus weight and ink level (ink / ink-2 / ink-3). Size is not the only lever.

---

## 3. Spacing and layout

### 3.1 Spacing scale (4px base, non-linear)
```
--space-0: 0      --space-1: 4px    --space-2: 8px    --space-3: 12px
--space-4: 16px   --space-5: 24px   --space-6: 32px   --space-7: 48px
--space-8: 64px   --space-9: 96px   --space-10: 128px --space-11: 192px
```
Fluid section rhythm: `--section: clamp(64px, 8vw + 32px, 160px)` between major sections.

- **Inner < outer, always.** Label→control 8, control→control 16–24, group→group 48+, section→section `--section`.

### 3.2 Grid
- **Page:** 12 columns ≥ 1024px. Max width 1360px. Gutter `clamp(16px, 2vw, 24px)`. Page margin `clamp(20px, 5vw, 72px)`, combined with safe-area: `max(var(--margin), env(safe-area-inset-left))`.
- **Reading column:** 66ch, aligned to columns 3–9 (offset, not centered). The asymmetry gives the editorial feel.
- **Scenario page ("the spread"):**
  - **≥ 1200px:**
    - Left rail (cols 1–3, sticky): eyebrow (category and platform), title, problem statement, principle tags.
    - Right (cols 4–12): the **two plates** side by side (Don't | Do), each in a device frame toggle (Desktop / Phone), with "why" lists below each plate.
    - "Three approaches" as a 3-column comparison table spanning cols 4–12.
  - **768–1199px:** title and problem full-width, then the plates side by side, smaller.
  - **< 768px:** the plates stack. A **sticky bottom segmented control** `[✕ Don't | ✓ Do]` sits in the thumb zone with `padding-bottom: calc(12px + env(safe-area-inset-bottom))` and swaps the plate with a 180ms crossfade. Height uses `100dvh` logic.
- **Container queries** on `.plate` (`container-type: inline-size`) so mocks render "phone" or "desktop" variants based on the plate width, not the viewport.
- **Hairline system:** sections are separated by 1px rules (`--rule`), not boxes. Cards appear only as plate frames.

### 3.3 Navigation
- **Desktop:** a slim top bar (56px) with the wordmark (Instrument Serif italic), category index, search (⌘K), and theme toggle. Scenario prev/next arrive as large typographic links at the page foot ("Next: Safe areas →").
- **Mobile:** a bottom bar with Index · Search · Theme. 56px plus the safe area. Each target is 48px.
- **Index page:** a dense "table of contents" list, not a card grid. It shows category, number, title, and platform glyph, plus a small live thumbnail of the "Do" plate on hover (pointer: fine only).

---

## 4. Color tokens (OKLCH)

Neutrals are tinted: warm (hue 85) for paper, cool (hue 265) for ink. Verify every text pair with a WCAG 2 and APCA checker before shipping. The targets are listed per token.

### 4.1 Light: "Paper"
```css
:root {
  color-scheme: light dark;
  /* surfaces */
  --paper:        oklch(0.975 0.008 85);   /* page bg */
  --paper-sunk:   oklch(0.952 0.010 85);   /* rails, code, table stripes */
  --card:         oklch(0.992 0.004 85);   /* plate interior */
  --rule:         oklch(0.885 0.012 80);   /* hairlines (decorative) */
  --rule-strong:  oklch(0.600 0.015 80);   /* input borders, ≥3:1 vs paper */
  /* ink */
  --ink:          oklch(0.210 0.015 265);  /* body, headings — target ≥ 13:1 / Lc 95 */
  --ink-2:        oklch(0.450 0.015 265);  /* secondary — target ≥ 7:1 / Lc 75 */
  --ink-3:        oklch(0.560 0.012 265);  /* meta ≥ 14px — target ≥ 4.5:1 / Lc 60 */
  /* interactive accent: ultramarine */
  --accent:       oklch(0.480 0.220 268);  /* links, primary button fill */
  --accent-hover: oklch(0.420 0.220 268);
  --accent-tint:  oklch(0.935 0.040 268);  /* selected bg */
  --on-accent:    oklch(0.990 0.005 268);
  /* semantic — reserved for Don't / Do */
  --bad:          oklch(0.565 0.200 32);   /* vermilion stamp, leader lines */
  --bad-ink:      oklch(0.480 0.180 30);   /* marginalia text ≥ 4.5:1 */
  --bad-tint:     oklch(0.945 0.035 35);
  --good:         oklch(0.560 0.120 165);  /* verdigris */
  --good-ink:     oklch(0.450 0.100 165);
  --good-tint:    oklch(0.945 0.035 165);
  --warn:         oklch(0.780 0.150 78);   /* ochre (fills only) */
  --marker:       oklch(0.930 0.140 102);  /* highlighter behind key numbers */
  --focus:        oklch(0.520 0.250 268);
  --shadow-color: 265 25% 25%;             /* hsl triplet for layered shadows */
}
```

### 4.2 Dark: "Darkroom"
```css
@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) { … } }
[data-theme="dark"] {
  --paper:        oklch(0.165 0.012 265);  /* not #000 */
  --paper-sunk:   oklch(0.140 0.012 265);
  --card:         oklch(0.205 0.014 265);  /* elevation = lighter */
  --card-raised:  oklch(0.245 0.015 265);  /* popovers, menus */
  --rule:         oklch(0.290 0.014 265);
  --rule-strong:  oklch(0.520 0.014 265);
  --ink:          oklch(0.940 0.008 85);   /* warm off-white, not #fff */
  --ink-2:        oklch(0.770 0.010 85);
  --ink-3:        oklch(0.640 0.010 85);
  --accent:       oklch(0.740 0.140 268);  /* lighter, less chroma */
  --accent-hover: oklch(0.800 0.120 268);
  --accent-tint:  oklch(0.280 0.060 268);
  --on-accent:    oklch(0.170 0.020 268);
  --bad:          oklch(0.700 0.160 32);
  --bad-ink:      oklch(0.760 0.140 32);
  --bad-tint:     oklch(0.270 0.060 32);
  --good:         oklch(0.760 0.110 165);
  --good-ink:     oklch(0.800 0.100 165);
  --good-tint:    oklch(0.260 0.045 165);
  --marker:       oklch(0.420 0.090 102);
  --focus:        oklch(0.780 0.150 268);
  --shadow-color: 265 40% 3%;
}
```

- **P3 boost:** inside `@media (color-gamut: p3)`, raise `--accent` chroma to 0.26 and `--bad` to 0.23 for a subtle pop on Apple displays.
- **Grain:** an SVG feTurbulence noise overlay at 3% opacity (light) or 4% (dark), `pointer-events:none`, and off under `prefers-reduced-transparency`.
- **`prefers-contrast: more`:** `--ink-2 → --ink`, `--rule → --rule-strong`, focus ring 3px.

---

## 5. Depth: radius, shadow, borders

### Radius (editorial means mostly square)
```
--r-xs: 2px    /* stamps, tags, kbd */
--r-sm: 6px    /* buttons, inputs, segmented control */
--r-md: 10px   /* plate frames */
--r-lg: 16px   /* popovers, sheets top corners */
--r-device: 44px  /* phone frame around mobile mocks */
--r-full: 999px
```
- Nested radius rule: inner = outer − padding.

### Shadows (layered, ink-tinted, one light source from above, y = 2x)
```css
--shadow-1: 0 1px 1px hsl(var(--shadow-color) / .06), 0 2px 2px hsl(var(--shadow-color) / .06);
--shadow-2: 0 1px 1px hsl(var(--shadow-color) / .05), 0 2px 2px hsl(var(--shadow-color) / .05),
            0 4px 4px hsl(var(--shadow-color) / .05), 0 8px 8px hsl(var(--shadow-color) / .05);
--shadow-3: 0 1px 1px hsl(var(--shadow-color) / .04), 0 2px 2px hsl(var(--shadow-color) / .04),
            0 4px 4px hsl(var(--shadow-color) / .04), 0 8px 8px hsl(var(--shadow-color) / .04),
            0 16px 16px hsl(var(--shadow-color) / .04), 0 32px 32px hsl(var(--shadow-color) / .04);
```
- **Plates:** `--shadow-1` plus a 1px `--rule` border (they sit *on* the page).
- **Popovers / ⌘K:** `--shadow-3`.
- **Dark mode:** shadows are nearly invisible by design, so elevation comes from `--card` → `--card-raised` plus a top inner highlight `inset 0 1px 0 oklch(1 0 0 / .06)`.
- **Never animate `box-shadow`.** Fade a pseudo-element instead.

---

## 6. Motion tokens
```css
--dur-instant: 0ms;      /* keyboard-driven, command palette list moves */
--dur-fast:    120ms;    /* hover/press color, tooltip */
--dur-base:    180ms;    /* popover, dropdown, Don't/Do crossfade */
--dur-slow:    260ms;    /* dialog enter, plate device-frame switch */
--dur-sheet:   480ms;    /* mobile bottom sheet (with drawer curve) */
--dur-exit-factor: 0.75; /* exits ~25% faster */

--ease-out:      cubic-bezier(0.23, 1, 0.32, 1);    /* default for anything responding to user */
--ease-in-out:   cubic-bezier(0.77, 0, 0.175, 1);   /* on-screen moves, layout morphs */
--ease-drawer:   cubic-bezier(0.32, 0.72, 0, 1);    /* Vaul / iOS sheet */
--ease-standard: cubic-bezier(0.2, 0, 0, 1);        /* M3 standard, for color/opacity */
--stagger: 40ms;                                    /* list reveal step, max 6 items */
```
- **Press:** `:active { transform: scale(.97) }` with `transition: transform var(--dur-fast) var(--ease-out)`.
- **Popovers:** from `scale(.96)` plus opacity 0, with origin at the trigger. Never from scale(0).
- **Scroll reveals:** 12px translate-y plus opacity, once only, `--stagger` between siblings. **No parallax.**
- **Marginalia draw-on:** leader lines animate `stroke-dashoffset` over 400ms ease-out when a plate enters view. This is the one indulgent animation, and it is instant under reduced motion.
- **Reduced motion:** a global opt-in pattern. Motion lives inside `@media (prefers-reduced-motion: no-preference)`. Under `reduce`, crossfades remain (opacity only, 120ms) and every translate or scale is dropped.
- **Mock-local motion:** "bad" plates may *demonstrate* bad motion (a 700ms bounce), but only after the user presses "Play" and never under reduced motion. Show a static description instead.

---

## 7. Focus, states, targets (the site dogfoods 09)
```css
:focus-visible {
  outline: 2px solid var(--focus);
  outline-offset: 2px;
  border-radius: inherit;
}
@media (forced-colors: active) { :focus-visible { outline-color: Highlight; } }
html { scroll-padding-block: 72px 96px; } /* sticky top bar + mobile bottom bar (2.4.11) */
```
- **Targets:** ≥ 44×44 for every site control on touch and ≥ 32×32 on fine pointers. Never under 24.
- **Hover styles** only inside `@media (hover: hover) and (pointer: fine)`.
- **States:**
  - Hover: `--paper-sunk` background.
  - Active: scale .97.
  - Selected: `--accent-tint` background plus a 2px `--accent` underline or left bar.
  - Disabled: avoid it. Explain instead.
- **Links in prose:** underlined, `text-decoration-thickness: 1px; text-underline-offset: 3px`. On hover the thickness goes to 2px and the color to `--accent`.

---

## 8. Signature components (build list)
1. **Plate**:
   - A frame with header row: `Fig. 4.2` (mono) · stamp (`✕ DON'T` / `✓ DO`) · device toggle (Desktop/Phone, segmented, 2 options).
   - The live mock inside a container-queried frame.
   - Caption below in Instrument Serif italic.
   - A "Reset" icon button with a label.
2. **Marginalia layer**: an absolutely positioned SVG overlay with leader lines from a numbered pin (①②③ in vermilion circles, 24px, focusable buttons) to notes in the margin. On mobile the notes collapse into a numbered list under the plate.
3. **Stamp**: mono caps, 2px border, `--r-xs`, slight rotation (−2°) for the hand-stamped feel. ✕/✓ glyph plus word.
4. **Principle tag**: mono caps chip linking to the principle glossary ("FITTS'S LAW ↗").
5. **Approaches table**: 3 columns (name / when / tradeoffs), hairline rules, no boxes. Collapses to stacked definition lists on mobile.
6. **Spec callouts**: inline mono tokens with a highlighter background (`44 × 44pt`, `cubic-bezier(.23,1,.32,1)`), copy on click with a "Copied" status in a live region.
7. **Device frame**: phone at 390×844 with a 44px radius, a notch or Dynamic Island hint, and safe-area insets visualized as hatched bands when "Show safe areas" is toggled.
8. **⌘K search**: APG combobox with a result count announced.
9. **Theme toggle**: three states (System / Paper / Darkroom), persisted, no flash (inline head script).

---

## 9. Hard requirements checklist
- [ ] Lighthouse a11y 100, CLS < 0.02, INP < 100ms on mid-tier Android
- [ ] Zero horizontal scroll at 320px (except plate interiors, which scale)
- [ ] All pairs verified: body ≥ 4.5:1 (target 7:1+), UI boundaries ≥ 3:1, APCA body ≥ Lc 75
- [ ] Tab through every page: visible ring, logical order, no traps, dialogs return focus
- [ ] Reduced motion: no translate, scale, or parallax anywhere
- [ ] 16px+ inputs, `100dvh` shells, safe-area padding on bars, no hover-only features
- [ ] Every icon button has a name. Every status has icon plus text
- [ ] Fonts subset; total font payload < 120KB; metric fallbacks

---

## Sources
- Fonts — Instrument Serif https://fonts.google.com/specimen/Instrument+Serif ; Geist https://vercel.com/font ; Newsreader https://fonts.google.com/specimen/Newsreader ; Fontaine https://github.com/unjs/fontaine
- Utopia fluid type — https://utopia.fyi/blog/designing-with-fluid-type-scales/
- Refactoring UI — https://www.refactoringui.com/
- Practical Typography — https://practicaltypography.com/summary-of-key-rules.html
- Radix Colors scale — https://www.radix-ui.com/colors/docs/palette-composition/understanding-the-scale
- OKLCH (Evil Martians) — https://evilmartians.com/chronicles/oklch-in-css-why-quit-rgb-hsl
- APCA — https://git.apcacontrast.com/documentation/APCA_in_a_Nutshell.html
- Josh Comeau shadows — https://www.joshwcomeau.com/css/designing-shadows/
- Emil Kowalski — https://emilkowal.ski/ui/7-practical-animation-tips ; Vaul https://vaul.emilkowal.ski/
- Rauno Freiberg — https://rauno.me/craft/interaction-design
- Linear redesign — https://linear.app/now/how-we-redesigned-the-linear-ui
- Vercel Geist — https://vercel.com/geist/introduction
- Material 3 motion (MDC) — https://github.com/material-components/material-components-android/blob/master/docs/theming/Motion.md
- WebKit safe areas — https://webkit.org/blog/7929/designing-websites-for-iphone-x/
- web.dev viewport units — https://web.dev/blog/viewport-units
- WCAG 2.2 Focus Appearance — https://www.w3.org/WAI/WCAG22/Understanding/focus-appearance.html ; Focus Not Obscured — https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html


## Addendum: layout stability for changing text (found in review, Dec 2026)

The home hero's live specimen swapped status lines of different lengths ("Press it. It answers back." ↔ "Saved just now · visible to 4 teammates"). The wrap changed from 1 to 2 lines, so the card's height changed, and the two halves were sized independently. That is the `stable-text-metrics` anti-pattern on our own page.

**Rules for the site (and every demo):**
1. **Reserve the longest state.** When text swaps in place (status, button labels, counters), stack every variant in one grid cell (`grid-area: 1/1`) with the inactive ones `visibility: hidden; aria-hidden`. The box is always as tall and wide as the longest variant. The specimen's `StableText` and the Save button's label stack both do this.
2. **Counters use `tabular-nums`**, so 9 → 10 → 11 never nudges a neighbour.
3. **Side-by-side comparisons share rows** (CSS subgrid). Don't/Do halves must line up regardless of their content.
4. **Live regions announce, layout doesn't move.** Feedback changes color, icon and text, never the size of the container.
5. **Verify by measuring.** Cycle every state and assert the bounding boxes are identical (this fix measured 1 distinct height across idle → saving → saved → "Saved 11×").
