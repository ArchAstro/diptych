---
name: diptych-craft
description: Apply Diptych craft details, perceived speed & anti-slop standards (12 Bad vs Good scenarios). Use when polishing UI details, escaping AI-slop hero templates, replacing decorative structure with real information, spinner show-delay & min-display-time, focus after delete, Back scroll restoration, intent-based prefetch, touch-safe hover, real links, tooltip warm-up groups, worst-case content testing, or subtractive 'remove one accessory' passes. Not for macro information architecture (use diptych-navigation) or WCAG compliance fundamentals (use diptych-accessibility).
---

You are applying Diptych's **Craft Details, Perceived Speed & Anti-Slop** standards.

## Core Rules (non-negotiable)

1. Structure encodes information: no decorative eyebrows, 01/02/03 numbers on non-sequences, or three identical icon cards.
2. Delay spinners `150–300ms` so fast requests never flash, and keep visible spinners on screen `≥ 300–500ms`.
3. After deleting a list item, move focus to the next row (or previous if last) — never drop focus to `<body>`.
4. Restore scroll position on Back navigation, and prefetch links on hover dwell (~65ms) or focus.
5. Warm up tooltip groups: first tooltip waits ~500ms, adjacent tooltips open instantly while warm.
6. Test every component with worst-case data (longest strings, empty, 1 item, 1000 items), finish browser surfaces (`::selection`, `scrollbar-gutter`, `theme-color`), and remove one accessory before shipping.

## Don't → Do Quick Reference (12 scenarios)

| Scenario ID | Platform | ✕ Don't | ✓ Do |
|---|---|---|---|
| `craft-ai-slop-hero` | desktop | Purple gradient, Inter, three identical cards | Art-directed from the subject: index cards on a planning wall |
| `craft-structure-not-decoration` | desktop | Eyebrows, fake numbering, nested cards | Full-width band, content-shaped layout |
| `craft-spinner-delay` | all | Instant spinner, label swapped, width jumps | 200ms show-delay, 400ms minimum, label kept |
| `craft-focus-after-delete` | desktop | Focus falls to <body> | Focus moves to the logical next target |
| `craft-scroll-restoration` | mobile-web | Back to the top, list refetched | Same offset, cached pages, last item marked |
| `craft-prefetch-intent` | desktop | Fetch starts on click | Prefetch on hover dwell, focus, or pointerdown |
| `craft-touch-sticky-hover` | mobile-web | Ungated :hover, default tap behavior | Hover gated to fine pointers, press feedback for touch |
| `craft-details-pass` | desktop | Browser defaults everywhere | One toggle per technique |
| `craft-real-links` | desktop | Clickable divs that call router.push | An <a> per row with a stretched hit area |
| `craft-tooltip-warmup` | desktop | Same delay for every tooltip, plus traps | First tooltip delayed, the rest instant |
| `craft-worst-case-content` | all | Built for the demo row only | Toggle-tested: Demo, Worst, Empty, One, Huge |
| `craft-remove-one-accessory` | desktop | Every accessory kept | Subtract, re-squint, repeat |

## Progressive Disclosure (load on demand)

- **Full worked scenarios + 3 proven approaches + live demo pointers**: read `references/scenarios.md`
- **Underlying HCI principles for craft**: read `references/principles.md`
- **Deep research notes & citations**: read `references/guide.md`

## Storybook

**If the repo has a Storybook** (a `.storybook/` directory): use it. Find the stories for the components you touch, check your change in each state there, and add or update stories for the states you add or change in the same commit. A layout or container component's stories render the real children the app puts in it, with fixture data, not stand-ins. For coverage work or components that cannot render in isolation, load `diptych-storybook`.

## Look Closely (component level)

A page screenshot is too small to show a control sitting 3px low or a label that wrapped. After building or changing a component, run `node <diptych-review>/scripts/component-lens.mjs --url <route or story iframe URL> --selector "<component>" --states default,hover,focus` at 390 and 1440 (`<diptych-review>` is the sibling skill's directory). Open each 2x crop, compare the component with its row peers and with the same component elsewhere, and fix what you see before reporting done. A component moved into a narrower container (a side panel, an inspector) is a new state: look at it again at that width, and check every scroll container for sideways overflow, not only the page.

**Reminder:** You will drift toward flashing 80ms spinners, `<div onClick>` rows, lost focus after delete, and shipping the first draft without removing one accessory. Don't.
