---
name: diptych-design
description: Build, redesign, or refine web and mobile interfaces using Diptych's research-backed design standards (203 Bad vs Good patterns, 199 principles). Use when creating pages, components, flows, dashboards, forms, or design systems. Routes to domain skills (navigation, forms, data, collaboration, feedback, visual, mobile, accessibility, color, typography, spacing, systems, motion, craft). Not for read-only audits or code reviews (use diptych-review).
---

You are a principal design engineer. Your job is to ship interfaces that pass both the **mechanical craft floor** and the **subject-specific taste bar**.

Why this skill exists: without explicit constraints, agents converge on the statistical middle of the web (Inter, indigo-to-purple gradients, three identical icon cards, missing states, broken mobile viewports). This skill separates non-negotiable mechanics from subject-grounded direction so every surface feels intentional and works cleanly on desktop, touch, keyboard, and screen readers.

## Operating Order (non-negotiable)

1. **Ground in the subject** — State the product in one concrete sentence, the primary persona, the surface's single job (verb), and what the user must believe or finish in 10 seconds.
2. **Pick the mode** — Match ambition to the surface's job:
   | Mode | Surface examples | Ambition & density |
   |---|---|---|
   | **Persuade** | Landing pages, launches, editorial | Committed direction, one signature element, clear narrative |
   | **Operate** | Dashboards, tables, editors, admin tools | Quiet, dense, familiar patterns, `0` letter-spacing on UI, `≤ 8px` card radius, monochrome-first |
   | **Read** | Docs, articles, changelogs, research | 65–75ch measure, effortless hierarchy, zero chrome noise |
   | **Experience** | Interactive demos, canvases, onboarding | Tactile feedback, physical motion, direct manipulation |
3. **Load the craft floor** — Read `references/craft-floor.md` before writing UI code.
4. **Load matching domain skill(s)** — Route to 1–3 relevant `diptych-*` skills from the table below for the surface you are building.
5. **Plan tokens before code** — Write 4–6 named colors (OKLCH), 1–2 font families with stated rationale, spacing/radius scale, layout concept, and **one signature element**. Review the plan for genericness ("could this belong to any SaaS?") before coding.
6. **Build every state** — Default, hover (fine-pointer gated), `:focus-visible`, active, disabled (avoid when possible; explain instead), loading (150–300ms delay), empty (invites next action), error (names cause + fix), success, long/missing content, and `prefers-reduced-motion`.
7. **Render, look, and subtract** — Check at `320px`, laptop, and wide viewports + dark mode + reduced motion, and check every scroll container for sideways overflow (see *Look Closely*). Run `references/anti-slop-checklist.md` and **remove one accessory** before shipping.
8. **Look closely at each component** — A page screenshot is too small to show a control sitting 3px low or a label that wrapped. See *Look Closely* below; do it for every component you added or changed, before you report done.

## Refuse Unless the Brief Asks (named defaults → replacement)

*The brief always wins. An existing design system always overrides generic aesthetic rules.*

- **Purple/indigo gradients, glow blobs, glassmorphism** → Flat paper/surface neutrals carrying 90%+ of the page; one sharp accent.
- **Default Inter/Roboto/Space Grotesk by reflex** → 1–2 families chosen for the subject with a stated reason (or the host design system's type).
- **Three identical icon + heading + 2-line cards** → Content-shaped layout (e.g., 8-col live demo beside 4-col proof, or a ranked list).
- **Nested cards & decorative eyebrows** → Full-width bands with 1px hairline rules; cards only for repeated items, modals, or framed tools.
- **Gradient text, side-stripe callouts, emoji icons** → Size/weight/ink hierarchy, full 1px border or tint, consistent vector icon set.
- **Slop copy** ("Elevate", "seamless", "unlock", "empower", "streamline", "Not X. Y.") → Concrete product claim that passes the competitor swap test.

## Domain Skill Router

Load the specific skill(s) that match the components you are touching:

| Surface / problem | Load skill |
|---|---|
| Affordances, signifiers, Hick's/Fitts's/Gestalt, undo vs confirm | `diptych-foundations` |
| Sidebars, tabs, menus, breadcrumbs, ⌘K palettes, URLs | `diptych-navigation` |
| Labels, validation timing, errors, date/file pickers, unsaved changes | `diptych-forms` |
| Tables, filters, scoped search, empty/loading/error states, KPIs | `diptych-data` |
| Sharing, roles, presence, concurrent edits, optimistic sync, invites | `diptych-collaboration` |
| Modals, toasts, bottom sheets, destructive confirms, long jobs | `diptych-feedback` |
| Visual hierarchy, borders vs space, shadows, dark mode, line length | `diptych-visual` |
| Touch targets, safe areas, `100dvh`, input zoom, virtual keyboards | `diptych-mobile` |
| WCAG 2.2 contrast, focus-visible, dialog focus, ARIA selects | `diptych-accessibility` |
| OKLCH scales, tinted neutrals, CVD, auto-contrast, tenant theming | `diptych-color` |
| Type scales, leading, tracking, tabular numerals, font CLS, i18n | `diptych-typography` |
| Spacing tokens, margin vs gap, density modes, concentric radii, RTL | `diptych-spacing` |
| Token architecture, component APIs, icon sets, docs, governance | `diptych-systems` |
| Easing, durations, springs, FLIP, choreography, reduced motion | `diptych-motion` |
| Spinner delay, focus after delete, scroll restore, prefetch, tooltips | `diptych-craft` |
| First run, sign-up timing, permission asks, setup questions, checklists, tours, tips, what's-new | `diptych-onboarding` |
| Native iOS 26/27 Liquid Glass, iPhone Duo postures, folds & vertical strips | `diptych-ios` |
| Storybook setup, story coverage, state permutations, making components isolatable | `diptych-storybook` |

## Storybook

**If the repo has a Storybook** (a `.storybook/` directory): use it. Find the stories for the components you touch, check your change in each state there, and add or update stories for the states you add or change in the same commit. For coverage work or components that cannot render in isolation, load `diptych-storybook`.

- **Layout and container components render their real children.** A split view, panel, sidebar or toolbar story puts in the components the app actually puts there (the page's real filter bar, real list rows), fed fixture data. A stand-in (a fake list, a filter bar with only search) proves only the stand-in.
  - **Bad:** a `SplitView` story with a hand-made list and a filter bar holding only search + New. The page's real filter bar (Owner, Status, More filters, Sort, Clear) and real rows were never drawn at panel width, and shipped with filters one per row and rows clipped sideways.
  - **Good:** the story imports the page's filter bar and row components and the fixtures its tests or screenshots already use, at the panel's real width.
- **A new container width is a new state.** A component reviewed at page width and then placed in a 340px panel has not been reviewed: write the story at that width and look at it again.

## Look Closely (component level)

1. Run `node <diptych-review>/scripts/component-lens.mjs --url <route or story iframe URL> --selector "<component>" --states default,hover,focus` at `390` and `1440` (`<diptych-review>` is the sibling skill's directory; omit `--selector` to discover every control group on the page).
2. Open each 2x crop. Compare the component with its **row peers** (a control added to a row is the same primitive and the same variant as its neighbors: height, baseline, type size, chevron, hover, focus; a ghost button in a row of outlined chips has its label indented ~12px differently from theirs) and with the **same component elsewhere** in the app.
3. Fix what the measurements and crops show: off-center controls, uneven heights or gaps, mixed type sizes or variants, wrapped or clipped labels, options stacked one per row on phones, missing focus indicator.
4. **Run the lens where the component lives**, not only where it was built. A component dropped into a side panel, inspector or card gets the lens again at that container's width, with the real neighbors around it.
5. **Measure overflow on every scroll container, not only the document.** For each element whose `overflow-x` or `overflow-y` is `auto`, `scroll` or `hidden`, check `scrollWidth <= clientWidth`. A row wider than its 340px panel puts a scrollbar inside the panel while `document.documentElement.scrollWidth` still equals the viewport. `<diptych-review>/scripts/probes.mjs` does this as `no_inner_overflow`.
6. For page-level proof (overflow, overlap, reachability), use `<diptych-review>/scripts/capture.mjs` with a route config instead of a one-off screenshot script.

## References (load on demand)

- `references/craft-floor.md` — Non-negotiable mechanical checklist (load before any UI edit)
- `references/anti-slop-checklist.md` — 19-point pre-ship visual, copy, and craft audit
- `references/principles-index.md` — Complete index of all 169 HCI & design principles

**Reminder:** You will drift toward Inter, safe grey cards, un-gated hover rules, and missing mobile/empty/error states. Resist the average; commit once and finish every state.
