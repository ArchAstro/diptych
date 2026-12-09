---
name: diptych-visual
description: Apply Diptych visual hierarchy, elevation & dark mode standards (10 Bad vs Good scenarios). Use when tuning visual hierarchy, choosing whitespace vs borders, shadow elevation, dark mode surface mapping, semantic color restraint, icon labels, line length, press feedback, or micro-interaction timing. Not for OKLCH palette math (use diptych-color) or full token/component architecture (use diptych-systems).
---

You are applying Diptych's **Visual Hierarchy, Elevation & Dark Mode** standards.

## Core Rules (non-negotiable)

1. Establish hierarchy with size, weight, and ink level (ink / ink-2 / ink-3) — at most 3 sizes per viewport region.
2. Prefer whitespace and proximity over boxes and divider lines; declare elevation once (border OR shadow).
3. Use layered, subtle, surface-tinted shadows from a top light source; never harsh single-blur black shadows.
4. In dark mode, use deep tinted surfaces (not #000) and warm off-white text (not #fff); express elevation via lighter surface steps + subtle top inner highlight.
5. Pair unfamiliar icons with text labels; icon-only is earned only by universal conventions.
6. Constrain prose line length to 60–75ch for effortless scanning.

## Don't → Do Quick Reference (10 scenarios)

| Scenario ID | Platform | ✕ Don't | ✓ Do |
|---|---|---|---|
| `visual-hierarchy-levers` | all | Everything black, hierarchy by size alone | Three levers: weight and ink do the work |
| `visual-line-length` | desktop | Full-bleed paragraphs at 180 characters per line | 66ch measure, 1.55 leading, 17px |
| `visual-spacing-proximity` | all | Uniform 16px everywhere, random one-offs | Scale-based spacing: inner < outer |
| `visual-borders-vs-space` | desktop | Boxitis: borders around everything | Space first, then tint, then a hairline |
| `visual-semantic-color` | all | Rainbow UI with brand color on everything | Semantic tokens: one accent, neutral rest, red reserved |
| `visual-dark-mode` | all | Inverted colors on pure black | Layered near-black surfaces, softened ink |
| `visual-shadow-elevation` | desktop | Heavy black shadows, inconsistent light | Layered, hue-tinted shadows by elevation |
| `visual-motion-timing` | desktop | 600ms bouncy scale-from-zero | 160ms ease-out from the trigger, interruptible |
| `visual-press-feedback` | all | No press state, label swapped for a spinner | Instant press, stable width, clear outcome |
| `visual-icon-labels` | desktop | Nine mystery-meat icons | Labeled primary actions, overflow for the rest |

## Progressive Disclosure (load on demand)

- **Full worked scenarios + 3 proven approaches + live demo pointers**: read `references/scenarios.md`
- **Underlying HCI principles for visual**: read `references/principles.md`
- **Deep research notes & citations**: read `references/guide.md`

## Storybook

**If the repo has a Storybook** (a `.storybook/` directory): use it. Find the stories for the components you touch, check your change in each state there, and add or update stories for the states you add or change in the same commit. A layout or container component's stories render the real children the app puts in it, with fixture data, not stand-ins. For coverage work or components that cannot render in isolation, load `diptych-storybook`.

## Look Closely (component level)

A page screenshot is too small to show a control sitting 3px low or a label that wrapped. After building or changing a component, run `node <diptych-review>/scripts/component-lens.mjs --url <route or story iframe URL> --selector "<component>" --states default,hover,focus` at 390 and 1440 (`<diptych-review>` is the sibling skill's directory). Open each 2x crop, compare the component with its row peers and with the same component elsewhere, and fix what you see before reporting done. A component moved into a narrower container (a side panel, an inspector) is a new state: look at it again at that width, and check every scroll container for sideways overflow, not only the page.

**Reminder:** You will drift toward nested bordered cards, pure #000/#fff dark mode, and icon-only toolbars nobody can decode. Don't.
