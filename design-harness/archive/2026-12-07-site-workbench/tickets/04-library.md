# Library: one index with topic, platform and principle lenses
Before starting: read `design-harness/PROTOCOL.md`, then call the skill tool for every name on the `Skills:` line.
Owns: `pages/LibraryPage.*`; deletes `pages/CategoryPage.*`, `pages/PrinciplesPage.*`, `components/ScenarioCard.*`
Deps: 01, 02
Triage: RETHINK
Protected: 7, 11, 13
Scenario: all 185; q with 0 results; principle lens
Skills: diptych-design, diptych-data, diptych-navigation
Mock: none (structure agreed at G2; rows follow the rail's density)
Tests: none exist

## What to build
- Dense rows (not cards): title, Don't → Do one-liners, platform. Grouped by the active lens. Filter input + platform chips; all state in the URL; result count announced; real zero-result state with a clear action.
- Principle lens: all 181 principles, each with summary, source and its patterns.

## Exit criteria
Probes pass at 320/390/669x951/951x669/768/1440 light+dark with no new failures against the baseline; every ledger row listed under Protected driven in the browser; Reskin Detector ≤ 1 smell and Stranger Test 3/3; component-lens crops at 390 and 1440 read; `npm run build` green; shots + report.json in `design-journal/shots/<ticket>/`; one commit.
