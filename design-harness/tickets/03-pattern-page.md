# Pattern page: two-up bench and the spine (densest surface)
Before starting: read `design-harness/PROTOCOL.md`, then call the skill tool for every name on the `Skills:` line.
Owns: `pages/ScenarioPage.*`, `components/Diptych.*`
Deps: 01, 02
Triage: RETHINK
Protected: 1, 2, 3, 4, 5, 6
Scenario: data-bulk-actions, ios-duo-arrangement-overlay, a phone-frame pattern, longest title
Skills: diptych-design, diptych-mobile, diptych-spacing, diptych-visual
Mock: #/concept/a/<id>
Tests: none exist

## What to build
- Compact head (id line, title, problem, pager). Demo starts within the first 220px at 1440 (baseline: 450px).
- Bench: two panes, verdict + title + Reset in a 48px pane header. Phone: sticky Don't/Do switch above the bench; nothing floats over the demo.
- Spine: bad.why[i] across from good.why[i], numbered. Descriptions sit under each pane header as one line that expands.
- Three ways as a table; principles expand inline and link to the Library principle filter; sources.
- Fixes baseline findings: floating switch covering the demo; duo overflow at 320/390.

## Exit criteria
Probes pass at 320/390/669x951/951x669/768/1440 light+dark with no new failures against the baseline; every ledger row listed under Protected driven in the browser; Reskin Detector ≤ 1 smell and Stranger Test 3/3; component-lens crops at 390 and 1440 read; `npm run build` green; shots + report.json in `design-journal/shots/<ticket>/`; one commit.
