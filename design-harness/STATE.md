# Overhaul state
Skill: diptych-overhaul@2026-12-06 (4c3fdcd)   Started: 2026-12-06   Base commit: 4c3fdcd   Branch: overhaul/site
Status: active

## Now
Phase: 5 (Ship)   Ticket: 99-final-review done (APPROVE WITH FIXES on 3169f0a; follow-up fixes in ce7407c)   Open gate: G4 (user)
Next action: G4 is the user's decision. Do not push or merge without it: main auto-deploys to Pages. After a go: push, watch the Pages deploy, check the live site, sync the skill script changes to installed copies (node scripts/install-local.mjs), archive the harness.

## Tickets
| Ticket | Commit | Status |
|---|---|---|
| 01-tokens-and-primitives | 1d098ca | self-verified |
| 02-shell-and-ia | 0c45591 | self-verified |
| 03-pattern-page | 319cc4d | self-verified |
| 04-library | 9e76bd4 | self-verified |
| 05-home | 4ee896e | self-verified |
| 06-guides | 3c99a54 | self-verified |
| 07-skills | 99324ad | self-verified |
| 08-command-palette | 59ed8d2 | self-verified |
| 98-subtractive-pass | b422c85 | self-verified |
| 99-final-review | ce7407c | reviewed by a fresh subagent (3 passes) |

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
- Open nits from the review: Back to a pattern can land ~40px off; reload mid-page returns to top (pre-existing); typed-in URLs share one history key.
- Tickets 01–08 and 98 are self-verified, so G4 is a user gate.
- No remote CI exists for this branch; the only remote check is the Pages deploy on main. Local gate: `npm run build`.
- Skill script changes on this branch (probes, capture actions, selftest) are not on main or in the installed copies yet.

## Evidence freshness
| Evidence | Captured at | Still valid? |
|---|---|---|
| Baseline shots + probes + lens (design-journal/shots/00-baseline) | 4c3fdcd | yes |
| All 13 routes, 8 viewports, light+dark, lens (design-journal/shots/99-head): 208/208, 0 new, 0 known | ce7407c | yes |
| design-journal/shots/98-head | b422c85 | STALE |
| Per-ticket shot sets 02…08 | various | STALE (superseded by 98-head) |
| Reskin Detector 4c3fdcd..HEAD: PASS, 0 smells, colour/token share 9.4% of 2,844 changed UI lines | b422c85 | yes |
| Parity ledger (design-harness/parity.mjs): 17/17 | ce7407c | yes |
| Independent review, 3 passes (journal: design-journal/index.html#review) | 3169f0a | ce7407c's two fixes not re-reviewed |

## Environment
Dev server: `npm run dev -- --port 5288 --strictPort --host 127.0.0.1` in site/ (already running)   Fixture switch: none needed (static content: 185 scenarios, 181 principles, 18 research notes are always present)   Capture: `cd site && node ../skills/diptych-review/scripts/capture.mjs --config ../design-harness/capture.config.json --out ../design-journal/shots/<ticket> --lens`
Live path: there is no backend. "Live" = production build (`npm run build`) served with `npm run preview`, then the GitHub Pages deploy on main.
