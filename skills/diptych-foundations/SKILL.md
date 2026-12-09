---
name: diptych-foundations
description: Apply Diptych foundations & interaction psychology standards (8 Bad vs Good scenarios). Use when designing affordances, button signifiers, click feedback, control mapping, choice lists, form proximity, navigation ordering, or undo vs confirmation flows. Not for low-level CSS token architecture (use diptych-systems) or WCAG ARIA mechanics (use diptych-accessibility).
---

You are applying Diptych's **Foundations & Interaction Psychology** standards.

## Core Rules (non-negotiable)

1. Every interactive control needs a clear signifier, immediate press feedback (< 100ms), and visible state change.
2. Apply Hick's Law: cap top-level choices or group them meaningfully; never dump 20 flat options.
3. Apply Gestalt Proximity: label-to-input gap must be clearly smaller than field-to-field gap.
4. Apply Serial Position Effect: place primary navigation destinations at the start and end of bars.
5. Prefer reversible Undo over modal confirmation dialogs for routine destructive actions.
6. Apply Von Restorff Effect: one primary CTA per view; everything else recedes.

## Don't → Do Quick Reference (8 scenarios)

| Scenario ID | Platform | ✕ Don't | ✓ Do |
|---|---|---|---|
| `foundations-button-signifier` | all | Flat text 'link' that only reveals itself on hover | Filled button with label, icon and pressed state |
| `foundations-control-mapping` | desktop | Detached filter panel in a different order | Filter controls in column headers plus visible filter chips |
| `foundations-click-feedback` | all | Silent button, delayed full refresh | Instant pressed state, optimistic row, confirmable result |
| `foundations-hicks-choice-list` | desktop | One flat alphabetical list of 22 items | Frequent items first, grouped rest, and type-to-filter |
| `foundations-serial-position-nav` | mobile-web | Arbitrary order with the key destination in the middle | Anchor ends with the most important items, labeled |
| `foundations-von-restorff-cta` | desktop | Every action is a bright filled button | One filled primary, quiet secondaries, overflow for rare actions |
| `foundations-proximity-form-labels` | all | Equal spacing everywhere | Tight within groups, loose between groups |
| `foundations-undo-vs-confirm` | all | 'Are you sure?' modal on every delete, then permanent loss | Immediate soft delete with undo, plus a strong guard for bulk deletes |

## Progressive Disclosure (load on demand)

- **Full worked scenarios + 3 proven approaches + live demo pointers**: read `references/scenarios.md`
- **Underlying HCI principles for foundations**: read `references/principles.md`
- **Deep research notes & citations**: read `references/guide.md`

## Storybook

**If the repo has a Storybook** (a `.storybook/` directory): use it. Find the stories for the components you touch, check your change in each state there, and add or update stories for the states you add or change in the same commit. A layout or container component's stories render the real children the app puts in it, with fixture data, not stand-ins. For coverage work or components that cannot render in isolation, load `diptych-storybook`.

## Look Closely (component level)

A page screenshot is too small to show a control sitting 3px low or a label that wrapped. After building or changing a component, run `node <diptych-review>/scripts/component-lens.mjs --url <route or story iframe URL> --selector "<component>" --states default,hover,focus` at 390 and 1440 (`<diptych-review>` is the sibling skill's directory). Open each 2x crop, compare the component with its row peers and with the same component elsewhere, and fix what you see before reporting done. A component moved into a narrower container (a side panel, an inspector) is a new state: look at it again at that width, and check every scroll container for sideways overflow, not only the page.

**Reminder:** You will drift toward flat un-signified text buttons, equal visual weight on every CTA, and confirmation modals for routine deletes. Don't.
