---
name: diptych-motion
description: Apply Diptych motion physics, choreography & reduced motion standards (12 Bad vs Good scenarios). Use when designing UI animations, easing curves, durations, spring physics, list reorder (FLIP), container transforms, shared-axis tabs, modal entrance (never scale from 0), toast stacking, velocity-based sheet dismiss, stagger choreography, number tickers, remote cursors, sidebar layout jank, or instant keyboard shortcuts. Not for general accessibility focus rules (pair with diptych-accessibility).
---

You are applying Diptych's **Motion Physics, Choreography & Reduced Motion** standards.

## Core Rules (non-negotiable)

1. Animate only GPU-composited properties (`transform`, `opacity`); never animate `width`, `height`, `top/left`, or `box-shadow`.
2. Default to `ease-out` (`cubic-bezier(0.23, 1, 0.32, 1)`) for user-initiated responses; keep interaction transitions ≤ 200ms and exits ~25% faster than enters.
3. Never animate keyboard-driven or 100+/day power actions (command palette open/close, tab switching by shortcut).
4. Enter popovers/modals from `scale(0.95–0.96)` + `opacity: 0` anchored to origin — never from `scale(0)`.
5. Cap stagger reveals at 6 items (`30–50ms` step) and play once on initial mount.
6. Under `prefers-reduced-motion: reduce`, remove spatial movement (translate/scale/rotate) while keeping gentle opacity/color fades (`120ms`).

## Don't → Do Quick Reference (12 scenarios)

| Scenario ID | Platform | ✕ Don't | ✓ Do |
|---|---|---|---|
| `motion-modal-scale-from-zero` | desktop | Bouncy scale(0) keyframe, slow symmetric exit | scale(0.96)+opacity via @starting-style, faster exit |
| `motion-toast-stacking` | all | Keyframe toasts that restart and jump | Sonner-style interruptible stack |
| `motion-list-reorder-flip` | desktop | Rows teleport to their new order | FLIP slide with remote-change deferral |
| `motion-tabs-shared-axis` | android | Hard snap, or the same fade in every direction | Direction-aware shared axis X (300ms) |
| `motion-container-transform` | mobile-web | Instant route change | Container transform via View Transitions |
| `motion-sheet-velocity-dismiss` | ios | Distance threshold with a fixed linear close | Velocity-aware spring with rubber band (Vaul-style) |
| `motion-command-palette-instant` | desktop | Polished 300ms zoom-in palette | Instant open, instant focus, selection blink |
| `motion-stagger-entrance` | all | 200ms-per-item blocking cascade, every time | 40ms capped, non-blocking stagger on first load only |
| `motion-delete-exit-undo` | mobile-web | Confirm dialog, then the row vanishes and the list jumps | Fade, collapse, undo toast |
| `motion-number-ticker` | all | Proportional digits snapping and jittering | Tabular digits rolling only the changed places |
| `motion-remote-cursors` | desktop | Teleporting cursors at 1Hz | Throttled ~80–120ms updates, interpolated with transform |
| `motion-layout-jank-sidebar` | mobile-web | Animating width and reflowing the table each frame | Transform-only collapse, then a single reflow |

## Progressive Disclosure (load on demand)

- **Full worked scenarios + 3 proven approaches + live demo pointers**: read `references/scenarios.md`
- **Underlying HCI principles for motion**: read `references/principles.md`
- **Deep research notes & citations**: read `references/guide.md`

## Storybook

**If the repo has a Storybook** (a `.storybook/` directory): use it. Find the stories for the components you touch, check your change in each state there, and add or update stories for the states you add or change in the same commit. A layout or container component's stories render the real children the app puts in it, with fixture data, not stand-ins. For coverage work or components that cannot render in isolation, load `diptych-storybook`.

## Look Closely (component level)

A page screenshot is too small to show a control sitting 3px low or a label that wrapped. After building or changing a component, run `node <diptych-review>/scripts/component-lens.mjs --url <route or story iframe URL> --selector "<component>" --states default,hover,focus` at 390 and 1440 (`<diptych-review>` is the sibling skill's directory). Open each 2x crop, compare the component with its row peers and with the same component elsewhere, and fix what you see before reporting done. A component moved into a narrower container (a side panel, an inspector) is a new state: look at it again at that width, and check every scroll container for sideways overflow, not only the page.

**Reminder:** You will drift toward animating `width`/`height`, scaling modals from `0`, adding 400ms eases to ⌘K, and forgetting reduced motion. Don't.
