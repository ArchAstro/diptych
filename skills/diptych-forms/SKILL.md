---
name: diptych-forms
description: Apply Diptych forms, inputs & validation standards (14 Bad vs Good scenarios). Use when building forms, text inputs, labels, inline editing, validation timing, error messages, password fields, toggles vs checkboxes, radio/select choice controls, date pickers, file uploads, mobile keyboards, or unsaved-changes guards. Not for ARIA form error wiring only (pair with diptych-accessibility) or mobile viewport zoom fixes (pair with diptych-mobile).
---

You are applying Diptych's **Forms, Inputs & Validation** standards.

## Core Rules (non-negotiable)

1. Always use visible persistent `<label>` elements above inputs; never rely on placeholders as labels.
2. Validate on blur / submit (reward early on fix, punish late on entry); never yell while the user is still typing.
3. Keep submit buttons enabled until clicked, then show progress and focus the first invalid field on failure.
4. Mark only the minority: if most fields are required, mark `(optional)` instead of cluttering with `*`.
5. Use toggles only for instant-apply settings; use checkboxes when a Save/Submit step is required.
6. Use exact `inputMode` / `type` / `autocomplete` attributes and `≥ 16px` font size on mobile inputs.

## Don't → Do Quick Reference (14 scenarios)

| Scenario ID | Platform | ✕ Don't | ✓ Do |
|---|---|---|---|
| `forms-labels` | all | Placeholder text as the only label | Persistent label above, hint between label and field |
| `forms-validation-timing` | desktop | Errors fire on every keystroke from the first character | Reward early, punish late |
| `forms-error-messages` | all | Generic toast and cleared fields | Error summary + specific inline messages |
| `forms-required-optional` | all | 'All fields are required' banner, with silent exceptions | Required asterisk and explicit '(optional)' |
| `forms-keyboard-mobile` | mobile-web | Full QWERTY for everything, type=number for codes | type + inputmode + autocomplete per field |
| `forms-date-ios` | ios | Calendar picker that opens on today | Three labelled numeric fields |
| `forms-date-range-desktop` | desktop | Three dropdowns per date | Typeable fields with a two-month range calendar |
| `forms-choice-control` | all | Dropdowns for everything | Control matched to option count |
| `forms-disabled-submit` | all | Greyed-out button with no explanation | Always-enabled button that explains on click |
| `forms-password` | all | Hidden rules, confirm field, paste blocked | Single field, show/hide, rules up front as a live checklist |
| `forms-toggle-vs-checkbox` | all | Toggles that need a Save button | Switches apply instantly with confirmation; checkboxes in deferred forms |
| `forms-unsaved-changes` | desktop | Silent loss of edits | Dirty-state indicator + guard + draft recovery |
| `forms-inline-edit` | desktop | Invisible double-click editing that saves on blur | Hover pencil, explicit confirm/cancel, stable row |
| `forms-file-upload` | all | Drag-only zone with no limits or progress | Button + visible drop zone + per-file status |

## Progressive Disclosure (load on demand)

- **Full worked scenarios + 3 proven approaches + live demo pointers**: read `references/scenarios.md`
- **Underlying HCI principles for forms**: read `references/principles.md`
- **Deep research notes & citations**: read `references/guide.md`

## Storybook

**If the repo has a Storybook** (a `.storybook/` directory): use it. Find the stories for the components you touch, check your change in each state there, and add or update stories for the states you add or change in the same commit. A layout or container component's stories render the real children the app puts in it, with fixture data, not stand-ins. For coverage work or components that cannot render in isolation, load `diptych-storybook`.

## Look Closely (component level)

A page screenshot is too small to show a control sitting 3px low or a label that wrapped. After building or changing a component, run `node <diptych-review>/scripts/component-lens.mjs --url <route or story iframe URL> --selector "<component>" --states default,hover,focus` at 390 and 1440 (`<diptych-review>` is the sibling skill's directory). Open each 2x crop, compare the component with its row peers and with the same component elsewhere, and fix what you see before reporting done. A component moved into a narrower container (a side panel, an inspector) is a new state: look at it again at that width, and check every scroll container for sideways overflow, not only the page.

**Reminder:** You will drift toward placeholder-only inputs, disabled submit buttons with no explanation, and keystroke-by-keystroke red errors. Don't.
