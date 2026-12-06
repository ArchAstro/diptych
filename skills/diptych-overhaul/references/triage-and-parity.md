# Preserve vs. Overhaul Triage & Capability Parity

Knowing **what not to change** is as important as knowing what to change — but PROTECT is a scalpel, not a fence. In the first ArchDev overhaul run, `src/threads/*` and `src/next/*` were marked "PROTECT — zero edits", which quietly exempted the densest, most-used surfaces from the overhaul and produced a token reskin. **That is the failure mode this file exists to prevent.**

## 0. Three Iron Rules

1. **PROTECT applies to behaviors, never to files or directories.** You protect "the `R` reply shortcut", "draft persistence", "the 820/1180px pane breakpoints" — not `src/threads/`. The protected surface *still receives* the new tokens, type scale, spacing, and chrome unification. If a protected behavior is implemented in a file you must restyle, you restyle the file and prove the behavior survives.
2. **The densest surface is never exempt.** The screen users spend 80% of their time in (threads, feed, editor, inbox) is where the overhaul is judged. If it looks the same after, the overhaul did not happen.
3. **PROTECT is capped.** If more than ~30% of surfaces (by user-time) land in PROTECT, you are hiding from the work. Re-triage with the user.

## 1. The 4-Bucket Triage (Phase 1 — reviewed with the user before concepts)

| Bucket | Meaning | Assign when | Allowed scope |
|---|---|---|---|
| **PROTECT** | Keep the *behavior* | Muscle-memory workflow, shortcut, edge-state handling, data-flow contract | Visual/token unification **required**; interaction model, shortcuts, pane contracts, and states frozen |
| **TUNE** | Surgical polish | Sound IA and interaction model; noisy borders, weak hierarchy, token drift, missing states | Tokens, spacing, optical alignment, hierarchy; no flow changes |
| **UNIFY** | Collapse drift | 3 styles of popover/toolbar/badge/sidebar across siblings; adjacent chrome that collides (two sidebars, nested headers) | One shared primitive + one grammar; **100% capability parity** |
| **RETHINK / DELETE** | Redesign or remove | Noun-organized IA, dead ends, pages that exist because a table exists, duplicated intent | Redesign from the job backwards, or delete with user approval |

Triage table columns: `Surface · User-time % · Bucket · Protected behaviors (list) · Why`.

## 2. Capability Parity Ledger (for every PROTECT / TUNE / UNIFY surface)

Written into `design-harness/DESIGN_CONTRACTS.md` **as this table**, linked from the owning ticket. A prose bullet list of protected behaviors is not a ledger: each row needs a trigger a script can fire and a state it can assert.

| Capability / Control | Current trigger & location | Edge states & shortcuts | Disposition | Target location |
|---|---|---|---|---|
| Thread reply & quote | Hover bar + `R` | Streaming reply, draft persistence, unread jump | **PROTECT** | Same shortcut; unified action-bar surface |
| Dock tabs (Work/PRs/Plan/Thread) | Right dock | Keyboard nav, collapse, 820/1180 breakpoints | **PROTECT** | Same contract; new tokens + hairline chrome |
| Status/sort/unread filters | 3 bars above list | URL sync, zero-match, active count | **UNIFY** | One filter rail with chips |
| "Quick tips" banner | Top of feed | Dismissible | **DELETE** | Removed (user approved) |

### What to unpack for dense UI (checklist)
1. **Keyboard & power paths**: `⌘K`, `J/K`, `R`, `Esc`, `]c/[c`, Vim mode, roving tabindex, focus restoration after delete/archive.
2. **Inline micro-interactions**: hover bars (and touch equivalents), optimistic send + retry, streaming/typing, unread dividers, scroll-pinning on arrival.
3. **Dense metadata**: timestamps (relative + absolute), status pills, presence, roles, attachment previews, truncation.
4. **Multi-pane contracts**: deep links, split-pane selection sync, dock/drawer stacking, resizers, Back-button scroll restoration.

## 3. Non-Regression Rules (enforced by the harness)

- Silent feature regression = **P0**. Nothing in the ledger disappears unless marked `DELETE` with user approval.
- Every ticket owning a ledger surface has a **Parity Check** exit criterion: drive each row **in the browser** (keyboard + edge states) against **seeded, populated data** and record PASS in the close reason. Unit tests are supporting evidence, not a Parity Check.
- Unify the grammar, don't dumb down the tool: hide *noise* (redundant borders, duplicate labels, competing accents), never hide primary capabilities behind mystery icons or 3-deep menus.
- **Collapsing is hiding.** A control the user must act on (answering a question, approving, replying) may not be collapsed by default to save height. If a redesign adds a click before a primary action, that is a ledger row and a user decision, not a layout detail.
- **One thing, one place.** When the same item appears in two or more places on one screen (inline marker, summary pill, side panel), UNIFY it: pick the home and remove the rest.
