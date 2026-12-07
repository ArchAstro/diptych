# Overhaul state
Skill: diptych-overhaul@2026-12-06 (4c3fdcd)   Started: 2026-12-06   Base commit: 4c3fdcd   Branch: overhaul/site
Status: blocked

## Now
Phase: 1 (Diagnose)   Ticket: none   Open gate: G2
Next action: Get the user's G2 answer on the diagnosis in design-journal/journal.md (job map, triage, time estimates); then Phase 2: build 2-3 structurally different concepts on the artboard.

## Gates
| Gate | Answer | Decided by | When |
|---|---|---|---|
| G0 | design-journal/journal.md (option picks: look+hierarchy, IA; look up, browse, show others; nothing sacred; no anchors) | user | 2026-12-06 ~9:00 PM MST |
| G2 | open | — | — |

## Decisions (newest first, one line each)
- 2026-12-06 Work on branch overhaul/site (main auto-deploys to Pages); design-journal/shots/ gitignored (agent)
- 2026-12-06 Scope: the Diptych site in site/ (user: "do the overahaul on the design site itself")
- 2026-12-06 playwright@1.60.0 added to site devDependencies so the capture suite runs from site/ (agent)

## Blockers / open questions
- G2: user must agree what is merged, new and protected

## Evidence freshness
| Evidence | Captured at | Still valid? |
|---|---|---|
| Baseline shots + probes + lens (design-journal/shots/00-baseline) | 4c3fdcd | yes |

## Environment
Dev server: `npm run dev -- --port 5288 --strictPort --host 127.0.0.1` in site/ (already running)   Fixture switch: none needed (static content: 185 scenarios, 181 principles, 18 research notes are always present)   Capture: `cd site && node ../skills/diptych-review/scripts/capture.mjs --config ../design-harness/capture.config.json --out ../design-journal/shots/<ticket> --lens`
Live path: there is no backend. "Live" = production build (`npm run build`) served with `npm run preview`, then the GitHub Pages deploy on main.
