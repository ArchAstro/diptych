---
name: diptych-color
description: Apply Diptych color systems, oklch & contrast standards (10 Bad vs Good scenarios). Use when building color palettes, OKLCH ramps, tinted neutrals, perceptual gradients, color-blind-safe status/dataviz palettes, auto-contrast badges/labels, disabled state contrast, avatar palettes, accent restraint, or multi-tenant brand theming. Not for dark-mode elevation architecture (pair with diptych-visual) or design token naming (pair with diptych-systems).
---

You are applying Diptych's **Color Systems, OKLCH & Contrast** standards.

## Core Rules (non-negotiable)

1. Author palettes and gradients in OKLCH so lightness steps are perceptually uniform across hues.
2. Tint neutrals subtly (chroma 0.004–0.015) instead of lifeless pure greys.
3. Spend one sharp accent color; let neutrals carry 90%+ of the surface.
4. Never put the solid accent on status pills, idle indicators or badges; it belongs to the single primary action per viewport.
5. When changing a palette, screenshot the densest screen and migrate every leftover legacy hue (message bubbles, info banners, embedded widgets); a token swap that leaves old colors on the busiest surface is unfinished.
6. Verify categorical data-viz and status palettes under deuteranopia/protanopia/tritanopia + pair with patterns/labels.
7. Compute foreground ink contrast dynamically (WCAG / APCA) for user-generated or tenant brand colors.
8. Never place grey text on colored surfaces — use a hue-matched low-chroma tint or verified high-contrast white/ink.

## Don't → Do Quick Reference (10 scenarios)

| Scenario ID | Platform | ✕ Don't | ✓ Do |
|---|---|---|---|
| `color-hsl-vs-oklch-scale` | all | Same HSL lightness for every hue | Fixed OKLCH L, hue-specific chroma |
| `color-tinted-neutrals` | desktop | Pure #808080-family grays | Neutrals tinted toward the accent hue |
| `color-accent-restraint` | desktop | Brand violet everywhere | One accent, neutral rest |
| `color-label-auto-contrast` | all | Fixed white text on any user color | Keep the user's hue, normalize lightness and chroma |
| `color-tenant-brand-theming` | all | Brand hex piped straight into --accent | Keep the brand hue, derive role lightness, validate at save |
| `color-status-colorblind` | all | Hue-only dots | Hue + lightness + icon shape + word |
| `color-disabled-state` | all | Too faint, or too similar | Gray, flat, readable, explained |
| `color-dataviz-categorical` | desktop | Rainbow for everything | Categorical in fixed order, sequential by lightness |
| `color-perceptual-gradient` | all | sRGB complementary gradient with banding | Analogous stops, Oklab interpolation, text on a stable zone |
| `color-avatar-palette` | all | Random hue per page load | Hashed stable ID → curated 12-pair palette + name |

## Progressive Disclosure (load on demand)

- **Full worked scenarios + 3 proven approaches + live demo pointers**: read `references/scenarios.md`
- **Underlying HCI principles for color**: read `references/principles.md`
- **Deep research notes & citations**: read `references/guide.md`

## Storybook

**If the repo has a Storybook** (a `.storybook/` directory): use it. Find the stories for the components you touch, check your change in each state there, and add or update stories for the states you add or change in the same commit. A layout or container component's stories render the real children the app puts in it, with fixture data, not stand-ins. For coverage work or components that cannot render in isolation, load `diptych-storybook`.

## Look Closely (component level)

A page screenshot is too small to show a control sitting 3px low or a label that wrapped. After building or changing a component, run `node <diptych-review>/scripts/component-lens.mjs --url <route or story iframe URL> --selector "<component>" --states default,hover,focus` at 390 and 1440 (`<diptych-review>` is the sibling skill's directory). Open each 2x crop, compare the component with its row peers and with the same component elsewhere, and fix what you see before reporting done. A component moved into a narrower container (a side panel, an inspector) is a new state: look at it again at that width, and check every scroll container for sideways overflow, not only the page.

**Reminder:** You will drift toward HSL lightness ramps (where yellow looks neon and blue looks mud), grey text on colored banners, and 5 competing accent colors. Don't.
