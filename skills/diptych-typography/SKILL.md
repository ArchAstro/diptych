---
name: diptych-typography
description: Apply Diptych typography, fluid scales & internationalization standards (10 Bad vs Good scenarios). Use when choosing type pairings, fluid type scales, line-height by size, uppercase tracking, tabular numerals, ambiguous glyphs (0/O/1/l/I), font loading CLS / metric fallbacks, smart truncation, `rem` user font-size respect, ragged vs justified text, or i18n text expansion. Not for general spacing/grid layout (use diptych-spacing) or copywriting tone (use diptych-craft).
---

You are applying Diptych's **Typography, Fluid Scales & Internationalization** standards.

## Core Rules (non-negotiable)

1. Limit to 1–2 font families; use a clear modular scale with `rem` intercepts so 200% browser zoom works.
2. Tighten line-height as size grows (1.0–1.15 display, 1.5–1.65 body); tighten tracking slightly on large display, keep `0` on UI text, and track uppercase labels `+0.06em` to `+0.08em`.
3. Never justify narrow web columns (causes rivers); use left-align with `text-wrap: balance` (headings) and `text-wrap: pretty` (paragraphs).
4. Always use `font-variant-numeric: tabular-nums` on numbers that align or change, and use distinguishable-glyph monospace fonts for IDs/codes.
5. Declare metric-matched `@font-face` fallbacks (`size-adjust`, `ascent-override`) to eliminate font-swap CLS.
6. Design buttons, tabs, and nav labels to survive 30–50% i18n expansion (e.g. German/French) without clipping.

## Don't → Do Quick Reference (10 scenarios)

| Scenario ID | Platform | ✕ Don't | ✓ Do |
|---|---|---|---|
| `type-font-discipline` | all | Five families, seven weights | Geist + Geist Mono, 3 weights, 6 tokens |
| `type-tabular-numerals` | all | Proportional digits, left-aligned | Tabular figures, right-aligned, fixed decimals |
| `type-caps-tracking` | all | Untracked, typed-in caps at body size | 11px caps, +0.08em, muted, via text-transform |
| `type-leading-by-size` | all | line-height: 1.6 everywhere (or 1.1 everywhere) | Leading tightens as size grows |
| `type-justified-rivers` | mobile-web | text-align: justify, no hyphenation, 320px column | Ragged-right with text-wrap: pretty |
| `type-font-loading-shift` | all | FOIT, then a reflow that moves the button | Metric-matched fallback + swap (or optional) |
| `type-smart-truncation` | desktop | End ellipsis, no reveal | Middle ellipsis + tooltip + copy |
| `type-i18n-expansion` | all | Fixed-width buttons, nowrap, overflow hidden | Content-sized controls that wrap |
| `type-ambiguous-glyphs` | all | Geometric sans, ambiguous character set | Mono, slashed zero, safe alphabet, copy |
| `type-rem-user-size` | all | px text, px breakpoints, fixed heights | rem tokens, rem breakpoints, min-height |

## Progressive Disclosure (load on demand)

- **Full worked scenarios + 3 proven approaches + live demo pointers**: read `references/scenarios.md`
- **Underlying HCI principles for typography**: read `references/principles.md`
- **Deep research notes & citations**: read `references/guide.md`

## Storybook

**If the repo has a Storybook** (a `.storybook/` directory): use it. Find the stories for the components you touch, check your change in each state there, and add or update stories for the states you add or change in the same commit. A layout or container component's stories render the real children the app puts in it, with fixture data, not stand-ins. For coverage work or components that cannot render in isolation, load `diptych-storybook`.

## Look Closely (component level)

A page screenshot is too small to show a control sitting 3px low or a label that wrapped. After building or changing a component, run `node <diptych-review>/scripts/component-lens.mjs --url <route or story iframe URL> --selector "<component>" --states default,hover,focus` at 390 and 1440 (`<diptych-review>` is the sibling skill's directory). Open each 2x crop, compare the component with its row peers and with the same component elsewhere, and fix what you see before reporting done. A component moved into a narrower container (a side panel, an inspector) is a new state: look at it again at that width, and check every scroll container for sideways overflow, not only the page.

**Reminder:** You will drift toward `px` font sizes that break user zoom, `1.5` line-height on huge headings, proportional digits in tables, and untracked ALL CAPS. Don't.
