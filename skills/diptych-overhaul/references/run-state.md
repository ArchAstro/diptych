# Run State: Resume Across Sessions, Clean Up When Done

An overhaul outlives the session that started it. Context compacts, sessions crash, a different agent picks the work up the next morning. A run that keeps its state in the conversation is lost at that moment; one earlier run resumed from a brief whose first line had been cut off and worked for three hours without this skill loaded.

The model is the one workflow managers such as GSD use: **one small state file is the spine, it is written at every meaningful step, a new session looks for it before doing anything, and finishing the run archives the working files.**

## 1. Files (all under `design-harness/`)

| File | Holds | Written |
|---|---|---|
| `STATE.md` | The spine: phase, open gate, next action, decisions with who decided, blockers, what is stale. **≤ 150 lines.** | Every gate, every ticket close, every pause |
| `PROTOCOL.md` | The gate definitions, copied verbatim from the skill (`design-harness.md`) | Once, Phase 3; never edited |
| `DESIGN_CONTRACTS.md` | Concept, IA, tokens, ledger, verification environment | Phase 3; on seam changes |
| `state.json` | Machine-readable ticket status | Every ticket state change |
| `tickets/NN-*.md` | One per ticket; the close appends a `## Summary` (what changed, evidence paths, commit) | Phase 3; at close |
| `HANDOFF.md` | Only while paused mid-ticket: exactly where work stopped | On pause; **deleted on resume** |

Before Phase 3 there is no harness yet: create `design-harness/STATE.md` in **Phase 0**, as the first file of the run, and record G0–G3 there as they happen.

### `STATE.md` template
```markdown
# Overhaul state
Skill: diptych-overhaul@<version or date>   Started: <date>   Base commit: <sha>   Branch: <name>
Status: active | paused | blocked | complete

## Now
Phase: 4 (Execute)   Ticket: 03-threads (in_progress)   Open gate: none
Next action: <one imperative sentence a new session can act on>

## Gates
| Gate | Answer | Decided by | When |
|---|---|---|---|
| G0 | <link to the verbatim intake in the journal> | user | <time> |
| G3 | Concept C | delegate, on the user's behalf | <time> |

## Decisions (newest first, one line each)
- <date> Utility links move to the account menu (user, after G4 review)

## Blockers / open questions
- <what, who can unblock it>

## Evidence freshness
| Evidence | Captured at | Still valid? |
|---|---|---|
| Final shots | <sha> | yes |
| Live-backend run | <sha> | STALE: predates 02-shell |

## Environment
Dev server: <command, port>   Fixture switch: `?fixture=`   Capture: `node design-journal/capture.mjs ...`
```
Keep it a digest. History belongs in ticket summaries and the journal; when `STATE.md` passes 150 lines, move old decisions into the journal and leave one line pointing there.

## 2. Starting a session: look before you act

Every session, including the first, runs this before anything else (`node <skill>/scripts/run-state.mjs status` does steps 1–3):
1. **Look for a run.** `design-harness/STATE.md` in the working tree. Found → this is a resume, not a new run, even if the user's message reads like a fresh request. Also check `design-harness/archive/` so a finished run is not mistaken for none.
2. **Read in this order**: `STATE.md` → `HANDOFF.md` if present → `PROTOCOL.md` → the current ticket → `DESIGN_CONTRACTS.md`. Then load this skill and the ticket's `Skills:`. Do not read the whole journal or every ticket.
3. **Check the state against reality** before trusting it: does `git log` contain the commits `state.json` lists; is the branch the one `STATE.md` names; is the working tree dirty; is any evidence marked stale. A mismatch is reported to the user, not silently "fixed".
4. **Say what you found** in two lines (phase, ticket, next action) and continue from `Next action`. Never regenerate tickets, contracts or the artboard that already exist: an interrupted run continues, it does not restart.
5. If the instruction you were given looks truncated (starts mid-word, no verb), ask for it again. `STATE.md` tells you where the run is; it does not tell you what the user just asked.

### Adopting a harness that has no `STATE.md`
A run started by an older version of this skill, or a branch you were asked to take over, may have `DESIGN_CONTRACTS.md`, `state.json` and `tickets/` but no spine. `status` reports this as `run: "unadopted"`. Do not start Phase 0 and do not work outside the harness:
1. `node <skill>/scripts/run-state.mjs adopt` writes `STATE.md` from `state.json`, the ticket files and `git log`, with every piece of evidence marked STALE until re-captured.
2. Read it, correct what it guessed (phase, current ticket, gates you can confirm from the journal), and write `PROTOCOL.md` if it is missing.
3. Commit the state files. An untracked harness is invisible to the next session and to reviewers; `status` reports it as a problem.
4. Each follow-up fix becomes a ticket (`NN-followup-<what>`) with the usual exit criteria.

## 3. During the run: write state at every step

- **Gate asked** → `STATE.md` `Open gate:` names it and `Status: blocked` on the user. **Gate answered** → the Gates row, with who decided.
- **Ticket claimed / closed** → `state.json`, `STATE.md` `Now`, and the ticket's `## Summary`, in the same commit as the code.
- **Decision made outside a gate** (the user redirects, a delegate approves) → one line in Decisions, at the time, not reconstructed later.
- **Structure changed after evidence was captured** → mark that evidence STALE in the freshness table.
- **Pausing** (context nearly full, end of day, handing to another session) → write `HANDOFF.md`: the ticket, what is done, what is half-done and in which files, the exact next command, anything learned that is not yet in a file. Set `Status: paused`. Commit.
- **Write state before the long step, not after.** A crash during a 20-minute capture should leave `Next action: re-run capture for 03-threads`, not a stale line from two tickets ago.

`STATE.md`, `state.json` and ticket summaries are committed with the work, so the branch always carries its own resume point. Whether the journal's screenshots are committed is the user's call (they are large); the state files are not optional.

## 4. Finishing: clean up

When G4 passes (or the user ends the run), `node <skill>/scripts/run-state.mjs archive` after confirming with the user what ships:
1. **Archive** the working files to `design-harness/archive/<date>-<concept-slug>/`: `STATE.md` (with `Status: complete`), `state.json`, `tickets/`, `PROTOCOL.md`. Delete `HANDOFF.md`.
2. **Keep live** what stays useful: `DESIGN_CONTRACTS.md` (now the design record), the fixture layer, `capture.mjs` + `probes.config.json` (now the visual-regression suite).
3. **Remove scratch**: one-off scripts, superseded shot sets (`99-final-v2` when `v3` exists), stray dev servers and headless browsers you started, temp branches.
4. **Stale evidence is not shipped**: a shot set captured before the last structural commit is re-run or deleted, never left beside current ones.
5. **Report** what was archived, what was deleted and what was left, in the final message. Do not delete anything you did not create.

A new overhaul later starts with a fresh `STATE.md`; the archive is how it learns what the last one decided.
