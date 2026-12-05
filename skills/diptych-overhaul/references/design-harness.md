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
- **Protected Surfaces & Capability Parity Ledger**: Explicit list of `PROTECT` components/behaviors that must not be rewritten or degraded, plus the per-surface Capability Parity Ledger for complex controls (threads, feeds, composers, filters, shortcuts). Silent feature regression is a P0 failure.
- **Verification Environment**: Dev/preview server command, headless browser capture command, required viewports (`320px`, `768px`, `1440px`), and themes (`light`, `dark`, `prefers-reduced-motion`).

## 2. Ticket Spec Template (`design-harness/tickets/NN-name.md`)

Every ticket MUST include `Owns`, `Deps`, `Skills`, `Mock`, and `Exit Criteria`:

```markdown
# <surface>: <single concrete outcome>
Owns: `src/pages/Home.tsx`, `src/pages/Home.css`, `src/components/HeroSpecimen.*`
Deps: 01-tokens-and-primitives, 02-shell-and-ia
Triage: UNIFY (or TUNE / RETHINK)
Protected: `ComposerShortcuts`, `ThreadReplyFlow` (do not alter behavior or shortcuts)
Skills: diptych-design, diptych-typography, diptych-craft
Mock: `design-journal/artboard.html#concept-b-home`

## What to build
- Replace the 3-card hero with an asymmetric 2-column composition (editorial claim + live interactive specimen).
- Preserve existing URL query sync (`?q=&platform=`).
- Delete decorative eyebrow dividers and nested card borders.

## Exit Criteria (all required to close)
1. **Visual match**: Matches approved artboard hierarchy, proportions, and signature element.
2. **Layouts & resolutions**: Zero horizontal overflow (`scrollWidth <= clientWidth`) at `320px`, `768px`, and `1440px`.
3. **Themes & motion**: Clean contrast (`≥ 4.5:1` text, `≥ 3:1` UI) in both `light` and `dark` modes; `prefers-reduced-motion: reduce` removes spatial transforms while keeping opacity/color feedback.
4. **Touch & keyboard**: All interactive targets `≥ 44×44px` on `pointer: coarse`; `:focus-visible` ring visible on every control; logical Tab order.
5. **All states**: Default, hover (fine-pointer gated), focus, loading, empty, error, and worst-case long copy.
6. **Capability parity & non-regression**: Every `PROTECT` / `TUNE` / `UNIFY` capability, shortcut, and edge state in the Parity Ledger still works end-to-end (no silently dropped controls).
7. **Negative control**: Inject a 120-character title or trigger an empty/error state and confirm layout stays intact without clipping or crashing.
8. **Journal evidence**: Capture screenshots to `design-journal/shots/03-home/` (`320-light.png`, `320-dark.png`, `1440-light.png`, `1440-dark.png`).

## Prove
`npm run build` + headless browser check script over `/` at `320px`, `768px`, `1440px` (light + dark + reduced motion) asserting 0 console errors, 0 overflows, and saving screenshots.
```

## 3. Wave Structure

1. **Wave 1 — Tokens & Walking Skeleton** (`01-tokens-and-primitives`, `02-shell-and-ia`):
   - Compiles real tokens, font metrics, base resets, and the new IA shell before any page ticket starts.
   - Prevents token drift and catches routing/layout seams immediately.
2. **Wave 2..N — Disjoint Surface Tickets**:
   - Run in parallel when `Owns:` paths do not overlap.
   - Each ticket loads its listed `diptych-*` skills before coding.
3. **Final Wave — Subtraction & Adversarial Gate**:
   - `98-subtractive-pass`: Walk every route against `references/award-craft-bar.md` and remove at least one unnecessary element per screen (borders, redundant labels, extra chrome, filler copy). Log every deletion in the Visual Design Journal.
   - `99-final-diptych-review`: Run `diptych-review` over the full site. Must earn `APPROVE` with 0 P0/P1 findings.

## 4. Orchestrator & Verifier Protocol

Never trust a worker's self-report. When a ticket closes:
1. **Check Ownership**: Confirm `git diff --name-only` only touches paths in `Owns:`.
2. **Re-run Proof**: Run the ticket's build + headless browser verification independently.
3. **Inspect Visuals**: Open/read the captured `320px` and `1440px` (light + dark) screenshots and compare against the artboard mock and baseline.
4. **Update Visual Design Journal**: Append a journal entry for the ticket (Before vs After screenshots, what changed, proof status, commit SHA).
5. **Commit Atomically**: One commit per verified ticket (`overhaul(03-home): ...`).
6. **Propagate Seam Changes**: If a ticket needed a shared token or contract tweak, update `DESIGN_CONTRACTS.md` immediately and notify downstream tickets before starting the next wave.
