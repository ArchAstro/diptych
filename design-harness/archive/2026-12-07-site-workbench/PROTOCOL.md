# Protocol (verbatim from diptych-overhaul; a resuming session follows this without the skill loaded)

## Hard Gates (the skill halts here; use `ask_user`, then wait)

| Gate | Where | Must have before continuing |
|---|---|---|
| **G0 Listen** | Phase 0 | User answered the intake questions |
| **G1 See** | Phase 1 | Populated fixture data on every route and the densest surface (`references/fixture-backend.md` §1). No blank baselines. |
| **G2 Diagnose** | end of Phase 1 | User saw the Noun→Job map, triage table, and IA diff and agreed on what gets MERGED / DELETED / PROTECTED |
| **G3 Choose** | Phase 2 | User picked a concept (or a blend) on the artboard. The agent never picks. |
| **G4 Ship** | Phase 5 | Reskin Detector passes, Stranger Test passes per surface, **remote** CI green on the head SHA, live-backend check re-run on the head SHA, `diptych-review` APPROVE from a fresh verifier. Any `self-verified` ticket makes G4 a user gate. |

### Gate integrity (a gate passed on paper is a failed gate)
1. **Never pre-fill a gate answer.** Every gate `ask_user` has ≥ 2 real options plus free text, and its **first option is `Hold — I haven't reviewed yet`**, so an auto-mode or timeout default stops the run instead of choosing for the user.
2. **Phase 0 questions are open.** Free text, or options that are categories ("IA", "look", "mobile") — never your guess at the answer. Show "what I inferred from history" as context above the question, never as a selectable answer.
3. **Unattended or auto mode:** do not use `ask_user` for G0–G4. Write the gate packet to the journal, end the turn with the question in plain text, and wait.
4. **Record who decided.** `G3: Concept C — decided by <user | delegate on the user's behalf at HH:MM> — rationale` goes in the journal and `DESIGN_CONTRACTS.md`. If the decider was not the user, the next report to the user restates the decision and its one-line rationale at the top.
5. **A gate is passed only by an answer the user (or their named delegate) typed.** "You selected A" may only be written when that happened.

---
# Anti-reskin gate
# Anti-Reskin Gate & Structural Delta

A recolor that passes every mechanical check is the most common way an "overhaul" fails. The first ArchDev run shipped lavender→sapphire + a nav reorder, self-reported 7/7 tickets verified and `APPROVE`, and the user's first reaction was "this doesn't seem like an overhaul." Run this gate at **Phase 2 (concepts)**, after **every surface ticket**, and at **Phase 5**.

## 1. Reskin Detector (mechanical, run before any human judgment)

Compute from `git diff <baseline>..HEAD` scoped to the UI. Run `node <skill>/scripts/reskin-detector.mjs --base <sha> --ui-root <dir> --nav-file <path> --surface-dir <dir>`; it prints the signals below as JSON with a smell count.

| Signal | Reskin smell | Required for an overhaul |
|---|---|---|
| Share of changed lines that are CSS custom-property values / color literals | > 50% | — |
| Nav/IA labels in the shell | Same set, maybe reordered | Set changed: destinations **merged or deleted** (count went down) |
| DOM structure of the densest surface (threads/feed/inbox) | Same element tree | Structural diff ≥ 1 of: merged chrome, removed wrapper/border layer, new composition |
| Component files touched on the densest surface | 0 (fenced as PROTECT) | ≥ 1, with Parity Check passed |
| Routes | Same count | Fewer |

Two or more smells → **the ticket/phase FAILS** regardless of overflow/contrast/touch results. Log the detector output in the journal.

- **Do not substitute your own checks.** DOM assertions that restate the ticket's goals ("left rail count = 0", "header is 48px") are exit criteria, not the detector. The detector reads the diff.
- **Tokens-only tickets** (01) are exempt, but must be labeled `TOKENS-ONLY` and never count as a surface ticket.
- **The gate does not expire at G4.** Any later request that touches a surface ("update the marketing page to match", "redo the header") is a surface ticket: run the detector and the Stranger Test before committing. A follow-up that changes one CSS file and is mostly color literals is a reskin, whatever it was asked for.

## 2. Stranger Test (human judgment, every surface ticket)

Place `00-baseline` and the after-shot side by side at `1440` and `390`, **populated data**, and answer in one line each:
1. Would someone who uses this daily notice within 3 seconds *what moved or disappeared* (not just "it's bluer")?
2. Did a chrome layer, wrapper, or destination **go away**?
3. Does the densest screen read calmer *and* keep every capability in the ledger?

Any "no" → not verified.

## 3. Concept Distinctness (Phase 2)

Concepts must differ in **structure**, not palette. Reject a concept set unless each concept has a different answer to at least two of:
- Top-level IA (what the 3–5 destinations are and what got merged)
- Shell posture (rail / top bar / none; where the dock lives; mobile bottom bar vs sheet)
- Signature element on the **densest** screen (not just the landing page)
- Density/type system (editorial vs instrument vs console)

"Borrow the theme from a sibling product" is not a concept; it's a token import.

## 4. Independence of the Final Verdict (Phase 5)

- The final `diptych-review` is **loaded with the skill tool in a fresh verifier** (not recalled from memory, not run by the agent that built the tickets) and run against **populated data**, on **every** top-level destination and the densest surface, at `320/768/1440` × light/dark.
- The repo's own CI/test/lint gates must be green **before** the verdict is written. This means the **remote** CI run on the head SHA; local green does not count. A red or pending CI is a `BLOCK`.
- The verdict section of the journal must include the Reskin Detector table and the three Stranger Test answers per surface. "7/7 verified" with no evidence is not a verdict.
---
# Usability probes
## 3. Usability Probes (run on every surface, every viewport — these replace "0 overflows")

Mechanical overflow/contrast/44px checks stay, but each ticket **also** asserts task-level probes in the headless browser, on `dense` and `worst-case` scenarios, at `320 / 390 / 669×951 (Duo portrait) / 951×669 (Duo landscape) / 768 / 1440`, light + dark:

| Probe | Assertion |
|---|---|
| **Primary action reachable** | The surface's main control (composer, "New", "Approve") is within the viewport **without scrolling** and not occluded by fixed bars (`elementFromPoint` at its center returns the control). |
| **Chrome budget** | Fixed/sticky chrome (headers + bars + toolbars) ≤ 30% of viewport height on phones, ≤ 20% on desktop. |
| **Can complete the job** | Type into composer → send → message appears → streamed reply arrives. Open each dock/drawer tab → content visible → close. Filter → count changes → clear. |
| **Keyboard path** | Tab order reaches the primary action in ≤ 6 tabs from page load; every ledger shortcut fires. |
| **Focus visible & unobscured** | Focused element's rect is fully inside the viewport minus fixed chrome (WCAG 2.4.11). |
| **Content density** | Visible message/row count at 390×852 ≥ the baseline's count (the overhaul must not show *less*). |
| **Back/scroll** | Navigate away and Back → scroll position and open dock restored. |

| **No overlap** | No two interactive elements' rects intersect (unless one contains the other), and no interactive element's center is covered by another element. Run it on every header, toolbar and message row. Overflow checks do not catch this: a button drawn on top of its neighbor has zero horizontal overflow. |
| **Nav collision** | No two children of a header/nav overlap, and no nav label or title is clipped below a readable minimum (`scrollWidth > clientWidth` with fewer than ~12 visible characters is a FAIL). |

Also capture at `1024×768` and `1280×800`: crowded top bars fail between tablet and wide desktop, where the base viewport set has no sample.

### A probe must be able to fail
The first probes written for this skill included one hard-coded to `pass: true` and a "primary action" selector that matched the first link on the page. They reported 120/120 PASS while the mobile header had one button drawn over another and CI later found four shell regressions.
1. Use `diptych-review/scripts/probes.mjs` (the sibling skill; shared with reviews) as the implementation; do not re-derive the probes from this table.
2. Each route declares its **own** `primary:` selector and `job:` steps in `probes.config.json` (kept beside `DESIGN_CONTRACTS.md`). A generic `button, a[href]` fallback is invalid.
3. **Chrome budget** sums every `position: fixed | sticky` element found in the DOM, not a hand-written list of selectors, so new chrome added by the overhaul is counted.
4. **Content density** compares against the baseline's `report.json` and fails below it. It is never a constant.
5. **Mutation check, once per probe**: run it against a deliberately broken state (hide the primary control, add a 400px fixed header, absolutely position one button over another) and confirm it reports FAIL. Log the mutation results in the journal. A probe that has never failed is not evidence.
6. `can_complete_job` runs at every viewport, not only the largest and smallest.

A failed probe is a **P0** on that ticket. Screenshots from a failed probe still go into the journal, labeled `FAIL`, so the user sees it.

---
## 4. Orchestrator & Verifier Protocol

Never trust a worker's self-report. When a ticket closes:
1. **Check Ownership**: `git diff --name-only` only touches `Owns:`.
2. **Re-run Proof + Probes**: independently, on `dense` and `worst-case`, every viewport. Read the `report.json`; a single failed probe reopens the ticket.
3. **Parity Check**: drive each `Protected:` behavior live yourself.
4. **Anti-reskin**: run the Reskin Detector and answer the Stranger Test from the before/after pair. Two smells or any "no" → reopen.
5. **Inspect Visuals**: look at the phone + Duo shots, not just desktop. Compare to the artboard. Then open the component crops (`--lens`): page shots are too small to show a misaligned control or a wrapped label.
6. **Repo gates**: every listed CI job this ticket triggers, green, including e2e.
7. **Journal + Commit**: append the entry (before/after, probes, detector, rationale, SHA); one commit per ticket.
8. **Propagate seam changes** to `DESIGN_CONTRACTS.md` and downstream tickets immediately.

### Single-agent runs
If you wrote the ticket's code, you cannot verify it. Spawn a fresh verifier (subagent or new session) and give it only `PROTOCOL.md`, the ticket, the fixture URL and the diff range. It re-runs the probes, drives the ledger rows in the browser, runs the Reskin Detector and answers the Stranger Test. If no verifier is available, set the status to `self-verified`, never `verified`; G4 then becomes a user gate that lists every self-verified ticket.

One ticket = one commit. Two tickets sharing a commit, or two tickets sharing a file, is a protocol violation: split them.
