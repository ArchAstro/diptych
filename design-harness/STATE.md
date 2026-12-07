# Overhaul state
Skill: diptych-overhaul@2026-12-06 (4c3fdcd)   Started: 2026-12-06   Base commit: 4c3fdcd   Branch: overhaul/site
Status: active

## Now
Phase: 4 (Execute)   Ticket: 01-tokens-and-primitives   Open gate: none
Next action: Work tickets in order 01 → 02 → 03 → 04 → 05 → 06 → 07 → 08 → 98 → 99 (design-harness/tickets). One commit each.

## Gates
| Gate | Answer | Decided by | When |
|---|---|---|---|
| G0 | design-journal/journal.md (option picks: look+hierarchy, IA; look up, browse, show others; nothing sacred; no anchors) | user | 2026-12-06 ~9:00 PM MST |
| G2 | Structure: agree as proposed (Library · Guides · Skills; Principles merged). Protect list is right. Time split about right (pattern page 55%) | user | 2026-12-06 ~9:15 PM MST |
| G3 | Concept A · Workbench | user | 2026-12-06 8:47 PM MST |

## Decisions (newest first, one line each)
- 2026-12-06 Work on branch overhaul/site (main auto-deploys to Pages); design-journal/shots/ gitignored (agent)
- 2026-12-06 Scope: the Diptych site in site/ (user: "do the overahaul on the design site itself")
- 2026-12-06 playwright@1.60.0 added to site devDependencies so the capture suite runs from site/ (agent)

## Blockers / open questions
- none

## Evidence freshness
| Evidence | Captured at | Still valid? |
|---|---|---|
| Baseline shots + probes + lens (design-journal/shots/00-baseline) | 4c3fdcd | yes |

## Environment
Dev server: `npm run dev -- --port 5288 --strictPort --host 127.0.0.1` in site/ (already running)   Fixture switch: none needed (static content: 185 scenarios, 181 principles, 18 research notes are always present)   Capture: `cd site && node ../skills/diptych-review/scripts/capture.mjs --config ../design-harness/capture.config.json --out ../design-journal/shots/<ticket> --lens`
Live path: there is no backend. "Live" = production build (`npm run build`) served with `npm run preview`, then the GitHub Pages deploy on main.
