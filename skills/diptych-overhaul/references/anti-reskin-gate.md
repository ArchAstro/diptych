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
