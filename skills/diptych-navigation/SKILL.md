---
name: diptych-navigation
description: Apply Diptych navigation, menus & information architecture standards (14 Bad vs Good scenarios). Use when building sidebars, bottom tab bars, dropdown menus, context menus, overflow menus, tabs, breadcrumbs, command palettes (⌘K), workspace switchers, settings IA, keyboard shortcuts, or deep-linked URLs. Not for table filtering, search inputs or list-detail side panels (use diptych-data) or modal dialogs (use diptych-feedback).
---

You are applying Diptych's **Navigation, Menus & Information Architecture** standards.

## Core Rules (non-negotiable)

1. On mobile (iOS/Android), expose 3–5 peer destinations in a bottom tab bar, never hidden in a hamburger drawer.
2. Use real `<a href>` links for navigation and reflect view/filter/tab state in the URL for deep linking and Back.
3. Keep command palettes (⌘K) instant (0ms open/close, keyboard-first, real links, result count announced).
4. On desktop menus, open on mousedown/click cleanly, support arrow keys + Escape, and avoid dead hover gaps.
5. Never let tabs wrap into two rows or hide overflow without a clear scroll cue or overflow menu.
6. Measure bar crowding at every width from 320 to 1440 (including 1024 and 1280): no two header/nav children may overlap and no title may clip to a stub. Uncrowd by moving utility links into the account menu and collapsing labels to icons with tooltips, not with `overflow: hidden`.
7. Reducing top-level destinations must not bury used features: anything with meaningful user-time keeps a visible one-tap path (chip, tab, inline section), never ⌘K-only.
8. A link or button that jumps to a control ('Answer below', 'Review changes') opens whatever is collapsed around its target before moving focus; test it with the target collapsed.
9. Keep settings organized by user mental model with search, not by backend database tables.

## Don't → Do Quick Reference (14 scenarios)

| Scenario ID | Platform | ✕ Don't | ✓ Do |
|---|---|---|---|
| `nav-primary-mobile` | ios | Everything behind a hamburger | Labeled bottom tab bar |
| `nav-sidebar-desktop` | desktop | Hamburger on desktop + icon-only mystery rail | Labeled left sidebar that collapses to a rail |
| `nav-dropdown-desktop` | desktop | Instant hover menu that collapses on diagonal moves | Click-to-open menu with safe-triangle submenus |
| `nav-menu-ios` | ios | Shrunken desktop dropdown | Native-style menu / action sheet |
| `nav-menu-android` | android | iOS-styled centered alert with stacked buttons | Material modal bottom sheet (or anchored menu) |
| `nav-breadcrumbs` | all | History trail that wraps and links to itself | Hierarchy crumbs with collapse and sibling pickers |
| `nav-tabs-overflow` | desktop | Two stacked rows of ALL-CAPS tabs | Priority+ tabs with labeled 'More ▾' |
| `nav-command-palette` | desktop | Literal-match search box with no guidance | Fuzzy, ranked, shortcut-teaching palette |
| `nav-overflow-menu` | desktop | Everything hidden in a hover-only gear | Primary action visible + labeled kebab next to it |
| `nav-context-menu` | desktop | Global right-click hijack with the only copy of actions | Object-scoped context menu that mirrors visible actions |
| `nav-workspace-switcher` | desktop | Avatar menu that hides the tenant | Top-left switcher with distinct identity and search |
| `nav-deep-linking` | all | Single URL for everything | Every meaningful view is a URL |
| `nav-settings` | desktop | One long page, mixed scopes, unsaved surprises | Scoped settings sidebar with search and danger zone |
| `nav-keyboard-shortcuts` | desktop | Shortcuts documented only in a help-center PDF | Shortcuts taught in context |

## Progressive Disclosure (load on demand)

- **Full worked scenarios + 3 proven approaches + live demo pointers**: read `references/scenarios.md`
- **Underlying HCI principles for navigation**: read `references/principles.md`
- **Deep research notes & citations**: read `references/guide.md`

## Storybook

**If the repo has a Storybook** (a `.storybook/` directory): use it. Find the stories for the components you touch, check your change in each state there, and add or update stories for the states you add or change in the same commit. A layout or container component's stories render the real children the app puts in it, with fixture data, not stand-ins. For coverage work or components that cannot render in isolation, load `diptych-storybook`.

## Look Closely (component level)

A page screenshot is too small to show a control sitting 3px low or a label that wrapped. After building or changing a component, run `node <diptych-review>/scripts/component-lens.mjs --url <route or story iframe URL> --selector "<component>" --states default,hover,focus` at 390 and 1440 (`<diptych-review>` is the sibling skill's directory). Open each 2x crop, compare the component with its row peers and with the same component elsewhere, and fix what you see before reporting done. A component moved into a narrower container (a side panel, an inspector) is a new state: look at it again at that width, and check every scroll container for sideways overflow, not only the page.

**Reminder:** You will drift toward hamburger drawers on mobile, `<div onClick>` nav items, and animated ⌘K palettes. Don't.
