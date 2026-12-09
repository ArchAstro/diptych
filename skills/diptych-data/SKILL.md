---
name: diptych-data
description: Apply Diptych data display, tables, filters & dashboards standards (14 Bad vs Good scenarios). Use when building data tables, responsive mobile tables, filter chips, mobile filter drawers, scoped search, bulk actions, pagination, view switches (list/board/table), detail drawers, list-detail split views, timestamps, KPI dashboards, empty states, skeletons, or partial error states. Not for chart color palettes alone (pair with diptych-color) or typography numerals alone (pair with diptych-typography).
---

You are applying Diptych's **Data Display, Tables, Filters & Dashboards** standards.

## Core Rules (non-negotiable)

1. Left-align text, right-align numbers with `tabular-nums`, keep headers sticky, and never truncate primary identifiers blindly.
2. Every data view ships all 5 states: populated, loading (matching skeleton, delayed 150–300ms), empty (invites creation), partial error (preserves working regions), and no-filter-results (with 1-click clear).
3. Show active filters as removable chips with live result counts and URL sync.
4. Format timestamps relatively for recent events with exact absolute timestamps on hover/focus/detail.
5. On mobile, transform dense tables into structured cards or prioritize key columns — never force awkward horizontal scrolling of 10-column grids.
6. KPI cards show value + comparison delta + timeframe + trend context, not naked vanity numbers.
7. A list-detail side panel is resizable (a `role="separator"` that drags and moves with arrow keys, width remembered per user, clamped so the detail keeps its minimum) and collapses to a rail from a toggle in its header. At 340px it shows at most 3 rows of chrome before the first item: switch, search + primary action, one wrapping row of compact filter chips (guide §11.1).

## Don't → Do Quick Reference (14 scenarios)

| Scenario ID | Platform | ✕ Don't | ✓ Do |
|---|---|---|---|
| `data-table-anatomy` | desktop | ID-first, centered, unstable table | Name-first, aligned, sticky, density-aware |
| `data-table-mobile` | mobile-web | Desktop table shrunk to fit | Card list with priority fields + horizontal-scroll fallback |
| `data-bulk-actions` | desktop | Always-on disabled buttons, ambiguous select-all | Contextual action bar with explicit scope and undo |
| `data-filter-chips` | desktop | Hidden filters behind a count badge | Filter bar + removable chips + counts + save view |
| `data-filter-mobile` | mobile-web | Live-refetch filter drawer | Full-screen sheet with 'Show 23 deals' + chip strip |
| `data-search-scoped` | desktop | Silent narrow scope and a dead-end | Visible scope, grouped typeahead, recoverable no-results |
| `data-pagination` | desktop | Infinite scroll with no landmarks | Filter-first, paginated with counts and remembered page size |
| `data-empty-states` | all | One generic 'No data' for everything | Context-specific empty states |
| `data-loading-states` | all | Full-page spinner for everything | Skeleton → stale-while-refresh → optimistic |
| `data-error-partial` | desktop | Whole page error or silent garbage | Contained, explained, retryable |
| `data-dashboard-kpi` | desktop | Gauges, pies and naked numbers | Contextual KPI tiles + bars and lines |
| `data-detail-view` | desktop | Centered modal with no navigation | Side peek with keyboard and URL |
| `data-view-switch` | desktop | Views that silently drop data and diverge | Projections with visible differences |
| `data-timestamps` | all | One format everywhere, no timezone | Context-appropriate formats with absolute on hover |

## Progressive Disclosure (load on demand)

- **Full worked scenarios + 3 proven approaches + live demo pointers**: read `references/scenarios.md`
- **Underlying HCI principles for data**: read `references/principles.md`
- **Deep research notes & citations**: read `references/guide.md`

## Storybook

**If the repo has a Storybook** (a `.storybook/` directory): use it. Find the stories for the components you touch, check your change in each state there, and add or update stories for the states you add or change in the same commit. A layout or container component's stories render the real children the app puts in it, with fixture data, not stand-ins. For coverage work or components that cannot render in isolation, load `diptych-storybook`.

## Look Closely (component level)

A page screenshot is too small to show a control sitting 3px low or a label that wrapped. After building or changing a component, run `node <diptych-review>/scripts/component-lens.mjs --url <route or story iframe URL> --selector "<component>" --states default,hover,focus` at 390 and 1440 (`<diptych-review>` is the sibling skill's directory). Open each 2x crop, compare the component with its row peers and with the same component elsewhere, and fix what you see before reporting done. A component moved into a narrower container (a side panel, an inspector) is a new state: look at it again at that width, and check every scroll container for sideways overflow, not only the page.

**Reminder:** You will drift toward 'No data' empty states, centered numeric columns, and dashboards full of unlabeled vanity cards. Don't.
