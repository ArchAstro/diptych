---
name: diptych-mobile
description: Apply Diptych mobile web, touch targets & safe areas standards (10 Bad vs Good scenarios). Use when building responsive mobile web apps, touch targets, thumb-zone CTAs, safe-area insets (notch/home indicator), dynamic viewport height (100dvh), mobile input zoom prevention, virtual keyboard overlap, bottom sheets vs modals, or touch-safe hover actions. Not for desktop-only tables (use diptych-data) or native platform menus alone (pair with diptych-navigation).
---

You are applying Diptych's **Mobile Web, Touch Targets & Safe Areas** standards.

## Core Rules (non-negotiable)

1. Minimum 44×44px touch targets on coarse pointers with ≥ 8px spacing between adjacent destructive/primary controls.
2. Use `100dvh` / `100svh` instead of `100vh` so mobile browser chrome never clips bottom bars.
3. Apply `env(safe-area-inset-*)` to fixed bottom bars, headers, and full-bleed gutters (with `viewport-fit=cover`).
4. Set mobile form inputs to `≥ 16px` font-size to prevent iOS Safari auto-zoom on focus.
5. Never hide actions behind `:hover` on touch devices; gate all hover styles with `@media (hover: hover) and (pointer: fine)`.
6. Prefer bottom sheets over centered modals on phones, and place primary actions in the lower thumb zone.
7. On phones the primary action (composer, send, approve) is visible without scrolling and never covered by a bottom bar or floating launcher; fixed + sticky chrome stays ≤ 30% of viewport height.
8. Check compact headers for overlap, not just overflow: at 320 and 390 no control may sit on top of another and the title keeps at least ~12 readable characters. Collapse secondary actions into one overflow menu before shrinking the title.
9. A group of options (composer footer, filter row, toolbar) wraps as rows on phones with each label on one line (`white-space: nowrap`) and the primary action at the trailing edge of the last row; never one control per row, never a label wrapped inside a control.
10. Measure phones under touch emulation (Playwright `hasTouch: true`), or `(pointer: coarse)` and `(hover: none)` CSS never runs. A 24–32px visual control may keep its size when a pseudo-element extends its hit area to 44px and no `overflow` ancestor clips it.
11. Anything hidden at a breakpoint is removed from the tab order too (`display: none` or `hidden`), not squeezed to zero width: a focus stop nobody can see is a keyboard trap in practice.

## Don't → Do Quick Reference (10 scenarios)

| Scenario ID | Platform | ✕ Don't | ✓ Do |
|---|---|---|---|
| `mobile-tap-targets` | mobile-web | 16px icons packed 4px apart | 44px hit areas, destructive tucked away |
| `mobile-viewport-height` | mobile-web | height: 100vh | height: 100dvh (with 100vh fallback) |
| `mobile-input-zoom` | ios | 14px inputs (or zoom disabled to 'fix' it) | 16px+ inputs on coarse pointers |
| `mobile-hover-actions` | mobile-web | Actions appear only on :hover | Visible ⋯ button; hover enhancement only on fine pointers |
| `mobile-thumb-zone-cta` | mobile-web | Small 'Save' text link in the top-right corner | Sticky full-width bottom action bar |
| `mobile-safe-area` | ios | Fixed bars with no safe-area handling | env(safe-area-inset-*) with max() margins |
| `mobile-keyboard-overlap` | mobile-web | position: fixed; bottom: 0, ignoring the keyboard | Composer pinned to the visual viewport |
| `mobile-input-keyboards` | mobile-web | Plain type=text everywhere; code split into 6 boxes | type, inputmode, autocomplete, enterkeyhint |
| `mobile-sheet-vs-modal` | mobile-web | Desktop centered modal shrunk to phone | Draggable bottom sheet (Vaul-style) |
| `mobile-data-table` | mobile-web | Shrink to fit | Reflow to cards with priority fields |

## Progressive Disclosure (load on demand)

- **Full worked scenarios + 3 proven approaches + live demo pointers**: read `references/scenarios.md`
- **Underlying HCI principles for mobile**: read `references/principles.md`
- **Deep research notes & citations**: read `references/guide.md`

## Storybook

**If the repo has a Storybook** (a `.storybook/` directory): use it. Find the stories for the components you touch, check your change in each state there, and add or update stories for the states you add or change in the same commit. A layout or container component's stories render the real children the app puts in it, with fixture data, not stand-ins. For coverage work or components that cannot render in isolation, load `diptych-storybook`.

## Look Closely (component level)

A page screenshot is too small to show a control sitting 3px low or a label that wrapped. After building or changing a component, run `node <diptych-review>/scripts/component-lens.mjs --url <route or story iframe URL> --selector "<component>" --states default,hover,focus` at 390 and 1440 (`<diptych-review>` is the sibling skill's directory). Open each 2x crop, compare the component with its row peers and with the same component elsewhere, and fix what you see before reporting done. A component moved into a narrower container (a side panel, an inspector) is a new state: look at it again at that width, and check every scroll container for sideways overflow, not only the page.

**Reminder:** You will drift toward `100vh`, 14px mobile inputs that trigger iOS zoom, sticky hover states, and centered desktop modals on phones. Don't.
