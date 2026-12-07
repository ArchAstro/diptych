# ⌘K: search patterns, principles and guides
Before starting: read `design-harness/PROTOCOL.md`, then call the skill tool for every name on the `Skills:` line.
Owns: `components/CommandPalette.*`, `lib/search.ts`
Deps: 02, 04, 06
Triage: TUNE
Protected: 8
Scenario: queries 'menu', 'fitts', 'mobile', zero results
Skills: diptych-design, diptych-navigation
Mock: none
Tests: none exist

## What to build
- Results grouped Patterns / Principles / Guides / Pages; principle results go to the Library filter; no open/close animation; count announced.

## Exit criteria
Probes pass at 320/390/669x951/951x669/768/1440 light+dark with no new failures against the baseline; every ledger row listed under Protected driven in the browser; Reskin Detector ≤ 1 smell and Stranger Test 3/3; component-lens crops at 390 and 1440 read; `npm run build` green; shots + report.json in `design-journal/shots/<ticket>/`; one commit.
