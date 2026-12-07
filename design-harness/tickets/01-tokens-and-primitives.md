# Tokens: workbench density tokens (TOKENS-ONLY)
Before starting: read `design-harness/PROTOCOL.md`, then call the skill tool for every name on the `Skills:` line.
Owns: `site/src/styles/tokens.css`, `site/src/styles/base.css`
Deps: none
Triage: TUNE
Protected: 9, 10
Scenario: data-bulk-actions
Skills: diptych-design, diptych-typography, diptych-spacing
Mock: #/concept/a/data-bulk-actions
Tests: none exist

## What to build
- Add the tokens in DESIGN_CONTRACTS → Token contract. Shared classes for mono label, kbd, quiet button at control height.

## Exit criteria
Probes pass at 320/390/669x951/951x669/768/1440 light+dark with no new failures against the baseline; every ledger row listed under Protected driven in the browser; Reskin Detector ≤ 1 smell and Stranger Test 3/3; component-lens crops at 390 and 1440 read; `npm run build` green; shots + report.json in `design-journal/shots/<ticket>/`; one commit.
