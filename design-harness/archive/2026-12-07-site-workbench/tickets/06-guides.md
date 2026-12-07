# Guides: renamed research, readable on phones
Before starting: read `design-harness/PROTOCOL.md`, then call the skill tool for every name on the `Skills:` line.
Owns: `pages/GuidesPage.*` (from `pages/ResearchPage.*`)
Deps: 01, 02
Triage: TUNE
Protected: 12
Scenario: 08-mobile-web at 320 and 768
Skills: diptych-design, diptych-typography, diptych-mobile
Mock: none
Tests: none exist

## What to build
- Rename in UI and routes. Index as dense rows. Doc: TOC becomes a collapsed 'On this page' control ≤ 1100px instead of overlapping body links; tables and code scroll inside themselves (fixes 28px overflow at 320).

## Exit criteria
Probes pass at 320/390/669x951/951x669/768/1440 light+dark with no new failures against the baseline; every ledger row listed under Protected driven in the browser; Reskin Detector ≤ 1 smell and Stranger Test 3/3; component-lens crops at 390 and 1440 read; `npm run build` green; shots + report.json in `design-journal/shots/<ticket>/`; one commit.
