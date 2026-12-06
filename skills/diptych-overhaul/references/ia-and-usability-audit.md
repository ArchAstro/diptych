# Macro IA & Usability Audit Protocol

Use during **Phase 1**. Ignore pixel polish — hunt the structural defects that make the whole product feel like "a bunch of separate things".

## 0. Prerequisite: Populated, Worst-Case Data

**Do not audit or baseline an empty account.** The first ArchDev run captured every baseline on "0 threads / repositories unavailable" and then verified the overhaul against the same blank screens. Before any screenshot:
- Seed (or sign into) an account with realistic volume: ≥ 20 list items, long titles, a live thread with ≥ 15 messages and open dock tabs, ≥ 1 populated PR diff, at least one error/partial state.
- Record the seed command/fixture in `DESIGN_CONTRACTS.md` → *Verification Environment* so every ticket uses the same data.

## 1. Site Inventory & IA Tree

For every route: **job (one verb)**, entry points, click depth from home, overlap with other routes, **user-time %** (estimate from analytics or ask the user). Draw the tree.

## 2. Jobs-to-be-Done Lens (the lens that was missing)

Most product IA is a filing cabinet: nav items named after database tables (`Threads · Projects · Tasks · Loops · PRs · Code · Artifacts · Insights`). Reordering a filing cabinet is not an overhaul.

Ask instead: **what are the 3–5 jobs a user shows up to do?** e.g. *Catch up on what happened · Direct the agent · Review & ship · Fix what broke · Configure*. A job-shaped destination (like a "Catch up" feed that merges PR activity, thread updates, and CI) solves a problem; a noun-shaped one makes the user assemble the answer across tabs.

Produce the **Noun → Job map**:

| Today (noun) | Job it secretly serves | Proposed job-shaped home | Fate |
|---|---|---|---|
| `/threads`, `/tasks`, `/loops` | Direct & watch agent work | **Work** (one list, filter chips for kind) | MERGE |
| `/pulls`, `/catch-up`, `/actions` | Review & ship | **Ship** (catch-up feed + review queue) | MERGE |
| `/insights/*`, `/metrics` | Understand trends | Fold into Home as a strip | DELETE routes |

**Reduction target:** the new top-level must have *fewer* destinations than the old one. If the count didn't drop, you reorganized, you didn't overhaul.

**Reduction is not burial.** Add a `New path` column to the map: clicks from home, and whether the path is visible. A destination with more than ~5% of user-time may not become ⌘K-only or menu-only; it keeps a visible one-tap path (chip, tab, inline section). Fewer top-level items achieved by hiding used features is a regression with a smaller nav.

## 3. The 7 Macro Diagnostic Lenses

Score `PASS / WEAK / BROKEN` with `file:line` + screenshot evidence:

1. **5-second comprehension** — first viewport at `1440×900` and `390×844`: what is this, who's it for, what do I click?
2. **IA shape** — noun-organized or job-organized? Top-level count? Duplicated intent across routes?
3. **Hierarchy & focal point** — one anchor per viewport, or four elements at the same volume?
4. **Chrome-to-content ratio** — % of viewport that is content vs headers, nested borders, breadcrumbs, filler badges.
5. **Visual voice** — swap the logo: could this be any SaaS?
6. **Cross-device posture** — designed for a thumb, or a squished desktop?
7. **Adjacent-chrome collision** — do neighboring surfaces fight? (shell sidebar + settings sidebar = two rails; page header under app header; dock tabs beside page tabs). Every new chrome element must be checked against what it sits next to. **Measure it**: the No-overlap and Nav-collision probes (`fixture-backend.md` §3) at every viewport including 1024 and 1280. A crowded bar patched with `overflow: hidden` or a one-off breakpoint is still crowded: move items out (utility links into the account menu, labels to icons with tooltips when tight).

## 4. Output

Diagnosis table (lens · status · what's broken · *structural* fix) and the **Before → After IA diff** (kept / merged / renamed / deleted) go into the journal **and** are shown to the user before Phase 2. Deleting a bad destination beats redesigning it.
