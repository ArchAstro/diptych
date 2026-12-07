# Skills: new page — what they are and how to install
Before starting: read `design-harness/PROTOCOL.md`, then call the skill tool for every name on the `Skills:` line.
Owns: `pages/SkillsPage.*`, `lib/skills.ts`
Deps: 01, 02
Triage: NEW
Protected: none
Scenario: skills
Skills: diptych-design, diptych-craft
Mock: none
Tests: none exist

## What to build
- Install commands with copy buttons; the 20 skills as rows (name, when to use, link to its topic in the Library); how the four workflow skills fit together. Content read from the repo's skills/, not invented.

## Exit criteria
Probes pass at 320/390/669x951/951x669/768/1440 light+dark with no new failures against the baseline; every ledger row listed under Protected driven in the browser; Reskin Detector ≤ 1 smell and Stranger Test 3/3; component-lens crops at 390 and 1440 read; `npm run build` green; shots + report.json in `design-journal/shots/<ticket>/`; one commit.
