# Shell: rail on desktop, tab bar on phones, three destinations
Before starting: read `design-harness/PROTOCOL.md`, then call the skill tool for every name on the `Skills:` line.
Owns: `components/Layout.*`, `components/Rail.*`, `App.tsx`, `lib/routes.ts`
Deps: 01
Triage: RETHINK
Protected: 7, 8, 9, 10, 11, 12
Scenario: every route
Skills: diptych-design, diptych-navigation, diptych-mobile
Mock: #/concept/a/data-bulk-actions (rail, tab bar)
Tests: none exist

## What to build
- Replace the top header with the rail: brand, search trigger, Library/Guides/Skills, 17 topics; the open topic lists its patterns; current pattern marked; theme toggle at the foot.
- ≤ 860px: rail removed from the tab order; bottom tab bar Library · Guides · Skills · Search with safe-area padding.
- Routes and redirects exactly as the Locked IA table. Footer stats removed from every page (kept on Home only).
- Fixes baseline finding: Research link covering Search at 320.

## Exit criteria
Probes pass at 320/390/669x951/951x669/768/1440 light+dark with no new failures against the baseline; every ledger row listed under Protected driven in the browser; Reskin Detector ≤ 1 smell and Stranger Test 3/3; component-lens crops at 390 and 1440 read; `npm run build` green; shots + report.json in `design-journal/shots/<ticket>/`; one commit.
