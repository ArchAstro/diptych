# 11 — Color for Complex Multi-User Web Apps

> Scope: desktop and mobile web apps with many users, many states, user-generated color (labels, avatars), and tenant branding. This goes deeper than [07-visual-design §3–4](./07-visual-design.md), which already covers the Radix 12-step roles, basic OKLCH syntax, WCAG/APCA thresholds, and dark-mode basics. Those points are not repeated here except as anchors.
>
> All hex/OKLCH/contrast numbers marked **(computed)** were calculated for this doc with Ottosson's published Oklab matrices and the WCAG 2 relative-luminance formula, then gamut-clamped to sRGB by reducing chroma. Treat them as starting values, not brand-final.

---

## 0. TL;DR — 15 rules

1. **Author in OKLCH, never HSL.** HSL `l:50%` spans OKLCH L 0.44 (indigo) to 0.83 (yellow) (computed, §1.2). Same L in OKLCH ≈ same contrast against white across hues.
2. **Lightness is the contrast knob; chroma and hue are the "brand" knobs.** Fix L per scale step and contrast becomes predictable ([Stripe](https://stripe.com/blog/accessible-color-systems), [Material HCT](https://material.io/blog/science-of-color-design)).
3. **Encode contrast as step distance:** Stripe: ≥5 levels apart = small-text safe, ≥4 = icons/large text. Material HCT: tone Δ40 ⇒ ≥3:1, Δ50 ⇒ ≥4.5:1.
4. **Neutrals carry ~90% of the pixels.** Tint them toward the accent hue at C 0.005–0.015, pick the gray family by accent hue (Radix: slate↔blue, sage↔green, mauve↔purple/red, sand↔yellow/orange, olive↔lime).
5. **One accent hue per view does the "act here" job.** Status hues mean status only. Decorative "accent" palettes (Atlassian's `accent.*`) carry no meaning and must never stand in for status.
6. **States are lightness deltas on the same hue,** not new hues: hover ±1 step, pressed ±2, selected = tinted bg + non-color cue (Carbon: hover ½ step, selected 1 step, active 2 steps).
7. **Disabled ≠ invisible.** Exempt from WCAG, but aim APCA Lc ≥ 30 (~2.5:1) for its label plus a non-color cue (no shadow, `cursor: not-allowed`, tooltip why).
8. **Never rely on hue alone.** ~8% of men and ~0.5% of women have red-green CVD; **deuteranomaly alone is ~5% of men** ([Wikipedia epidemiology table](https://en.wikipedia.org/wiki/Color_blindness)). Pair hue with icon shape + text, and separate status colors in **lightness**, not just hue.
9. **Dark mode is a second palette, not an inversion:** surfaces L 0.17→0.29 rising with elevation; accents raise L and drop C; text ≈ L 0.94 / 0.72.
10. **User-picked colors (labels, tenant brands) are inputs, not outputs.** Keep the hue and remap L and C into safe bands (Evil Martians: `oklch(from var(--user) 0.8 0.17 h)` + black text).
11. **Auto text color on arbitrary backgrounds:** OKLCH L threshold ≈ 0.62–0.70 ([Lea Verou](https://lea.verou.me/blog/2024/contrast-color/)), but midtones (WCAG Y ≈ 0.17–0.20) pass with neither black nor white. Clamp the background out of that band instead.
12. **Tenant theming: constrain, don't trust.** Brand hue goes in, L/C are clamped per role, and contrast is validated at save time with a live preview.
13. **Data viz:** categorical = equal-ish L, max ~7–10 hues, ordered for neighbor contrast (Carbon's 14-color order). Sequential = monotonic L. Diverging = light neutral midpoint. **No rainbow/jet** ([Borland & Taylor 2007](https://sci.utah.edu/~kpotter/Library/Papers/borland:2007:RCCH/index.html)).
14. **Gradients interpolate in Oklab/OKLCH** (`linear-gradient(in oklab, …)`) to avoid the sRGB gray dead zone. Keep gradients low-contrast behind text and add noise/dither to big ones.
15. **Focus ring is its own token,** never the brand or selection color reused ([Atlassian](https://atlassian.design/foundations/color)). Use a two-tone ring (WCAG C40) when backgrounds vary.

---

## 1. Color models: why HSL lies and what replaces it

### 1.1 The models at a glance

| Model | Perceptual? | Good for | Fatal flaw for UI |
|---|---|---|---|
| sRGB hex / `rgb()` | No | Storage, interchange | No intuitive axes; mixing passes through a gray "dead zone" |
| HSL / HSV | No | Color pickers (legacy) | `L`/`V` ignores hue luminance: yellow at l50 is ~6× brighter than blue at l50; HSV lightness RMS error 11.59 vs Oklab 0.20 ([Ottosson](https://bottosson.github.io/posts/oklab/)) |
| CIELAB / LCH (1976) | Mostly | Print, Stripe's 2019 palette | Blue hue drifts to purple when you change L/C (hue ~270–330) ([Evil Martians](https://evilmartians.com/chronicles/oklch-in-css-why-quit-rgb-hsl)) |
| **Oklab / OKLCH** (Ottosson, 23 Dec 2020) | Yes (fit to CAM16 + IPT data) | **UI palettes, CSS, gradients** | Can still exceed gamut at high C; assumes normal viewing conditions |
| HCT (Google, 2021) | Yes (CAM16 hue/chroma + L* tone) | Material 3 dynamic color | Library-bound (material-color-utilities); not a CSS function |

- Oklab RMS errors vs CAM16 predictions: lightness 0.20 (CIELAB 1.70), chroma 0.81 (CIELAB 1.84), hue 0.49 (CIELAB 0.69) ([Ottosson](https://bottosson.github.io/posts/oklab/)). Ottosson notes the reference data came partly from CAM16, so this is model agreement, not proof against human data.
- Adoption: CSS Color 4/5 (`oklab()`, `oklch()`, all evergreen browsers), Photoshop default gradient interpolation, Unity gradients, Godot picker ([Ottosson 2025 intro](https://bottosson.github.io/posts/oklab/)).
- CSS `color-mix()` and gradients default to **Oklab** for interpolation when you use CSS Color 4 syntax ([MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/color-interpolation-method)). Legacy-only gradients (hex/rgb stops) stay sRGB for backward compatibility. Write `in oklab` explicitly.

### 1.2 HSL failure, measured (computed)

Same HSL `s:70% l:50%` at nine hues:

| Hue | HSL hex | OKLCH L | Contrast vs white | vs black |
|---|---|---|---|---|
| red 0° | `#d92626` | 0.572 | 4.93 | 4.26 |
| orange 30° | `#d98026` | 0.682 | **2.97** | 7.07 |
| yellow 55° | `#d9ca26` | 0.826 | **1.69** | 12.43 |
| green 130° | `#26d944` | 0.773 | **1.89** | 11.09 |
| teal 175° | `#26d9ca` | 0.799 | **1.77** | 11.86 |
| blue 220° | `#2662d9` | 0.530 | 5.48 | 3.83 |
| indigo 245° | `#3526d9` | 0.442 | 8.64 | 2.43 |
| purple 280° | `#9d26d9` | 0.547 | 5.66 | 3.71 |
| pink 330° | `#d92680` | 0.591 | 4.63 | 4.54 |

→ White-text contrast ranges **1.69 to 8.64** at "the same lightness." A "button-500" built this way passes for blue and fails for green.

Same exercise at **OKLCH L 0.55, C 0.15** (chroma auto-reduced where out of sRGB):

| Hue | Hex | Contrast vs white |
|---|---|---|
| red 25 | `#b94642` | 5.23 |
| orange 55 | `#ac5701` | 5.10 |
| yellow 95 | `#867003` | 4.85 |
| green 145 | `#278733` | 4.57 |
| teal 185 | `#058379` | 4.64 |
| blue 255 | `#2971c6` | 4.92 |
| indigo 275 | `#5a66c7` | 5.05 |
| purple 305 | `#8656b7` | 5.21 |
| pink 350 | `#af467e` | 5.25 |

→ Spread **4.57–5.25**. Every hue passes AA with white text. That is the whole argument for OKLCH in one table.
- Caveat: yellow at L 0.55 reads as olive/mustard. **Yellow cannot be both bright and dark-text-free.** Radix and Evil Martians both flag sky, mint, lime, yellow, and amber as **dark-text** hues at their solid step ([Radix composing](https://www.radix-ui.com/colors/docs/palette-composition/composing-a-palette)). Evil Martians: any background with L ≥ 0.87 has good contrast with black.

### 1.3 Practical OKLCH facts

- Hue anchors: red ~25, orange ~55, yellow ~90–100, green ~145, teal ~185, cyan ~215, blue ~250–260, indigo ~275, purple ~305, pink ~350.
- **Max in-gamut chroma depends on L and H.** At L 0.44 only blue reaches high chroma in sRGB ([Evil Martians](https://evilmartians.com/chronicles/oklch-in-css-why-quit-rgb-hsl)). Yellow peaks near L 0.9, blue near L 0.45. A scale generator must **clamp C per step**, not use one C.
- P3: ~30% more colors than sRGB. Ship sRGB default and boost in `@media (color-gamut: p3)`, e.g. `oklch(0.62 0.19 145)` → `oklch(0.62 0.26 145)`. Chrome/Safari still **clip** out-of-gamut (hue shifts) instead of the spec's OKLCH chroma reduction, so gamut-map yourself.
- Relative color: `oklch(from var(--accent) calc(l - 0.1) c h)`. Use `0.1`, not `10%`, inside `calc()`.
- Tooling: oklch.com, Huetone (Oklab), OkColor (Figma), culori / Color.js (`toGamut`), Leonardo, ColorBox (now OKLCH curves), stylelint-gamut.

---

## 2. Building palettes (scales, steps, neutrals)

### 2.1 Step counts in major systems

| System | Steps | Notes |
|---|---|---|
| Refactoring UI | 9 (100–900) | Pick 500 = "works as a button bg", then 900 (darkest text) and 100 (tinted alert bg), then fill 700/300, then the rest. "Trust your eyes, not the numbers." ([RUI](https://www.refactoringui.com/previews/building-your-color-palette)) |
| Tailwind v4 | 11 (50–950) × 26 families | Defined in OKLCH, e.g. `--color-blue-500: oklch(62.3% 0.214 259.815)`. 9 neutral families: slate, gray, zinc, neutral, stone, taupe, mauve, mist, olive ([Tailwind](https://tailwindcss.com/docs/colors)) |
| Radix | 12 per scale + alpha twins | Steps mapped to **jobs** (bg, component, border, solid, text). Step 11 guaranteed **APCA Lc 60**, step 12 **Lc 90** on step 2 ([Radix scale](https://www.radix-ui.com/colors/docs/palette-composition/understanding-the-scale)) |
| Primer | Neutral 0–13 | 0–5 bg, 7–8 borders (8 = min for interactive control borders), 9–10 text, 11–13 high-contrast-theme text ([Primer](https://primer.style/foundations/color/overview)) |
| IBM Carbon | 10 (10–100) | Themes White, G10, G90, G100. Hover ½ step, selected 1 step, active 2 steps ([Carbon](https://carbondesignsystem.com/elements/color/overview/)) |
| Material 3 | Tones 0–100 (HCT) | Light primary T40/on T100/container T90/on-container T10; dark primary T80/on T20/container T30/on-container T90 |
| Stripe | ~10 levels in Lab | Same L curve for every hue. ≥5 levels apart = small text OK, ≥4 = icons/large text ([Stripe](https://stripe.com/blog/accessible-color-systems)) |

**Pattern:** every mature system defines L per step globally and lets hue/chroma vary. That gives the "step distance = contrast" rule that lets engineers ship without a contrast checker.

### 2.2 A worked 12-step blue in OKLCH (computed, H 255)

| Step | Job | OKLCH | Hex | vs white |
|---|---|---|---|---|
| 1 | app bg | `oklch(0.985 0.006 255)` | `#f7fafe` | 1.05 |
| 2 | subtle bg | `oklch(0.970 0.014 255)` | `#eff6ff` | 1.09 |
| 3 | component bg | `oklch(0.940 0.029 255)` | `#dfedff` | 1.19 |
| 4 | hover bg | `oklch(0.910 0.043 255)` | `#cfe3fe` | 1.31 |
| 5 | selected/pressed bg | `oklch(0.870 0.063 255)` | `#b9d7fe` | 1.48 |
| 6 | subtle border | `oklch(0.820 0.091 255)` | `#9cc7ff` | 1.75 |
| 7 | interactive border | `oklch(0.760 0.115 255)` | `#7eb4f9` | 2.15 |
| 8 | strong border / focus | `oklch(0.680 0.140 255)` | `#589aed` | 2.89 |
| 9 | solid (button) | `oklch(0.560 0.170 255)` | `#1a73d5` | **4.71** |
| 10 | solid hover | `oklch(0.510 0.168 255)` | `#0064c3` | 5.82 |
| 11 | low-contrast text | `oklch(0.470 0.140 255)` | `#155aa7` | 6.88 |
| 12 | high-contrast text | `oklch(0.300 0.080 255)` | `#0d2e55` | 13.64 |

- Chroma rises toward the middle and falls at both ends. High C at L > 0.95 or L < 0.25 is out of gamut and garish.
- Step 8 on white is 2.89:1, **under the 3:1 non-text minimum** for a focus ring alone. Use step 9 for rings on white or a two-tone ring (§8).
- Generate all hues with the **same L column**. Only C (clamped to gamut) and H change. Hand-tune yellows and limes (shift their hue slightly toward orange/green at dark steps so they don't go olive; Refactoring UI recommends rotating hue toward brighter neighbors to lighten, darker ones to darken).

### 2.3 Neutrals: tinted, not pure (computed)

| OKLCH L | Pure gray | Cool (H 255, C≈0.012) | Warm (H 70, C≈0.010) |
|---|---|---|---|
| 0.985 | `#fafafa` | `#f7fafe` | `#fff9f3` |
| 0.96 | `#f2f2f2` | `#edf2fa` | `#f6f1eb` |
| 0.92 | `#e4e4e4` | `#dfe5ed` | `#e9e4de` |
| 0.87 | `#d4d4d4` | `#cfd5dc` | `#d9d3cd` |
| 0.70 | `#9e9e9e` | `#9a9fa6` | `#a39d98` |
| 0.55 | `#717171` | `#6d7279` | `#75716b` |
| 0.40 | `#484848` | `#43484e` | `#4b4742` |
| 0.21 | `#181818` | `#15191e` | `#1b1813` |

- **Why tint:** pure neutrals next to a saturated accent look dead or "dirty" by simultaneous contrast (Albers, §12). A neutral pulled toward the accent hue reads as part of the same family.
- **How much:** C 0.005–0.015 in light, up to ~0.02 in dark surfaces. Past ~0.03 it stops reading as neutral. Radix warns that **saturated grays clash with colorful components like badges, especially in dark mode**.
- **Match gray to accent** (Radix): mauve ↔ tomato/red/crimson/pink/plum/purple/violet · slate ↔ iris/indigo/blue/sky/cyan · sage ↔ mint/teal/jade/green · olive ↔ grass/lime · sand ↔ yellow/amber/orange/brown. A pure gray is fine for a neutral, functional look.
- **Text step:** Radix suggests gray-12 text for apps (functional) and accent-12 text for marketing (colorful).

### 2.4 How many hues does a multi-user app need?

Refactoring UI: greys 8–10, primary 5–10 shades, plus accents, and "complex UIs may need up to ten colors each with 5–10 shades." Radix: "most projects eventually need most scales" for **multiplayer user colors, task labels, status badges**. Budget:

1. Neutral (1 family, 12 steps)
2. Accent/brand (1)
3. Status: danger, warning, success, info (4)
4. Categorical/user-color set for labels, avatars, cursors, charts: 8–12 hues at matched L (§10, §11)
5. Optional: "discovery/new" (Atlassian purple), "done" (Primer purple for merged)

### 2.5 Generators compared

| Tool | Input | Output | Best for |
|---|---|---|---|
| Adobe **Leonardo** | Key colors + **target contrast ratios** | Swatches that hit those ratios against a chosen bg; adaptive themes with global brightness/contrast/saturation; W3C token export ([leonardocolor.io](https://leonardocolor.io/)) | Systems that must guarantee contrast across modes and user adjustments |
| Lyft **ColorBox** | Hue/sat/lightness curves (easing) per step; now OKLCH curves | Steps with WCAG ratio overlay, one-click dark variant ([colorbox.io](https://colorbox.io/oklch-color-palette-generator)) | Hand-shaped multi-hue scales |
| Material **HCT** | One seed | 5 tonal palettes (primary, secondary, tertiary, neutral, neutral-variant), 9 scheme variants (Tonal Spot default, Fidelity, Content, Vibrant, Expressive, Neutral, Monochrome, Rainbow, Fruit Salad) plus `contrastLevel` ([MCU](https://www.github.com/material-foundation/material-color-utilities/blob/main/make_schemes.md)) | Tenant/user theming from a single color |
| **Linear** LCH generator | 3 inputs: base, accent, **contrast** | All ~98 former theme variables, plus elevation surfaces ([Linear](https://linear.app/now/how-we-redesigned-the-linear-ui)) | Custom user themes plus high-contrast mode |
| Radix | None (fixed, hand-tuned) | 30+ scales, light/dark/alpha/P3 | Teams that want proven defaults. Radix says custom brand scales should sit **alongside**, not replace, its grays/semantics |

---

## 3. Semantic token architecture

### 3.1 Three layers (Primer, Atlassian, Carbon converge)

```
base/primitive      blue-9, gray-3            ← never used by components
   ↓ (mode-aware mapping)
functional/semantic bgColor-accent-emphasis, fgColor-muted, borderColor-default
   ↓ (rare)
component           focus-outlineColor, button-primary-bg-hover
```
- Primer: base tokens "don't respect color modes", functional do, component tokens are a last resort ([Primer](https://primer.style/foundations/color/overview)).
- **Naming grammar** (Atlassian): `color.<property>.<role>.<emphasis>.<state>` → `color.background.danger.bold.hovered`. Properties: background, text, icon, border. Emphasis: subtlest < subtle < default < bold. States: hovered, pressed, selected, focused, disabled ([Atlassian](https://atlassian.design/foundations/color)).
- **Inverse / on-X tokens** for anything on a bold fill: `color.text.inverse`, Primer `fgColor-onEmphasis`, M3 `on-primary`. Yellow is special: Atlassian's `warning.inverse` is **dark** text because white fails on yellow.

### 3.2 Recommended role set for a multi-user app

| Role | Muted bg | Emphasis bg | Fg (text/icon) | Border | Meaning |
|---|---|---|---|---|---|
| neutral | gray-3 | gray-9/12 | gray-11/12 | gray-6/7 | default UI |
| accent | blue-3 | blue-9 | blue-11 | blue-7 | primary action, links, selection |
| danger | red-3 | red-9 | red-11 | red-7 | errors, destructive |
| warning/attention | amber-3 | amber-9 (**dark text**) | amber-11 | amber-7 | caution, pending |
| success | green-3 | green-9 | green-11 | green-7 | done, healthy |
| info | cyan/blue-3 | — | cyan-11 | cyan-7 | neutral notice |
| discovery/done | purple-3 | purple-9 | purple-11 | purple-7 | new feature / merged |
| focus | — | — | — | `focus` (dedicated) | keyboard focus only |
| selected | accent-4/5 | — | accent-12 | accent-8 | current item |

- Primer's quirk: GitHub's **primary button is `success` green**, not accent. That reminds us that "brand = primary action" is a convention, not a law.
- Atlassian rule: **don't use link, brand, or focus tokens to signal selection**, and pair selection with a non-color cue (check, underline, border, shape).

### 3.3 Brand color vs UI color

- **Brand color is identity; UI accent is affordance.** They can coincide but needn't. Linear limited its blue "chrome" in the color math for a "neutral, timeless" look. Stripe's UI accent (indigo-ish) is calmer than its marketing gradients.
- When brand hue is a dark-text hue (yellow, lime, cyan), **don't use it as the button fill with white text.** Use it in the logo, illustrations, and a thin accent stripe, and pick a darker accent sibling for interactive fill.
- Brand red is a trap: it collides with `danger`. Shift brand to crimson/rose and keep danger on a distinct red-orange, or keep brand out of interactive UI (Apple HIG: avoid using the same color to mean different things, [HIG Color](https://developer.apple.com/design/human-interface-guidelines/color)).

---

## 4. State colors

### 4.1 Lightness deltas (one hue, many states)

| State | Neutral control | Solid accent button | Rule source |
|---|---|---|---|
| rest | gray-3 bg / gray-7 border | accent-9 | Radix |
| hover | gray-4 | accent-10 (ΔL ≈ −0.05) | Radix, Carbon "½ step" |
| pressed/active | gray-5 | accent-10/11 (ΔL ≈ −0.08) + 1px translate or inset | Carbon "2 steps" |
| selected | accent-4/5 bg + accent-12 text + **check/left bar** | — | Atlassian |
| focus | + focus ring (not a bg change) | + ring with 2px offset | WCAG 2.4.7/2.4.13 |
| disabled | gray-2 bg, gray-8 text, no border shadow | gray-3 bg, gray-8 text (**drop accent hue**) | Carbon, Primer |
| loading | keep rest color, add spinner, `aria-busy` | same | — |

- Implementation: `--btn-hover: oklch(from var(--accent) calc(l - 0.05) c h)`. In **dark mode hover goes lighter** (`+0.05`). Carbon formalizes it: hover is half a step lighter for values from Black–Gray 70 and darker for Gray 60–White.
- **Selected + focused** together: keep selection treatment and add the ring ([Atlassian](https://atlassian.design/foundations/color)).
- Multi-select tables: selected row = accent-3 bg + checkbox checked + accent-8 left border 2px. Hover on a selected row = accent-4. Don't let hover and selected be the same color.

### 4.2 Disabled: the "too faint / too similar" problem (computed)

| Disabled text | On | Ratio | Verdict |
|---|---|---|---|
| `#d1d5db` | white | 1.47 | invisible; users think the button is missing |
| `#9ca3af` | white | 2.54 | ≈ APCA Lc 30-ish floor; readable as "inactive" |
| `#6b7280` | white | 4.83 | too strong; looks enabled (no distinction) |
| `#8b8f96` | `#eceef1` | 2.79 | good disabled-button pair |

- WCAG 1.4.3/1.4.11 exempt disabled ("inactive") controls, but the user still needs to **read what's unavailable and why**. APCA's floor for disabled/placeholder text is Lc 30 ([APCA](https://git.apcacontrast.com/documentation/WhyAPCA)).
- Disabled must differ from enabled by **more than color**: remove the accent hue entirely (gray it), remove elevation, and show `cursor: not-allowed`. Prefer **enabled-with-validation-message** or a tooltip explaining why ("Only admins can invite"). A disabled button can't receive focus, so screen-reader users never hear the reason. Consider `aria-disabled="true"` plus a focusable control.
- Material: disabled = 38% on-surface opacity (content) and 12% (container). Opacity-based disabled gets muddy over colored or image backgrounds. Prefer solid tokens.

---

## 5. Accent restraint and the 60-30-10 heuristic

- **60-30-10** (60% dominant, 30% secondary, 10% accent) comes from interior decorating. No primary source is known and it was later borrowed for UI ([search summary](https://www.freecodecamp.org/news/the-60-30-10-rule-in-design/), [critique](https://bootcamp.uxdesign.cc/problems-with-the-60-30-10-rule-25206d02bbfd)). For dense product UI the realistic split is closer to **~90% neutral / ~8% accent / ~2% status**, and accent pixels go to the **few things you want clicked or noticed**.
- Why scarcity works: von Restorff (isolation effect). Accent is a pre-attentive feature only when it's rare.
- Signs of accent inflation:
  1. More than 1 solid accent button per region
  2. Accent-colored icons in nav plus accent links plus accent badges plus accent chart lines
  3. Using brand color for headings (it then competes with links)
  4. Status hues used decoratively (green "New" tags that aren't "success")
- Fixes: secondary actions → neutral or ghost. Decorative variety → Atlassian-style **meaningless `accent.*` palette at low emphasis** (subtle bg, not bold). Links → accent-11 text, not bold fills.
- Linear's redesign explicitly reduced the accent's share in the computed palette and increased content contrast instead ([Linear](https://linear.app/now/how-we-redesigned-the-linear-ui)).

---

## 6. Contrast in depth

### 6.1 WCAG 2 math and where it breaks

- Ratio = (L1 + 0.05) / (L2 + 0.05) on relative luminance. AA: text 4.5, large text (≥24px, or ≥18.66px bold) 3.0, non-text 3.0. No rounding.
- **Failure modes:**
  - **Overstates dark-on-dark.** Mid-gray on near-black passes 4.5 but reads faint (APCA author: "cannot be used for guidance designing dark mode").
  - **Midtone dead band:** colors with luminance Y ≈ 0.17–0.20 get ~4.5 with **both** black and white. Example (computed): `#2b8786` → white 4.27, black 4.91. `#0e8a16` → 4.50 / 4.67. Neither is comfortable. AAA (7:1) is unreachable with black or white for Y in (0.1, 0.3) ([Lea Verou](https://lea.verou.me/blog/2024/contrast-color/)).
  - **Ignores size/weight**, beyond one binary large-text cutoff.
  - **Polarity-blind:** light-on-dark and dark-on-light with the same ratio don't look equally readable.
- **Tailwind-500 trap (computed):** `#ef4444` red-500 on white = 3.76, `#3b82f6` blue-500 = 3.68, `#22c55e` green-500 = 2.28, `#f59e0b` amber-500 = 2.15. The "obvious" mid swatch **fails as text and as white-text button fill**. Use 600–700 for text and fills.

### 6.2 APCA

- Lc 0–106ish, polarity-aware, roughly perceptually linear (Lc 60 ≈ same readability across colors). Levels: Lc 90 preferred body, 75 min body, 60 content, 45 headlines and icons, 30 placeholder/disabled, 15 non-text minimum (≥5px). AAA-ish = +15 ([APCA Why](https://git.apcacontrast.com/documentation/WhyAPCA)).
- Dark mode: **keep large text below Lc 90** (too much glare).
- Status: candidate for WCAG 3, not normative. **Ship WCAG 2 AA for compliance, use APCA to catch dark-mode and thin-font false passes.**
- WebAIM Million: low-contrast text on ~80% of the top million home pages. The APCA author claims ~86% fail partly because of the math itself.

### 6.3 Contrast checklist for a component

1. Text vs its own bg (4.5 or 3 if large)
2. Icon-only button glyph vs bg (3)
3. Control boundary vs page: input border, checkbox outline, toggle track (3). Primer neutral step 8 is the minimum for interactive borders.
4. **State change**: focus indicator change (3, 2.4.13 AAA). Selected vs unselected: no WCAG ratio, but add a non-color cue.
5. Chart marks vs bg and vs **adjacent** marks (3 recommended)
6. All of the above in **dark mode, high-contrast mode, and on tinted surfaces** (alerts, selected rows)

---

## 7. Color-not-alone and color-blind-safe status

### 7.1 Prevalence (Wikipedia epidemiology table, citing standard surveys)

| Type | Males | Females |
|---|---|---|
| Red-green total | ~8% | ~0.5% |
| Deuteranomaly (weak green) | 5.0% | 0.35% |
| Protanomaly (weak red) | 1.3% | 0.02% |
| Protanopia | 1.3% | 0.02% |
| Deuteranopia | 1.2% | 0.01% |
| Tritanopia | 0.008% | 0.008% |
| Achromatopsia | <0.0001% overall | |

- Note: the often-quoted "deuteranopia ≈ 6%" conflates deuteranomaly + deuteranopia (≈6.2% "deutan" total). Prevalence also varies by ancestry: ~8% Caucasian males, ~5% Asian, ~4% African ([Okabe & Ito](https://jfly.uni-koeln.de/color/)).
- In a 10,000-seat B2B app with a ~50/50 gender split, expect **~400 red-green CVD users**.

### 7.2 Rules for status systems

1. **Separate status hues in lightness.** Deutans/protans lose the red-green axis but keep lightness. Danger at L 0.55, warning at L 0.80 (amber), success at L 0.62, info at L 0.58. Then even in grayscale they differ.
2. **Shape + icon per status**, not one dot shape: ✕ in octagon/circle (error), ▲ triangle (warning), ✓ circle (success), i circle (info), ◷ clock (pending), ⊘ (blocked/suspended).
3. **Text label always** (at least in the accessible name). Tooltips are not enough on mobile.
4. Prefer **blue/orange** over green/red for binary good/bad when you control the palette (diffs, up/down). GitHub's Protanopia & Deuteranopia themes (2022) swap red/green for orange/blue. Users still reported collisions, e.g. "Open" color vs failed-check crosses ([GitHub changelog](https://github.blog/changelog/2022-04-19-protanopia-deuteranopia-colorblind-themes-beta/), [community #44944](https://github.com/community/community/discussions/44944)). Themes don't fix **user-picked label colors** ([community #65557](https://github.com/orgs/community/discussions/65557)).
5. Okabe & Ito: avoid pure red `#FF0000`, use **vermilion** and **magenta/green** pairs, alternate warm/cool, label directly on the graphic instead of in a key, use thick lines and big symbols, and never convey information by color alone ([jfly](https://jfly.uni-koeln.de/color/)).
6. Test with simulation (Chrome DevTools → Rendering → Emulate vision deficiencies, Leonardo's CVD difference meter) **and with real CVD users**. Simulations are an aid, not truth.

---

## 8. Focus ring color

- Dedicated token: `color.border.focused` (Atlassian), `focus-outlineColor` (Primer), `$focus` (Carbon: Blue 60 on light, **white** on dark, plus `$focus-inset`). Never reuse selection or brand.
- **Sizing (WCAG 2.4.13 AAA, a good AA-plus target):** area ≥ a 2 CSS px perimeter of the component, and ≥ **3:1 change** between the same pixels focused vs unfocused. Inset rings need ~3px. Shadows/glows outside the component don't count ([W3C](https://www.w3.org/WAI/WCAG22/Understanding/focus-appearance.html)).
- **Two-tone ring (technique C40):** `outline: 2px solid var(--focus); outline-offset: 2px; box-shadow: 0 0 0 4px var(--bg-inverse-ish)` or `outline` + white inner ring. It survives any background, including images, tenant brand headers, and colored table rows.
- Computed: blue-9 `#1a73d5` → 4.71 on white, 4.07 on dark `#0d0f15`. blue-8 `#589aed` → 6.62 on that dark surface but only **1.63 against blue-9 fill**. A same-hue ring **disappears around a blue button**, so the offset gap (bg color) is mandatory.
- Use `:focus-visible` so mouse clicks don't show rings. Never `outline: none` without a replacement (failure F78).

---

## 9. Dark mode palettes (beyond 07 §4)

### 9.1 Surface ladder (computed, OKLCH H 265 C 0.012)

| Level | Use | OKLCH | Hex |
|---|---|---|---|
| 0 | page / app bg | `oklch(0.17 0.012 265)` | `#0d0f15` |
| 1 | sidebar / cards | `oklch(0.20 0.012 265)` | `#13161c` |
| 2 | raised card, table header | `oklch(0.23 0.012 265)` | `#1a1d23` |
| 3 | popover, menu | `oklch(0.26 0.012 265)` | `#21242a` |
| 4 | modal, toast | `oklch(0.29 0.012 265)` | `#282b31` |
| text | primary / secondary | `oklch(0.94 0.006 265)` / `oklch(0.72 0.012 265)` | `#e9ebef` / `#a1a5ac` |

- Text contrast: `#e9ebef` on `#13161c` = 15.18, `#a1a5ac` = 7.33 (computed). Note the classic bad `#666` on `#000` = 3.66.
- Precedents: Material 2 dark overlays white at 0% (0dp) → 5% (1dp) → 7% (2dp) → 8% (3dp) → 9% (4dp) → 11% (6dp) → 12% (8dp) → 14% (12dp) → 15% (16dp) → 16% (24dp) over `#121212` ([M2 dark theme](https://m2.material.io/design/color/dark-theme.html)). Carbon G100 `#161616`: layers step **one gray lighter each** (G90 → G80 → G70). Carbon: "don't apply components darker than the background" in dark themes ([Carbon](https://carbondesignsystem.com/elements/color/overview/)).
- **Light themes don't mirror this.** Carbon's light layers *alternate* White ↔ Gray 10 rather than stepping darker; shadows carry elevation in light.
- Primer: light and dark neutral scales are inverted so the **same functional token** works in both.

### 9.2 Accent and status remap in dark

- Accent fill: raise L ~+0.08 to +0.12 and drop C 10–20%. M3: primary T40 (light) → T80 (dark), on-primary T100 → T20, so the **button text flips to dark** in dark mode.
- Status muted backgrounds in dark: **low-alpha tints** (`oklch(from var(--danger) l c h / 0.15)`) plus status-11 text at L ~0.78. Saturated solid red/green blocks vibrate on near-black.
- Material 2 dark error `#CF6679`: a desaturated pink-red, not `#B00020`.
- APCA: in dark mode avoid Lc > 90 for big text, and **reduce font weight perception issues**: thin fonts look thinner (light on dark "blooms"), so step weight up 50 or avoid 300.
- Multi-tenant + dark: a tenant's brand must have both a light-mode and a dark-mode derivation (§11).

---

## 10. Data-viz color

### 10.1 Three palette types (ColorBrewer)

| Type | Data | Lightness | Hue | Example |
|---|---|---|---|---|
| **Categorical / qualitative** | nominal | ~equal L (small differences OK) | distinct hues | Okabe-Ito, Carbon 14, Tableau 10 |
| **Sequential** | ordered low→high | **monotonic** (light = low in light mode) | 1 hue or a perceptual multi-hue (viridis) | Carbon Blue 10→100 |
| **Diverging** | meaningful midpoint (0, mean, target) | light neutral middle, dark ends | 2 hues | Carbon red↔cyan (hot/cold), purple↔teal (no temperature) |

([ColorBrewer](https://colorbrewer2.org/learnmore/schemes_full.html))

### 10.2 Concrete palettes

- **Okabe-Ito (CVD-safe, 8):** black `#000000`, orange `#E69F00`, sky blue `#56B4E9`, bluish green `#009E73`, yellow `#F0E442`, blue `#0072B2`, vermilion `#D55E00`, reddish purple `#CC79A7` ([ref](https://conceptviz.app/blog/okabe-ito-palette-hex-codes-complete-reference)). Popularized as the "Wong palette" (Nature Methods, 2011). Yellow `#F0E442` fails 3:1 on white, so use it for fills with outlines, not thin lines.
- **Carbon categorical, strict order** (neighbors maximally different): Purple 70 `#6929c4`, Cyan 50 `#1192e8`, Teal 70 `#005d5d`, Magenta 70 `#9f1853`, Red 50 `#fa4d56`, Red 90 `#570408`, Green 60 `#198038`, Blue 80 `#002d9c`, Magenta 50 `#ee538b`, Yellow 50 `#b28600`, Teal 50 `#009d9a`, Cyan 90 `#012749`, Orange 70 `#8a3800`, Purple 50 `#a56eff` ([Carbon dataviz](https://carbondesignsystem.com/data-visualization/color-palettes/)). Note Carbon *alternates lightness* in the order on purpose, so adjacent series differ in L too (CVD-friendly).
- **Carbon alert palette** for status-in-charts: Red 60 `#da1e28` danger, Orange 40 `#ff832b` serious, Yellow 30 `#f1c21b` warning, Green 60 `#198038` success.
- Sequential, Carbon blue: `#edf5ff #d0e2ff #a6c8ff #78a9ff #4589ff #0f62fe #0043ce #002d9c #001d6c #001141`. In dark themes **reverse** it: the lightest color is the largest value.

### 10.3 Rules

1. **Categorical cap:** about 6–8 distinguishable hues. Beyond that, group into "Other," use direct labels, or use small multiples. Carbon allows 14 only in fixed order.
2. **No rainbow/jet for ordered data.** Non-monotonic luminance creates false boundaries and hides detail. 40–59% of pseudocolor viz papers used it anyway (Borland & Taylor 2007). Use viridis/cividis (CVD-adjusted) or cool-warm diverging ([Moreland](https://www.kennethmoreland.com/color-advice/)). Counterpoint: Ware, Stone & Szafir (2023) "[Rainbow colormaps are not all bad](https://ccom.unh.edu/publications/rainbow-colormaps-are-not-all-bad)": good for *reading values off a key*, bad for *seeing shape*.
3. **Consistent color = consistent entity** across every chart in the app (user "Ana" is always teal). Assign once and store it.
4. **Status colors only for status.** Don't plot "Revenue" in success green.
5. **Gradients ≠ sequential palettes** (Carbon): never use a continuous gradient to show progression or divergence where discrete classes are intended.
6. Direct-label lines at their ends and add markers/dash patterns per series (CVD and print).
7. Data ink ≥3:1 vs background. Light series (yellow, light cyan) get a darker outline.

---

## 11. User-generated and tenant color

### 11.1 Labels with user-picked colors (GitHub-style)

**GitHub light theme formula** (reverse-engineered from its CSS, 2023 ([Firsching](https://firsching.ch/github_labels))):

```css
--perceived-lightness: calc((r*0.2126 + g*0.7152 + b*0.0722) / 255);   /* on gamma-encoded sRGB! */
--lightness-threshold: 0.453;
--lightness-switch: max(0, min(calc((var(--perceived-lightness) - var(--lightness-threshold)) * -1000), 1));
color: hsl(0deg 0% calc(var(--lightness-switch) * 100%));
```

- Bug class: near the threshold the switch is fractional, so you get **gray text** (`#2b8786` → `#929292` text). Also it applies luminance weights to gamma-encoded values, which is not real luminance. The fix in linear light puts the threshold ≈ 0.18.
- **OKLCH version** ([Lea Verou](https://lea.verou.me/blog/2024/contrast-color/)):
  ```css
  .label { --l: max(0, sign(0.623 - l)); /* Baseline 2025 sign() */
           color: oklch(from var(--label) var(--l) 0 h); }
  ```
  0.623 is the highest threshold that keeps black text WCAG-safe. ~0.70 matches APCA readability best. Native `contrast-color()` (CSS Color 5) is coming. Use `@supports` to fall forward.
- **Computed GitHub default labels:** `#fbca04` (L 0.857 → black, 13.55), `#0e8a16` (L 0.551 → white, **4.50**, borderline), `#d73a4a` (white 4.57), `#7057ff` (white 4.67), `#a2eeef` (black 16.0), `#e4e669` (black 15.8), `#d876e3` (black 7.62), `#2b8786` (L 0.571 → white **4.27, fails**. Black would be 4.91).
- **Better pattern: normalize, don't just pick text.** Store the user's hue. Render label bg = `oklch(0.92 0.05 h)` and text = `oklch(0.42 0.12 h)` (contrast ≈ 6.5–7.0 for every hue, computed §11.3). In dark mode: bg = hue at alpha 0.18, text `oklch(0.82 0.10 h)`. Users keep "their color," and contrast becomes a constant.
- Also cap the palette: offer ~12–16 curated swatches plus "custom." Custom values get normalized and show a live contrast preview.
- Light labels on white need a **border** (bg L > 0.93 vs page white: add `oklch(from var(--label) calc(l - 0.15) c h)` border) or they vanish.

### 11.2 Tenant/customer brand theming

Customer pastes `#ffd400` (yellow) or `#00e676` (neon green). Naïve theme: brand → `--accent` → white-text buttons. Computed results:

| Tenant brand | OKLCH | White text | Black text | Clamped accent (L 0.52, C ≤ 0.2) | White text |
|---|---|---|---|---|---|
| `#ffd400` | `0.881 0.181 94` | **1.43** | 14.67 | `#7d6700` | 5.51 |
| `#00e676` | `0.810 0.214 152` | **1.67** | 12.58 | `#057e3e` | 5.17 |
| `#ff6f00` | `0.708 0.197 46` | **2.79** | 7.53 | `#a84804` | 5.84 |
| `#00b2ff` | `0.725 0.162 238` | **2.38** | 8.81 | `#0171a3` | 5.40 |
| `#e10098` | `0.601 0.252 349` | 4.51 | 4.65 | `#b41d7b` | 6.17 |
| `#ff0000` | `0.628 0.258 29` | **4.00** | 5.25 | `#c21a12` | 6.09 (but collides with danger) |
| `#1a1a1a` | `0.218 0 —` | 17.40 | 1.21 | `#696969` | 5.49 (dark-mode problem: near-black accent invisible on dark bg) |

**Constrained theming recipe:**
1. Accept a brand hex. Convert to OKLCH and **keep H**. Keep C up to a ceiling.
2. Derive roles with fixed L per role: `accent-9` L 0.52 (light) / 0.70 (dark), `accent-3` L 0.94, `accent-11` L 0.45, focus L 0.56. Gamut-clamp C.
3. Use the **raw brand** only where contrast doesn't matter: logo, a 3–4px top bar, illustration, avatar of the org, chart series 1. Use **derived accent** for buttons, links, and focus.
4. If |H − danger H| < 20° and C high, warn ("Your brand red is close to our error color, so we'll use your color for headers only") or rotate danger.
5. Achromatic brands (black/white/gray): fall back to the neutral-12 solid button, or ask for a secondary color.
6. Validate at save: show light/dark previews of button, link, selected row, focus, and badge, with pass/fail chips. Material's `SchemeFidelity`/`SchemeContent` does this kind of seed-preserving derivation automatically. Leonardo can target ratios directly.
7. Never let tenants override **status, focus, or neutral** tokens.

### 11.3 Avatar / presence / cursor colors for many users

- Hash a **stable ID** (not display name, which changes) → index into a **finite curated palette** of pre-checked pairs ([Dialtone](https://dialtone.dialpad.com/components/avatar.html) hashes user ID and pairs for AA, Redmine proposal `id % 8`). Don't hash to a raw hue: you'll hit yellow-on-white failures and near-duplicates.
- **Tinted 12-hue set (computed)**, bg `oklch(0.92 0.05 h)` / initials `oklch(0.42 0.12 h)`:

| Hue | bg | text | ratio |
|---|---|---|---|
| red 25 | `#fedbd7` | `#822b2a` | 7.01 |
| orange 55 | `#ffddc7` | `#773a00` | 6.87 |
| amber 85 | `#f4e3bf` | `#624800` | 6.78 |
| lime 125 | `#ddebc7` | `#405603` | 6.58 |
| green 150 | `#ceefd3` | `#035d28` | 6.50 |
| teal 185 | `#c0f0e9` | `#005a52` | 6.53 |
| cyan 215 | `#c0eefa` | `#015766` | 6.59 |
| blue 255 | `#d4e6fe` | `#154d8c` | 6.69 |
| indigo 280 | `#dfe2fe` | `#42428c` | 6.88 |
| violet 300 | `#e9dffe` | `#583a84` | 6.99 |
| pink 340 | `#fdd8ef` | `#762e61` | 6.96 |
| rose 10 | `#fedade` | `#812a3e` | 6.98 |

- **Solid set** (white initials, `oklch(0.52 0.13 h)` with C clamped): `#a74541 #9f5102 #856302 #587502 #1d7d3e #087970 #097689 #2e69b2 #5c5db1 #7555a8 #984780 #a54358`, all 5.18–5.93 vs white. At L 0.56 green/teal/lime drop to ~4.4 (fail), so the L choice matters.
- 12 hues means collisions after ~4 users in a room (birthday problem: P(collision) > 50% at 5 users). So **color is never identity**: always initials/photo + name on hover. In live cursors/presence, show the name label next to the cursor.
- Avoid pure red and green as avatar hues near status UI. Keep avatar chroma **lower** than status chroma so avatars don't read as alerts.
- Let users pick their own presence color (Figma-style), from the same curated set.

---

## 12. Gradients: done well vs badly

| Badly | Well |
|---|---|
| sRGB blue→yellow passes through `#7f7f7f` gray at 50% (computed) | `linear-gradient(in oklab, …)`: midpoint `#6cabc7`, L 0.71 (computed). Or `in oklch` to travel the hue wheel (via green) |
| Complementary stops (orange→blue) = muddy brown middle | Analogous hues ≤ ~60° apart, e.g. `oklch(0.65 0.2 290)` → `oklch(0.7 0.18 340)` |
| Big L swing behind text: contrast changes across the line | Low ΔL (≤0.08) behind text, or text on a solid scrim |
| 8-bit banding on large dark gradients (visible steps) | Add 2–4% noise/grain overlay or dithering; avoid very dark long gradients |
| Gradient as status or data scale | Carbon: gradients only to highlight extremes, never instead of sequential palettes |
| Gradient on every card / button (AI-slop look) | One hero or brand surface; UI chrome stays flat |
| `hsl()` interpolation with `longer hue` = rainbow | `in oklch shorter hue` (default) for brand ramps |

- LCH/Lab gradients shift blue→purple; Oklab doesn't ([Evil Martians](https://evilmartians.com/chronicles/oklch-in-css-why-quit-rgb-hsl)).
- Photoshop now interpolates gradients in Oklab by default ([Ottosson](https://bottosson.github.io/posts/oklab/)).

---

## 13. Perception: Albers, context, and color psychology claims

### 13.1 Color is relative (Albers)

- Josef Albers, *Interaction of Color* (1963). Exercise 1: make one color look like two by placing identical patches on different grounds. Color is "the most relative medium in art." The effect (simultaneous contrast) was described by Chevreul in the 1800s ([Marginalian](https://www.themarginalian.org/index.php/2013/08/16/interaction-of-color-josef-albers-50th-anniversary/), [Brown CS demo](https://cs.brown.edu/courses/cs092/VA10/HTML/AlbersExplanation.html)).
- UI consequences:
  1. A badge color tested on white will **look different on a selected-row tint or dark surface**. Test tokens in situ.
  2. Neutral grays next to a saturated accent pick up the complementary cast, which is why tinting neutrals helps.
  3. Small areas look darker and less saturated than big swatches, so a swatch picker preview ≠ a 12px label. Show the chip at real size.
  4. Same-L colors of different hue can still "feel" unequal in weight. Optical tuning beats math at the last 5%.

### 13.2 Color psychology: weak evidence

- Elliot & Maier (Annual Review of Psychology, 2014): earlier work suffered "methodological problems" and the literature is at a "nascent stage". Boundary conditions and real-world generalization are unproven ([PubMed](https://pubmed.ncbi.nlm.nih.gov/23808916/)). Elliot (2015) urges "patience and prudence" about applications ([Frontiers](https://www.frontiersin.org/articles/10.3389/fpsyg.2015.00368/full)).
- Red-and-attraction effects show mixed replication ([review](https://pmc.ncbi.nlm.nih.gov/articles/PMC10480976)).
- **Treat "blue = trust, orange = CTA conversion" claims as marketing folklore.** What *is* robust for UI: learned conventions (red = error/stop in Western UIs), contrast/salience (the isolated element gets noticed), and consistency (users learn your mapping). A/B "button color" wins are usually contrast or salience wins, not hue magic.
- Cultural notes: red = luck/prosperity in China and red = gains in Chinese/Japanese/Korean stock tickers (green = loss). For finance apps with East Asian users, make up/down colors a **user setting** and always pair with ▲▼ and +/−.

---

## 14. Anti-patterns

| # | Anti-pattern | Why it fails | Fix |
|---|---|---|---|
| 1 | Palette built in HSL with fixed `l:50%` | White-text contrast varies 1.7–8.6 across hues | OKLCH fixed-L steps |
| 2 | Runtime `lighten(10%)`/`darken()` for states | Non-perceptual. Yellow barely moves, blue jumps | Pre-defined steps or OKLCH relative color ΔL |
| 3 | Pure `#808080` grays with a vivid accent | Looks dead or dirty (simultaneous contrast) | Tint neutrals C 0.005–0.015 toward accent |
| 4 | Accent on every button, icon, heading | No focal point (von Restorff lost) | 1 solid accent per region, neutral rest |
| 5 | Brand red = primary button | Collides with danger | Separate hues or keep brand out of controls |
| 6 | Tailwind `*-500` as text or white-text fill | 2.1–3.8:1 on white | 600/700 for text, check ratios |
| 7 | Status by red/green dot only | ~8% of men can't distinguish it | Hue + icon shape + text, and separate L |
| 8 | Disabled at 1.2–1.5:1 | Invisible; users think the feature is missing | Lc ≥ 30 (~2.5:1), grayed, plus explanation |
| 9 | Disabled at ~4.5:1 with accent hue kept | Indistinguishable from enabled | Drop hue, flatten, `not-allowed` |
| 10 | Hover = selected color | Users can't tell where they are | Distinct steps (4 vs 5) + check or bar for selected |
| 11 | Focus ring = brand blue around a brand-blue button | 1.6:1, invisible | Dedicated focus token, 2px offset, two-tone |
| 12 | Dark mode by `filter: invert()` | Hue flips, photos inverted, elevation lost | Separate dark ladder, lighter = higher |
| 13 | Saturated light-mode accents reused in dark | Vibrate, glare | Raise L, cut C 10–20% |
| 14 | User label colors with black/white text picked by a crude switch | Gray or failing text near midtones | Normalize bg L/C from hue, or OKLCH threshold + clamp |
| 15 | Tenant brand color used raw for buttons | Yellow/neon brands give 1.4–2.8:1 | Keep hue, clamp L/C per role, validate at save |
| 16 | Avatar color from random hue | Yellow-on-white, near-dupes, status confusion | Hash stable ID → curated 12-pair palette |
| 17 | Rainbow/jet heatmap | False boundaries, not CVD safe | Viridis / single-hue sequential / diverging |
| 18 | >8 categorical hues with a legend | Unmatchable | Group, direct-label, or small multiples |
| 19 | sRGB gradient between complements | Gray/muddy middle | `in oklab`, analogous stops |
| 20 | "Blue builds trust" palette rationale | Weak evidence | Decide on contrast, convention, brand |
| 21 | Same color means different things (red = delete and red = brand and red = "hot" tag) | Meaning dilution | One meaning per hue family (Apple HIG) |
| 22 | Decorative category colors reused for status | False alarms | Separate meaningless `accent.*` palette (Atlassian) |

---

## 15. Implementation snippets

```css
:root {
  color-scheme: light dark;
  --brand-h: 255;                                     /* tenant-provided hue */
  --accent:        oklch(0.52 0.15 var(--brand-h));
  --accent-hover:  oklch(from var(--accent) calc(l - 0.05) c h);
  --accent-subtle: oklch(0.94 0.03 var(--brand-h));
  --accent-text:   oklch(0.45 0.13 var(--brand-h));
  --focus:         oklch(0.56 0.17 255);               /* NOT tenant-controlled */
  --neutral-1:     oklch(0.985 0.006 var(--brand-h));  /* tinted neutrals */
  --neutral-12:    oklch(0.21 0.012 var(--brand-h));
}
@media (prefers-color-scheme: dark) {
  :root {
    --accent:       oklch(0.70 0.13 var(--brand-h));
    --accent-hover: oklch(from var(--accent) calc(l + 0.05) c h);
    --on-accent:    oklch(0.20 0.02 var(--brand-h));   /* dark text on light accent (M3 T80/T20) */
  }
}
@media (color-gamut: p3) { :root { --accent: oklch(0.52 0.19 var(--brand-h)); } }

/* user label: keep hue, normalize L/C */
.label { --h: 0; background: oklch(0.92 0.05 var(--h)); color: oklch(0.42 0.12 var(--h)); }
/* or: auto text on arbitrary bg */
.chip  { color: oklch(from var(--bg) max(0, sign(0.623 - l)) 0 h); background: var(--bg); }

/* two-tone focus */
:focus-visible { outline: 2px solid var(--focus); outline-offset: 2px;
                 box-shadow: 0 0 0 4px var(--neutral-1); }

/* perceptual gradient */
.hero { background: linear-gradient(in oklab 135deg, oklch(0.65 0.2 290), oklch(0.72 0.17 340)); }
```

---

## Sources

- Björn Ottosson — A perceptual color space for image processing (Oklab), 2020/2025 — https://bottosson.github.io/posts/oklab/
- Evil Martians — OKLCH in CSS: why we moved from RGB and HSL — https://evilmartians.com/chronicles/oklch-in-css-why-quit-rgb-hsl
- Stripe — Designing accessible color systems — https://stripe.com/blog/accessible-color-systems
- Radix Colors — Understanding the scale — https://www.radix-ui.com/colors/docs/palette-composition/understanding-the-scale
- Radix Colors — Composing a palette — https://www.radix-ui.com/colors/docs/palette-composition/composing-a-palette
- Refactoring UI — Building your color palette — https://www.refactoringui.com/previews/building-your-color-palette
- Tailwind CSS — Colors (v4, OKLCH) — https://tailwindcss.com/docs/colors
- Linear — How we redesigned the Linear UI — https://linear.app/now/how-we-redesigned-the-linear-ui
- Material Design — The science of color & design (HCT) — https://material.io/blog/science-of-color-design
- Material Color Utilities — scheme generation / variants — https://www.github.com/material-foundation/material-color-utilities/blob/main/make_schemes.md
- Material HCT source (tone Δ40 ⇒ 3:1, Δ50 ⇒ 4.5:1) — https://developer.android.com/agents/skills/xr/display-glasses-with-jetpack-compose-glimmer/references/material-hct-source
- Material Design 2 — Dark theme — https://m2.material.io/design/color/dark-theme.html
- Apple HIG — Color — https://developer.apple.com/design/human-interface-guidelines/color
- IBM Carbon — Color overview — https://carbondesignsystem.com/elements/color/overview/
- IBM Carbon — Data visualization color palettes — https://carbondesignsystem.com/data-visualization/color-palettes/
- Atlassian Design — Color — https://atlassian.design/foundations/color
- GitHub Primer — Color overview — https://primer.style/foundations/color/overview
- GitHub changelog — Protanopia & deuteranopia colorblind themes (2022) — https://github.blog/changelog/2022-04-19-protanopia-deuteranopia-colorblind-themes-beta/
- GitHub changelog — Tritanopia theme — https://github.blog/changelog/2022-04-19-tritanopia-colorblind-theme-beta
- GitHub community — colorblind theme complaints — https://github.com/community/community/discussions/44944 ; label colors not adjusted — https://github.com/orgs/community/discussions/65557
- Firsching — Why some GitHub labels are illegible — https://firsching.ch/github_labels
- Lea Verou — Can we emulate contrast-color()? — https://lea.verou.me/blog/2024/contrast-color/
- APCA — Why APCA — https://git.apcacontrast.com/documentation/WhyAPCA ; In a nutshell — https://git.apcacontrast.com/documentation/APCA_in_a_Nutshell.html
- W3C — Understanding SC 2.4.13 Focus Appearance — https://www.w3.org/WAI/WCAG22/Understanding/focus-appearance.html
- Adobe Leonardo — https://leonardocolor.io/
- Lyft ColorBox — https://colorbox.io/oklch-color-palette-generator ; WP Tavern on open-sourcing — https://wptavern.com/lyft-open-sources-colorbox-algorithm-for-building-accessible-color-systems
- Wikipedia — Color blindness (epidemiology table) — https://en.wikipedia.org/wiki/Color_blindness
- Okabe & Ito — Color Universal Design — https://jfly.uni-koeln.de/color/
- Okabe-Ito hex reference — https://conceptviz.app/blog/okabe-ito-palette-hex-codes-complete-reference
- ColorBrewer — Scheme types — https://colorbrewer2.org/learnmore/schemes_full.html
- Kenneth Moreland — Color advice for scientific visualization — https://www.kennethmoreland.com/color-advice/
- Borland & Taylor — Rainbow color map (still) considered harmful (2007) — https://sci.utah.edu/~kpotter/Library/Papers/borland:2007:RCCH/index.html
- Ware, Stone, Szafir — Rainbow colormaps are not all bad (2023) — https://ccom.unh.edu/publications/rainbow-colormaps-are-not-all-bad
- MDN — `<color-interpolation-method>` — https://developer.mozilla.org/en-US/docs/Web/CSS/color-interpolation-method
- Josef Albers, Interaction of Color — https://www.themarginalian.org/index.php/2013/08/16/interaction-of-color-josef-albers-50th-anniversary/ ; https://cs.brown.edu/courses/cs092/VA10/HTML/AlbersExplanation.html
- Elliot & Maier (2014), Color psychology — https://pubmed.ncbi.nlm.nih.gov/23808916/ ; Elliot (2015) — https://www.frontiersin.org/articles/10.3389/fpsyg.2015.00368/full ; red & attraction review — https://pmc.ncbi.nlm.nih.gov/articles/PMC10480976
- 60-30-10 rule — https://www.freecodecamp.org/news/the-60-30-10-rule-in-design/ ; critique — https://bootcamp.uxdesign.cc/problems-with-the-60-30-10-rule-25206d02bbfd
- Dialpad Dialtone — Avatar — https://dialtone.dialpad.com/components/avatar.html ; Redmine avatar colors proposal — https://redmine.org/issues/29824
- WebAIM Million — https://webaim.org/projects/million/
