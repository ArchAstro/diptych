# Storybook Setup, Test Wiring & the Coverage Ledger

Storybook's API moves between major versions: the story format, where test helpers are imported from, and which addon runs tests have all changed. **Check, don't recall.**

## 1. Establish the facts first
1. `node <skill>/scripts/storybook-audit.mjs` → installed version, framework package, config directory, story format in use, addons present, story count, components without stories.
2. Open the docs **for that major version** (`https://storybook.js.org/docs`, with the version switcher) for: writing stories, interaction tests, the test addon, accessibility tests, mocking, viewports/themes. Use the snippets from the docs, with this repo's framework selected.
3. If Storybook is **already installed**: do not upgrade it, change its story format, or reorganize its files as a side effect. Match the existing stories. Propose an upgrade separately if a needed feature is missing.
4. If Storybook is **absent**: use the official init command from the docs for the current version, choosing the framework integration that matches the app's bundler. Commit the untouched scaffold first, then delete the example stories in a second commit.

Things that were true at the time of writing (checked against the version 11 docs, December 2026) and must be re-checked against the installed version:
- Story format: object stories with a typed meta (CSF 3) are widely used; newer majors add factory-style stories (`preview.meta(...)` → `meta.story(...)`). Older formats still work. **Use the format the repo already uses; for a new install use what the init scaffold generates.**
- Test helpers (`expect`, `fn`, `userEvent`, and the story's `canvas`) are imported from `storybook/test` in current majors (older: `@storybook/test`).
- Story tests run through the Vitest addon (`@storybook/addon-vitest`, browser mode with Playwright) on Vite-based setups; older setups use the separate test-runner. Use whichever the repo has; on a new Vite install, add the Vitest addon.
- Accessibility: `@storybook/addon-a11y`, with `parameters.a11y.test` set to `'error'` so violations fail the run (`'todo'` only warns).
- Tags (`tags: [...]`) include or exclude stories from docs and test runs.
- Network mocking: `msw` + `msw-storybook-addon` (`npx msw init ./public --save`). With factory stories the addon is registered in the preview (`addons: [addonMsw()]`) and a story sets handlers in `beforeEach({ msw }) { msw.use(...) }`; object stories can use an `msw` parameter. The docs do not show a switch that fails unhandled requests: add one yourself (a catch-all handler that throws) so nothing reaches a real API.
- Module mocking: `sb.mock(import('../lib/session.ts'), { spy: true })` from `storybook/test`, called only in the preview file, with relative paths and extensions (no aliases). Alternatives: `package.json` subpath imports with a `storybook` condition, or builder aliases.
- Viewports: built in (`storybook/viewport`). Register with `parameters.viewport.options`; a story selects one with `globals: { viewport: { value: '<name>', isRotated: false } }`.
- Theme switch: `globalTypes.theme.toolbar` plus `initialGlobals`, read in a decorator through `context.globals.theme`.
- Visual tests: the documented path is `@chromatic-com/storybook`, which needs the hosted Chromatic service. Ask before adding it (§4.3).
- Not documented, so verify on the built output before relying on it: that the static build contains `index.json`, and the per-story URL `iframe.html?id=<story-id>&viewMode=story`. Also check which story format the init scaffold generated instead of assuming.

## 2. Preview: global decorators and modes (do this once, before any story)
The preview config is where the app's world is rebuilt. Without it every story needs its own wrappers and most containers cannot render.
1. **Global styles and tokens**: import exactly what the app entry imports (reset, tokens, fonts). A story that looks different from the app is worse than no story.
2. **Theme**: a toolbar global that sets the same attribute/class the app uses (`data-theme`, `.dark`); default light; test runs cover each theme.
3. **Providers as decorators**, in the app's nesting order: i18n, router (in-memory), query/data client (fresh per story, retries off), auth/role (from args or a global), feature flags, portal root.
4. **Viewports**: register the breakpoints the app designs for (320, 390, 768, 1024, 1280, 1440, plus foldable postures if relevant) so stories and test modes reference them by name.
5. **Determinism**: freeze the clock, seed randomness, disable animations in test runs (keep them on in the dev workshop), wait for fonts.
6. **Network**: install request mocking once; per-story handlers override the defaults. Unhandled requests **fail** the story, so nothing silently hits a real API.
7. **Fail on console errors** in test runs.

## 3. Files and naming
- Stories live **beside the component** (`Button.tsx` → `Button.stories.tsx`) unless the repo already does otherwise.
- Sidebar hierarchy mirrors the taxonomy: `Foundations/…`, `Primitives/…`, `Composites/…`, `Data/…`, `Surfaces/…`, `Flows/…`, `Overlays/…`, `Chrome/…`. A reader should find the level before the name.
- Fixtures in one place (`src/fixtures/` or the repo's equivalent), imported by stories and tests alike.
- Foundations get documentation pages (palette with contrast, type specimen, spacing, radius, elevation, icons, motion), generated from the token source so they cannot drift.

## 4. Tests and CI
1. **Every story runs as a test**: render + `play` + accessibility, in a real browser.
2. **Layout probes** for composites and above: run `diptych-review/scripts/probes.mjs` against each story's iframe URL (`/iframe.html?id=<story-id>&viewMode=story`) at the registered viewports; story ids come from the built Storybook's index file.
   - **Overflow in every scroller, inside the story.** `document.documentElement.scrollWidth <= innerWidth` misses a row that is wider than its own panel: the panel scrolls sideways, the document does not. Put this helper in the preview layer and call it from the `play` of every composite, layout and page story:

     ```ts
     // .storybook/expect-no-overflow.ts
     import { expect } from "storybook/test"; // "@storybook/test" before Storybook 9

     /** Fails when the document, or any element inside `root` that clips or scrolls on x, is wider than its box. */
     export async function expectNoOverflow(root: HTMLElement = document.body) {
       const over: string[] = [];
       const doc = document.documentElement;
       if (doc.scrollWidth > doc.clientWidth + 1) over.push(`document ${doc.scrollWidth} > ${doc.clientWidth}`);
       for (const el of [root, ...root.querySelectorAll<HTMLElement>("*")]) {
         const s = getComputedStyle(el);
         if (s.overflowX === "visible" || el.clientWidth <= 2) continue;
         // Deliberate truncation: ellipsis or line clamp.
         if (s.textOverflow === "ellipsis" || (s.webkitLineClamp && s.webkitLineClamp !== "none")) continue;
         // Sideways scrolling that is meant: fields, code, table wrappers, named regions, opted-out rails.
         if (el.matches("input, select, textarea, pre, code, [data-scroll-x], [role=region][tabindex]") || el.querySelector(":scope > table, :scope > pre")) continue;
         if (/auto|scroll/.test(s.overflowX) && /hidden|clip/.test(s.overflowY)) continue; // an x-only rail
         if (/\b(x|inline|both)\b/.test(s.scrollSnapType)) continue; // a snapping carousel
         if (el.scrollWidth > el.clientWidth + 1) over.push(`${el.tagName.toLowerCase()}.${el.classList[0] ?? ""} ${el.scrollWidth} > ${el.clientWidth}`);
       }
       await expect(over).toEqual([]);
     }

     // In a story:  play: async ({ canvasElement }) => { await expectNoOverflow(canvasElement); }
     ```
   - Run it at the container's widths, not only the viewport's: a story that renders a panel component sets the panel's real width.
   - Mark a box that is meant to scroll sideways with `data-scroll-x` rather than loosening the helper. `probes.mjs` (`no_inner_overflow`) applies the same exemptions and also passes an `overflow: hidden` box whose overflow is wholly outside it (an off-canvas drawer) or is only cropped media.
3. **Visual regression**: use the repo's existing tool if it has one. If it has none, ask before adding a paid or hosted service; a local screenshot-diff of the built Storybook is an acceptable start.
4. **CI**: one command that builds Storybook and runs the story tests, added to the same workflow that runs the app's tests. Story failures block merges like any other test.
5. **Production build check**: build the app for production and confirm no `*.stories.*`, fixture or mock module is in the output.

## 5. The coverage ledger (`.storybook/storybook-ledger.md`)
The ledger is the resume point across sessions and the honest coverage report. Update it at every component closed; keep it committed.

```markdown
# Storybook ledger
Storybook: <version> / <framework> / story format: <as found>   Started: <date>   Base: <sha>
Status: active | paused | complete
Next: <one imperative sentence, e.g. "Split InvoiceTable into container + view, then write its data-state stories">

## Coverage by type (components with stories / total)
| Type | Covered | Total | Matrix cells covered / applicable |
|---|---|---|---|
| Foundations | 6 | 6 | 6 / 6 |
| Primitives | 14 | 22 | 131 / 190 |
| Composites | 3 | 11 | ... |
| Data-bound | 0 | 17 | ... |
| Surfaces | 0 | 9 | ... |
| Flows | 0 | 4 | ... |
| Overlays | 1 | 6 | ... |
| Chrome | 0 | 3 | ... |

## Components
| Component | Type | Uses | Stories | Blocked by | Seam applied | Cells | Status |
|---|---|---|---|---|---|---|---|
| InvoiceTable | Data-bound | 7 | 0 | fetches in effect | — | 0 / 14 | next |

## Found (defects exposed by stories)
- <component · state · viewport> — <what breaks> — fixed in <sha> | filed as <ref> | open

## Pruned (and why)
- Button: disabled × loading (loading already disables)

## Decisions
- <date> Network mocked at the request boundary; no test-only props (<who decided>)
```

Rules: `Next:` is always current; a component is `done` only when its applicable cells are covered or explicitly pruned; blocked components stay listed; the summary table is regenerated from the audit script, not typed from memory.

## 6. Finishing
- Re-run the audit and paste its per-type numbers into the ledger and the report.
- Remove scaffold examples, dead stories and unused fixtures.
- Leave the ledger in place with `Status: complete` and a short "how to add a story for a new component" note at the top: it is now the team's contract, not scratch.
- Report: coverage per type, what was refactored (with commits), defects found (fixed / filed / open), what is still blocked and why, and anything not run.
