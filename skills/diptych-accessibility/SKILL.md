---
name: diptych-accessibility
description: Apply Diptych accessibility, wcag 2.2, aria & focus standards (8 Bad vs Good scenarios). Use when auditing or implementing WCAG 2.2 AA compliance, text contrast, non-color status cues, `:focus-visible` rings, dialog focus traps and restoration, accessible form errors, icon button names, custom select/combobox ARIA, or `prefers-reduced-motion`. Not for visual styling aesthetics (use diptych-visual) or OKLCH palette generation (use diptych-color).
---

You are applying Diptych's **Accessibility, WCAG 2.2, ARIA & Focus** standards.

## Core Rules (non-negotiable)

1. Meet WCAG 2.2 AA: body text ≥ 4.5:1 (target 7:1+), large text & UI boundaries ≥ 3:1.
2. Never communicate status by color alone — always pair color with icon/glyph + text.
3. Keep `:focus-visible` outlines clear (`≥ 2px`, `outline-offset: 2px`, `forced-colors` safe); never `outline: none` without a replacement.
4. Trap keyboard focus inside modal dialogs, support Escape, and restore focus to the trigger on close.
5. Wire form errors with `aria-invalid`, `aria-describedby`, and `role='alert'` / live regions.
6. Prefer native `<select>`/`<button>`/`<a>`; when building custom widgets, implement full WAI-ARIA APG keyboard and ARIA contracts.

## Don't → Do Quick Reference (8 scenarios)

| Scenario ID | Platform | ✕ Don't | ✓ Do |
|---|---|---|---|
| `a11y-dialog-focus` | desktop | Div overlay with no focus handling | APG dialog: focus in, trapped, Esc, return |
| `a11y-focus-visible` | desktop | outline: none, nothing instead | :focus-visible 2px ring with offset |
| `a11y-color-only-status` | all | Red and green dots | Icon shape + word + color |
| `a11y-icon-button-names` | all | Unlabeled icon buttons (or div clickables) | <button> + aria-label + visible tooltip |
| `a11y-text-contrast` | all | #aaa on white, placeholder as label | Visible labels, ≥4.5:1 text, ≥3:1 borders |
| `a11y-reduced-motion` | all | Motion ignores the OS setting | prefers-reduced-motion: fades, not flights |
| `a11y-form-errors` | all | Red borders only | Error summary + inline messages linked to fields |
| `a11y-custom-select` | desktop | Div soup dropdown | APG combobox with listbox |

## Progressive Disclosure (load on demand)

- **Full worked scenarios + 3 proven approaches + live demo pointers**: read `references/scenarios.md`
- **Underlying HCI principles for accessibility**: read `references/principles.md`
- **Deep research notes & citations**: read `references/guide.md`

## Storybook

**If the repo has a Storybook** (a `.storybook/` directory): use it. Find the stories for the components you touch, check your change in each state there, and add or update stories for the states you add or change in the same commit. A layout or container component's stories render the real children the app puts in it, with fixture data, not stand-ins. For coverage work or components that cannot render in isolation, load `diptych-storybook`.

## Look Closely (component level)

A page screenshot is too small to show a control sitting 3px low or a label that wrapped. After building or changing a component, run `node <diptych-review>/scripts/component-lens.mjs --url <route or story iframe URL> --selector "<component>" --states default,hover,focus` at 390 and 1440 (`<diptych-review>` is the sibling skill's directory). Open each 2x crop, compare the component with its row peers and with the same component elsewhere, and fix what you see before reporting done. A component moved into a narrower container (a side panel, an inspector) is a new state: look at it again at that width, and check every scroll container for sideways overflow, not only the page.

**Reminder:** You will drift toward `outline: none`, unlabeled icon buttons, color-only status dots, and `<div onClick>` controls. Don't.
