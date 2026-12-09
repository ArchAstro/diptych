---
name: diptych-systems
description: Apply Diptych design systems, tokens & component apis standards (10 Bad vs Good scenarios). Use when architecting design tokens, semantic vs primitive tokens, multi-theme / dark-mode token mapping, tenant theming with contrast guarantees, component API design (avoiding boolean prop explosion), button consolidation, density tokens, icon-set consistency, linting one-off values, preventing design-code drift, or writing component usage docs. Not for one-off landing page visual direction (use diptych-craft).
---

You are applying Diptych's **Design Systems, Tokens & Component APIs** standards.

## Core Rules (non-negotiable)

1. Layer tokens cleanly: primitive (`blue-500`) → semantic (`--surface`, `--ink-2`, `--accent`) → component-scoped only when needed.
2. Map dark mode semantically (surface/ink roles), never via `filter: invert()` or blind lightness flips.
3. Replace boolean prop explosions (`isPrimary`, `isSmall`, `isDanger`, `isOutline`) with explicit discriminated `variant` and `size` unions.
4. Consolidate redundant variants (kill the 'seven slightly different buttons' anti-pattern) and enforce a single icon library/stroke weight.
5. Lint against raw hex/px one-off values so design and code stay synced.
6. Before writing an override, find the cascade layer of the rule you are overriding: a rule inside `@layer` loses to any unlayered rule whatever its specificity. Put the override in the same or a later layer (or beside the unlayered rule) and confirm it in computed style.
7. A control added to an existing row uses the same primitive as its neighbors (same component, size, chevron, states); a hand-built look-alike drifts the first time the primitive changes.
8. Document component *when to use / when not to use* alongside live examples, not just prop tables.

## Don't → Do Quick Reference (10 scenarios)

| Scenario ID | Platform | ✕ Don't | ✓ Do |
|---|---|---|---|
| `sys-rebrand-hardcoded-vs-tokens` | desktop | Hex values pasted into every screen | Screens consume semantic tokens |
| `sys-dark-mode-invert-vs-mapped` | all | CSS filter: invert(1) hue-rotate(180deg) | Semantic tokens remapped per mode |
| `sys-seven-buttons` | desktop | A button per team | One Button, documented variants |
| `sys-boolean-prop-explosion` | desktop | Fourteen boolean toggles | Orthogonal enums + slots |
| `sys-one-off-values-lint` | desktop | Magic numbers everywhere | Tokens enforced by lint |
| `sys-tenant-theming-contrast` | desktop | Tenant sets raw colors | One brand input, derived safe tokens |
| `sys-icon-set-consistency` | all | Three icon families mixed | One family, one grid, one metaphor registry |
| `sys-docs-usage-guidance` | desktop | Props table dump | Usage-first docs page |
| `sys-density-token` | desktop | Compact CSS on one page | Density mode as a token set |
| `sys-design-code-drift` | desktop | Spec and code evolved separately | Shared tokens and mirrored component APIs |

## Progressive Disclosure (load on demand)

- **Full worked scenarios + 3 proven approaches + live demo pointers**: read `references/scenarios.md`
- **Underlying HCI principles for systems**: read `references/principles.md`
- **Deep research notes & citations**: read `references/guide.md`

## Storybook

**If the repo has a Storybook** (a `.storybook/` directory): use it. Find the stories for the components you touch, check your change in each state there, and add or update stories for the states you add or change in the same commit. A layout or container component's stories render the real children the app puts in it, with fixture data, not stand-ins. For coverage work or components that cannot render in isolation, load `diptych-storybook`.

## Look Closely (component level)

A page screenshot is too small to show a control sitting 3px low or a label that wrapped. After building or changing a component, run `node <diptych-review>/scripts/component-lens.mjs --url <route or story iframe URL> --selector "<component>" --states default,hover,focus` at 390 and 1440 (`<diptych-review>` is the sibling skill's directory). Open each 2x crop, compare the component with its row peers and with the same component elsewhere, and fix what you see before reporting done. A component moved into a narrower container (a side panel, an inspector) is a new state: look at it again at that width, and check every scroll container for sideways overflow, not only the page.

**Reminder:** You will drift toward hardcoded hex colors, 9 boolean props on a Button component, and docs that only list TypeScript props. Don't.
