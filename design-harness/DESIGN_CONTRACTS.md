# Design contracts — Diptych site overhaul
G3: **Concept A · Workbench** — decided by user, 2026-12-06 8:47 PM MST. Mock: `site/src/concepts/ConceptA.tsx` + `a.css` at `#/concept/a/<id>` (dev only).

## Concept
- Thesis: a reference tool you work inside; the Library is always on screen.
- Signature element: **the spine** — under a two-up live bench, each failure sits across from its fix, numbered.
- Type and density: Geist + Geist Mono in the app shell and pattern page, 14px base, compact. Instrument Serif survives only on Home (pitch) and Guides prose headings.
- Color: existing OKLCH tokens unchanged (paper/ink, red and green reserved for Don't/Do). Cobalt accent only on the one primary action per viewport.

## Locked IA
| Route | What | Was |
|---|---|---|
| `#/` | Home: pitch, one live specimen, three doors (Library, Guides, Skills) | hero + index of all 203 |
| `#/library` | The one index of 203. `?lens=topic|platform|principle` `&q=` `&topic=` `&platform=` `&principle=` | Home index + 18 topic pages + Principles |
| `#/p/:id` | Pattern page (bench + spine) | same URL |
| `#/guides`, `#/guides/:slug` | Renamed from Research | `#/research`, `#/research/:slug` |
| `#/skills` | NEW: what the skills are, install, the 21 skills | not on site |
| `#/patterns/:topic` | redirect → `#/library?topic=:topic` | topic page |
| `#/principles` | redirect → `#/library?lens=principle` (hash anchors `#/principles?p=<id>` → `&principle=<id>`) | 40,400px page |
| `#/research[/:slug]` | redirect → `#/guides[/:slug]` | |
| `#/capture/:id` | unchanged (screenshot target) | |
Shell: ≥ 861px left rail (brand, search trigger, Library/Guides/Skills, 18 topics with open topic's patterns, theme toggle). ≤ 860px: no rail; bottom tab bar Library · Guides · Skills · Search; rail contents reachable through Library.

## Protected behaviors and parity ledger
| # | Capability | Trigger today | Disposition | Target | Check |
|---|---|---|---|---|---|
| 1 | Live demos, both sides interactive | `.pane__stage` | PROTECT | bench panes | click a control inside each demo; state changes |
| 2 | Reset per demo | `.pane__reset` | PROTECT | pane header | change demo state, Reset, state back |
| 3 | Phone Don't/Do switch | fixed floating `.seg` | PROTECT (moved) | sticky switch above the bench, not floating over the demo | tap Do; good pane visible, bad hidden; arrow keys switch |
| 4 | `[` `]` previous/next pattern | keydown | PROTECT | same keys + visible pager | press `]`; URL is next sibling |
| 5 | Principle chips explain themselves | chip → popover/link | PROTECT | principle rows expand inline; link to Library filtered by that principle | click; summary shows |
| 6 | Sources | list | PROTECT | sources list | hrefs present, open in new tab |
| 7 | `/p/:id` and `/patterns/:topic` resolve | routes | PROTECT | same / redirect | load both |
| 8 | ⌘K and `/` open search | keydown | PROTECT | same | press each; palette opens, input focused |
| 9 | Theme toggle | header button | PROTECT | rail foot; phone: Home/Library header | toggle; `data-theme` flips; persists reload |
| 10 | Skip link | first tab stop | PROTECT | same | Tab once; visible; Enter focuses main |
| 11 | Back restores scroll | RouteEffects | PROTECT | same | scroll Library, open pattern, Back; scrollY restored |
| 12 | Research slugs and heading anchors | `/research/:slug` | PROTECT | `/guides/:slug`, old URL redirects | load old URL with slug |
| 13 | Every principle reachable | Principles page | UNIFY | Library principle lens lists all 199 with their patterns | count = PRINCIPLES.length |
| 14 | Home index of 203 | Home | DELETE (G2) | Library | — |
| 15 | 18 topic pages | routes | DELETE (G2) → redirect | Library topic filter | — |

## Token contract
`site/src/styles/tokens.css` stays the source. Ticket 01 adds: `--rail-w: 272px`, `--tabbar-h: 56px`, `--text-ui: 0.875rem`, `--text-ui-sm: 0.8125rem`, `--text-label: 0.75rem` (rem, not px), `--radius-ctl: 8px`, `--radius-panel: 12px`, `--ctl-h: 32px`, `--ctl-h-touch: 44px`. Tickets use tokens; no new hex.

## Ownership
| Ticket | Owns |
|---|---|
| 01 | `styles/tokens.css`, `styles/base.css` |
| 02 | `components/Layout.*`, `App.tsx`, `components/Rail.*` (new), `lib/routes.ts` (new) |
| 03 | `pages/ScenarioPage.*`, `components/Diptych.*` |
| 04 | `pages/LibraryPage.*` (new), delete `pages/CategoryPage.*`, `pages/PrinciplesPage.*`, `components/ScenarioCard.*` |
| 05 | `pages/Home.*`, `components/HeroSpecimen.*` |
| 06 | `pages/ResearchPage.*` → `pages/GuidesPage.*` |
| 07 | `pages/SkillsPage.*` (new), `lib/skills.ts` (new) |
| 08 | `components/CommandPalette.*`, `lib/search.ts` |
| 98 | any (removals only) |
Cross-ticket link fixes (an `href` to a renamed route) are allowed in any file and noted in the commit.

## Fixtures
None needed: content is static and always present (203 patterns, 199 principles, 19 guides). Dense scenario = `data-bulk-actions`; worst case = `ios-duo-arrangement-overlay` (widest frame) and the longest-title pattern.

## Verification environment
- Dev: `npm run dev -- --port 5288 --strictPort --host 127.0.0.1` in `site/`.
- Capture: `cd site && node ../skills/diptych-review/scripts/capture.mjs --config ../design-harness/capture.config.json --out ../design-journal/shots/<ticket> --lens --baseline ../design-journal/shots/00-baseline/report.json`
- Repo gates (all CI runs): `cd site && npm run build` (tsc -b + vite build). No unit, e2e or lint suites exist in the repo; `site/scripts/shots.mjs` uses `#/capture/:id`, which is unchanged.
- Live path: `npm run build && npm run preview`, then Pages deploy on push to `main` (user must ask for the push).
- Known probe noise: failures inside `.dk`/`.df` demo frames on Don't panes are the content, not the site.
