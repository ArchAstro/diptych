---
name: diptych-spacing
description: Apply Diptych spacing, layout, density & logical properties standards (10 Bad vs Good scenarios). Use when building spacing token scales, padding vs gap, internal vs external spacing (Gestalt), optical alignment, concentric nested radii, density modes (compact/comfortable), max-width reading columns, alignment edges, mobile page margins, or RTL logical CSS properties. Not for component API design (use diptych-systems) or mobile safe areas (pair with diptych-mobile).
---

You are applying Diptych's **Spacing, Layout, Density & Logical Properties** standards.

## Core Rules (non-negotiable)

1. Use a 4px non-linear spacing scale (`4, 8, 12, 16, 24, 32, 48, 64, 96, 128`) — zero arbitrary magic numbers.
2. Enforce inner < outer spacing everywhere (label→input < input→input < group→group < section→section).
3. Prefer parent `gap` (flex/grid) over child `margin` so components stay composable without margin-collapse hacks.
4. Enforce concentric radii: `inner-radius = outer-radius - padding`.
5. Optically align icons + text (slightly less padding on the icon side of buttons; align text baselines, not bounding boxes).
6. Measure rows instead of eyeballing them: controls in one row share a center line, a text line, a height per kind and one gap value. Check with `diptych-review/scripts/component-lens.mjs` and read the 2x crop.
7. Use CSS logical properties (`margin-inline`, `padding-block`, `inset-inline-start`) so RTL layouts work automatically.
8. Inside narrow containers (side panels, inspectors, cards), grid columns are `minmax(0, 1fr)` and grid/flex items holding text get `min-width: 0`; long titles and chips truncate with an ellipsis. The default `min-width: auto` lets one nowrap chip push a row past its panel, and only that panel's scroller shows it (guide §5.4).

## Don't → Do Quick Reference (10 scenarios)

| Scenario ID | Platform | ✕ Don't | ✓ Do |
|---|---|---|---|
| `space-scale-tokens` | desktop | Eyeballed one-off paddings | Everything snaps to a 4/8 scale |
| `space-internal-external` | all | Internal gaps larger than external gaps | Ladder: 4 → 8 → 16 → 32 |
| `space-margin-vs-gap` | desktop | Each button carries margin: 8px | Buttons have zero margin, parents use gap |
| `space-alignment-edges` | desktop | Every section starts somewhere different | Two vertical lines, one header line |
| `space-optical-alignment` | all | Bounding-box centering everywhere | Optically balanced content |
| `space-nested-radius` | all | Same radius inside and out | inner = outer − padding |
| `space-max-width` | desktop | Everything stretches to 1440px | Measure-capped content inside responsive gutters |
| `space-density-modes` | desktop | One fixed, spacious density | Density toggle in the table toolbar |
| `space-mobile-margins` | mobile-web | 8px margins, no safe-area handling | 16px margins combined with safe-area insets |
| `space-rtl-logical` | all | left/right everywhere | Flow-relative spacing |

## Progressive Disclosure (load on demand)

- **Full worked scenarios + 3 proven approaches + live demo pointers**: read `references/scenarios.md`
- **Underlying HCI principles for spacing**: read `references/principles.md`
- **Deep research notes & citations**: read `references/guide.md`

## Storybook

**If the repo has a Storybook** (a `.storybook/` directory): use it. Find the stories for the components you touch, check your change in each state there, and add or update stories for the states you add or change in the same commit. A layout or container component's stories render the real children the app puts in it, with fixture data, not stand-ins. For coverage work or components that cannot render in isolation, load `diptych-storybook`.

## Look Closely (component level)

A page screenshot is too small to show a control sitting 3px low or a label that wrapped. After building or changing a component, run `node <diptych-review>/scripts/component-lens.mjs --url <route or story iframe URL> --selector "<component>" --states default,hover,focus` at 390 and 1440 (`<diptych-review>` is the sibling skill's directory). Open each 2x crop, compare the component with its row peers and with the same component elsewhere, and fix what you see before reporting done. A component moved into a narrower container (a side panel, an inspector) is a new state: look at it again at that width, and check every scroll container for sideways overflow, not only the page.

**Reminder:** You will drift toward equal padding and gap everywhere, child margins instead of container gap, and identical outer/inner border-radii. Don't.
