# Design Harness (Adapted from `ArchAstro/beads_harness`)

A deterministic, wave-based execution harness for full-site overhauls. Instead of one sprawling refactor that drifts and breaks mobile, the overhaul is split into small, disjoint tickets with **visual + functional exit criteria** and **independent verification**.

## Directory Layout

```text
design-harness/
├── DESIGN_CONTRACTS.md          # Locked tokens, IA, seams, ownership map (orchestrator-owned)
├── worker.md                    # Worker protocol for every ticket
├── state.json                   # Ticket status if `bd` (beads) is not installed
└── tickets/
    ├── 01-tokens-and-primitives.md
    ├── 02-shell-and-ia.md
    ├── 03-<primary-surface>.md
    ├── ...
    ├── 98-subtractive-pass.md
    └── 99-final-diptych-review.md
```

> If `bd` (beads) is installed in the repo, seed `design-harness/tickets/*.md` into `bd` just like `beads-harness` (`bd create`, `bd update --claim`, `bd close --reason`). Otherwise, track status (`ready` | `in_progress` | `verified` | `blocked`) in `design-harness/state.json`.

## 1. `DESIGN_CONTRACTS.md` (Seams as Code)

Settled and locked after Phase 2 artboard approval. Every worker reads it before editing:

- **Chosen Concept & Thesis**: Name of approved concept, 1-sentence visual direction, and the **one signature element**.
- **Locked IA Tree**: Exact routes, nav items, mobile nav posture, and URL params.
- **Token Contract**: Exact CSS custom properties (OKLCH light/dark/P3 palette, font families + fallback metrics, fluid type scale, 4px spacing scale, radii, motion tokens). *Wave 1 writes these as real CSS; downstream tickets consume them and never hardcode hex/px.*
- **Ownership Map (`Owns:`)**: Every file/directory mapped to exactly one ticket. Shared manifests (`package.json`, router root, `tokens.css`) belong to the orchestrator or Wave 1 only.
- **Protected Behaviors & Capability Parity Ledger**: `PROTECT` names *behaviors* (shortcuts, pane contracts, states), never directories. Ledger per dense surface. Silent regression = P0.
- **Fixture Tier & Scenarios**: which tier (`A` MSW / `B` fixture server / `C` seeded DB), the switch (`?fixture=` / env), and the scenario each ticket verifies against (`dense`, `worst-case`, `error-partial`, role scenarios). See `fixture-backend.md`.
- **Verification Environment**: dev/preview command, `capture.mjs --scenario <name>` with probes, viewports (`320`, `390`, `669×951`, `951×669`, `768`, `1440`), themes (`light`, `dark`, `prefers-reduced-motion`), and the repo's own CI/test/lint commands that must be green per ticket.

## 2. Ticket Spec Template (`design-harness/tickets/NN-name.md`)

Every ticket MUST include `Owns`, `Deps`, `Skills`, `Mock`, and `Exit Criteria`:

```markdown
# <surface>: <single concrete outcome>
Owns: `src/threads/ThreadView.tsx`, `src/threads/thread.css`, `src/threads/Composer.*`
Deps: 01-tokens-and-primitives, 02-shell-and-ia
Triage: UNIFY
Protected: `R` reply shortcut, draft persistence, 820/1180 pane breakpoints, 4 dock tabs, streaming reply, unread jump
Scenario: dense-thread, worst-case
Skills: diptych-design, diptych-mobile, diptych-ios, diptych-typography
Mock: `design-journal/artboard.html#concept-b-thread`

## What to build
- Collapse the 3-row mobile header (back · title · meta · toolbar) into one 56px row; move thread meta into a tappable title.
- Composer always visible above the bottom bar on every phone/Duo posture; dock reachable from a single affordance.
- Delete the duplicated message-card border + background layer; hierarchy via type and ink.

## Exit Criteria (all required to close)
1. **Visual match**: matches approved artboard structure and signature element.
2. **Layouts & resolutions**: zero horizontal overflow at `320`, `390`, `669×951`, `951×669`, `768`, `1440`.
3. **Themes & motion**: contrast AA in light + dark; reduced motion drops spatial transforms, keeps fades.
4. **Touch & keyboard**: targets `≥ 44×44` on coarse; `:focus-visible` on every control; Tab reaches primary action in ≤ 6.
5. **Usability probes PASS** (`fixture-backend.md` §3) on `dense` + `worst-case`, every viewport: primary action reachable without scroll and unoccluded; chrome ≤ 30% of phone viewport; type→send→streamed reply; each dock tab opens with content; focus never behind fixed chrome; visible density ≥ baseline; Back restores scroll + dock.
6. **Capability parity**: every `Protected:` behavior and ledger row driven live and PASS.
7. **Anti-reskin**: Reskin Detector ≤ 1 smell; Stranger Test 3/3 yes (`anti-reskin-gate.md`).
8. **Negative control**: 120-char title / 0 items / API 500 on one region — layout intact, no crash.
9. **Repo gates**: project typecheck, unit tests, lint green.
10. **Journal evidence**: `design-journal/shots/<ticket>/` with `report.json` (probes per viewport) and before/after pairs.

## Prove
`<build cmd>` + `node design-journal/capture.mjs --scenario dense-thread,worst-case --routes /threads/:id` asserting 0 console errors, 0 overflows, all probes PASS, screenshots saved; then `<repo test/lint cmds>`.
```

## 3. Wave Structure

0. **Wave 0 — Fixture layer** (`00-fixtures`): if the Seeing Gate failed in Phase 1, this ticket builds the fixture tier + scenario catalogue + `capture.mjs --scenario` with probes. Everything downstream depends on it.
1. **Wave 1 — Tokens & Walking Skeleton** (`01-tokens-and-primitives`, `02-shell-and-ia`): real tokens, font metrics, the new job-shaped IA shell (with the reduced destination set), mobile posture.
2. **Wave 2 — The densest surface first** (`03-<threads|feed|inbox>`): the overhaul is judged here; do it before the landing page.
3. **Wave 3..N — Remaining surfaces**: parallel when `Owns:` are disjoint; each loads its routed `diptych-*` skills.
4. **Final Wave**: `98-subtractive-pass` (remove ≥ 1 element per screen, log each) + `99-final-review` (`diptych-review`, populated, all viewports, CI green).

## 4. Orchestrator & Verifier Protocol

Never trust a worker's self-report. When a ticket closes:
1. **Check Ownership**: `git diff --name-only` only touches `Owns:`.
2. **Re-run Proof + Probes**: independently, on `dense` and `worst-case`, every viewport. Read the `report.json`; a single failed probe reopens the ticket.
3. **Parity Check**: drive each `Protected:` behavior live yourself.
4. **Anti-reskin**: run the Reskin Detector and answer the Stranger Test from the before/after pair. Two smells or any "no" → reopen.
5. **Inspect Visuals**: look at the phone + Duo shots, not just desktop. Compare to the artboard.
6. **Repo gates**: typecheck/tests/lint green.
7. **Journal + Commit**: append the entry (before/after, probes, detector, rationale, SHA); one commit per ticket.
8. **Propagate seam changes** to `DESIGN_CONTRACTS.md` and downstream tickets immediately.
