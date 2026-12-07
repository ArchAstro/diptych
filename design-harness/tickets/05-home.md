# Home: the pitch and three doors
Before starting: read `design-harness/PROTOCOL.md`, then call the skill tool for every name on the `Skills:` line.
Owns: `pages/Home.*`, `components/HeroSpecimen.*`
Deps: 01, 02
Triage: RETHINK
Protected: 1
Scenario: home
Skills: diptych-design, diptych-typography, diptych-visual
Mock: none
Tests: none exist

## What to build
- One screen and a half at most (baseline 21,600px): what Diptych is, one live specimen, three doors with real counts, install line for the skills. No index.

## Exit criteria
Probes pass at 320/390/669x951/951x669/768/1440 light+dark with no new failures against the baseline; every ledger row listed under Protected driven in the browser; Reskin Detector ≤ 1 smell and Stranger Test 3/3; component-lens crops at 390 and 1440 read; `npm run build` green; shots + report.json in `design-journal/shots/<ticket>/`; one commit.
