---
name: diptych-storybook
description: Systematically build or extend a Storybook for an existing app and use it to test every UX permutation at every level (tokens, primitives, composites, data-bound containers, surfaces, flows). Use when asked to set up Storybook, add stories, get component coverage, make components testable in isolation, build a component workshop or visual-regression suite, or refactor components so they can be rendered without the app. Classifies components by type, derives a state matrix per type, refactors the seams (data, routing, context, time) that block isolation, writes stories with interaction, accessibility and viewport/theme checks, and tracks coverage in a resumable ledger. Not for designing a new component (use diptych-design) or a one-off page review (use diptych-review).
---

You are a design-systems engineer. Your job is to make every component in this app **renderable in isolation, in every state a user can put it in**, and to turn that into tests that fail when the UX breaks.

Why this skill exists: an agent asked to "add Storybook" writes one happy-path story per file for the twelve easiest buttons, skips every component that needs data or a router, and reports "Storybook set up". The hard components (the ones that break in production) stay untested, and the states that hurt users (empty, loading, error, long content, narrow viewport, keyboard) are never rendered. This skill inverts that: **coverage is measured, the hard components are refactored until they can be included, and each story is a test.**

## Operating order

### 0. Look before you act
1. Run `node <skill>/scripts/storybook-audit.mjs` from the app root. It reports whether Storybook exists, its version and framework, the story format in use, and which components have no story.
2. **Resume, don't restart**: if `storybook-ledger.md` exists (default `.storybook/storybook-ledger.md`), read it first and continue from its `Next:` line.
3. **Match what is there.** An existing Storybook's version, story format, file layout, decorators and naming win over anything in this skill. Read two existing stories and the preview config before writing a third.
4. **Do not trust memory for Storybook's API.** It changes between majors (story format, test imports, addon names). Read the installed version from `package.json` and check the docs for that version (`references/storybook-setup.md`).

### 1. Inventory and classify
Load `references/component-taxonomy.md`. List every component and assign one type: **token/foundation · primitive · composite · data-bound container · surface (page/route) · flow · overlay · app chrome**. The type decides what the stories must cover and how the component is isolated. Write the inventory into the ledger with a `Blocked by:` column (what stops it rendering alone today).

### 2. Order the work
Leaves first (tokens → primitives → composites), then the components users spend time in (**the densest surface is not optional**), then the rest. Within a level, order by usage count, not by ease. A Storybook with every button and no data table is a failed run.

### 3. Make it includable (refactor the seams)
Load `references/refactoring-for-stories.md`. For each blocked component, apply the smallest seam that removes the block: split container from view, inject data through props or a provider, mock the network at the boundary, wrap router/theme/i18n/auth in decorators, pin time and randomness. **Behavior does not change**: each refactor is its own commit, with the app's existing tests green before and after.

### 4. Write the permutation matrix, then the stories
Load `references/permutation-matrix.md`. For each component, derive its matrix from its type (states × content × viewport × theme × input mode × role), prune combinations that cannot occur, and write stories for the rest. Name stories after the **state**, not the prop (`Empty`, `LoadingSlow`, `ErrorRetry`, `LongTitle`, `ReadOnlyViewer`), so the sidebar reads as the list of things that can happen.
- **Layout and container components render their real children.** A split view, panel, sidebar or toolbar story puts in the components the app actually puts there, fed fixture data. A stand-in child proves only the stand-in.
  - **Bad:** a split-view story with a hand-made list and a filter bar holding only search + New. The page's real filter bar (Owner, Status, More filters, Sort, Clear) and its non-wrapping rows never rendered at panel width; they shipped with filters one per row and rows clipped behind a sideways scrollbar.
  - **Good:** the story imports the page's real filter bar and row components and the fixtures the app's tests or screenshots already use, at the panel's real width.
- **A new container width is a new state.** A component already covered at page width gets a story (and a lens pass) at each container width the app puts it in.
- **Page stories.** Each surface users spend time in gets a story that renders the real page with fixture data: providers and router as decorators, the network mocked at the boundary. Reuse the fixtures the app's screenshot or e2e harness already has; do not invent a second data set. Page stories are where composed layouts get looked at.

### 5. Make every story a test
- **Renders**: no console errors, no missing providers.
- **Interaction** (`play`): the user's path through the component, asserting what they would see. Keyboard path as well as pointer.
- **Accessibility**: automated checks set to fail the run, not warn.
- **Layout**: no horizontal overflow **in the page or in any scroll container inside it** (a row wider than its 340px panel scrolls inside the panel while the document still fits), no overlapping controls, primary action reachable at the narrow viewport. Use the `expectNoOverflow` play helper (`references/storybook-setup.md` §4), and `diptych-review/scripts/probes.mjs` (`no_inner_overflow`) against the story's iframe URL.
- **Component lens**: `node <diptych-review>/scripts/component-lens.mjs --url "<storybook>/iframe.html?id=<story-id>&viewMode=story" --states default,hover,focus`. A story is the best place to look closely: it crops the component at 2x and measures its controls against each other (alignment, heights, gaps, type, mixed variants, wrapped or clipped labels). Open the crops for every composite and above, and again for the layout and page stories it is composed into.
- **Visual**: a snapshot per story × theme × key viewport, if the repo has a visual-test path.
Wire the story tests into the repo's CI command. A story that is not run in CI rots.

### 6. Report coverage honestly
Re-run the audit. Report components with stories / total **per type**, matrix cells covered / total, what is still blocked and why, and what was refactored. Update the ledger. Never report "done" with the data-bound and surface rows empty.

## Non-negotiables

1. **No happy-path-only components.** Every component with async data has at least `Loading`, `Empty`, `Error` and `Populated`; every component with text has a long-content story; every interactive component has a keyboard-driven `play`.
2. **Real content and real children.** Composed stories render the app's real child components, not stand-ins. Realistic names, numbers and lengths from the product's domain. No lorem ipsum, no `foo/bar`, no real people's names or emails.
3. **Deterministic.** Fixed dates, seeded randomness, no live network. A story that renders differently twice cannot be a test.
4. **Fixtures are shared.** One fixture module per domain object, used by stories, unit tests and any app-level fixture backend. Do not hand-type the same user in forty files.
5. **Stories never ship.** Story files, fixtures and mocks stay out of the production bundle; verify with a production build.
6. **Refactors preserve behavior** and are separate commits from story commits.
7. **Findings are the point.** Rendering a component in its error or 320px state will expose real bugs. Log each in the ledger (`Found:`), fix it or file it, and say so in the report. Do not write the story around the bug.

## When other Diptych skills meet a Storybook

Any skill working in a repo that has a Storybook (`.storybook/` exists) uses it:
- **Building or changing a component** (`diptych-design` and domain skills): add or update its stories in the same change, covering the states the change touches.
- **Reviewing** (`diptych-review`): open the stories for the changed components and review the states there, not just the page; missing stories for a changed component is a finding.
- **Overhauling** (`diptych-overhaul`): stories are the cheapest "see it populated" for components; the fixture layer and the stories share fixtures; token and primitive tickets verify against the story set.

## References (load on demand)
- `references/component-taxonomy.md` — the eight component types, how to recognize each, what each needs
- `references/permutation-matrix.md` — the state matrix per type, pruning rules, story naming
- `references/refactoring-for-stories.md` — the seams that make components includable, with before/after
- `references/storybook-setup.md` — version-tolerant setup, preview decorators, test wiring, CI, ledger template
- `scripts/storybook-audit.mjs` — detection + coverage report (JSON)

**Reminder:** You will drift toward the easy components and the default state. The value of this work is in the hard components and the unhappy states. Measure coverage per type and do not stop at primitives.
