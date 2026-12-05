# Preserve vs. Overhaul Triage & Capability Parity

Knowing **what not to change** is just as important as knowing what to change. Complex apps (messaging, threads, feeds, editors, multi-pane workspaces) pack years of hard-won workflows into dense controls. A reckless redesign strips power-user capability and destroys muscle memory; a disciplined overhaul **protects what works, unifies what drifted, and rethinks only what is broken**.

## 1. The 4-Bucket Triage Framework (Phase 1.5 — before Concept Artboard)

Classify every major surface, flow, and complex control into one of four buckets and review the table with the user:

| Bucket | Meaning | When to assign | Allowed scope |
|---|---|---|---|
| **PROTECT** | Leave alone | High-craft, battle-tested, or heavy muscle-memory workflows (e.g., composer shortcuts, thread reply flow, core keyboard navigation). | Zero structural rewrite. Inherit new CSS tokens only if harmless; otherwise untouched. |
| **TUNE** | Surgical polish | Sound IA and interaction model, but visually inconsistent, noisy borders, weak typography, or missing edge states. | Refine tokens, spacing, optical alignment, hierarchy, and polish without changing how it works. |
| **UNIFY** | Consolidate drift | Multiple overlapping controls, 4 styles of popovers/toolbars/badges, or fragmented chrome across sibling views. | Merge onto one shared primitive/visual language while keeping **100%** of capabilities. |
| **RETHINK / DELETE** | Ground-up redesign or removal | Broken IA, dead-end flows, confusing mental model, or redundant chrome/pages. | Redesign from first principles on the artboard, or delete with user approval. |

**Rule of thumb:** If > 70% of a mature app is marked `RETHINK`, stop and verify you aren't rewriting working machinery just to make everything look "new."

## 2. Unpacking Complex Controls (Feeds, Threads, Composers, Inspectors)

Before modifying any dense interactive surface, write a **Capability Parity Ledger** in `design-harness/DESIGN_CONTRACTS.md` (and link it from the owning ticket):

| Capability / Control | Current Trigger & Location | Edge States & Shortcuts | Disposition | Target Location |
|---|---|---|---|---|
| Thread reply & quote | Hover action bar + `R` shortcut | Streaming reply, draft persistence, unread jump | **PROTECT** | Same shortcut & flow; unified action-bar surface |
| Inline reactions + picker | Message footer `+` button | Keyboard nav, skin tones, custom emoji, count > 99 | **TUNE** | Same footer; cleaner chip radius + tabular counts |
| Filter + sort + unread toggle | 3 separate bars above feed | URL sync, active count, zero-match state | **UNIFY** | Single unified filter rail with removable chips |
| Legacy "Quick Tips" banner | Top of feed | Dismissible | **DELETE** | Removed (user approved) |

### What to Unpack (Checklist for Complex UI)
1. **Keyboard & power-user paths**: Shortcuts (`⌘K`, `J`/`K`, `R`, `Esc`, `Shift+Enter`), roving tabindex, focus restoration after delete/archive.
2. **Inline micro-interactions**: Hover action bars (and their touch-device equivalents), optimistic sends, retry-on-failure, live streaming/typing indicators, unread dividers, scroll-pinning when new items arrive.
3. **Dense metadata & badges**: Timestamps (relative + absolute tooltip), status pills, presence dots, role/permission indicators, attachment previews, truncation rules.
4. **Multi-pane coordination**: Deep links, split-pane selection sync, drawer vs modal stacking, Back-button scroll restoration.

## 3. Non-Regression Rules (Enforced in the Design Harness)

- **Silent feature regression is a P0 blocker.** No worker may drop an existing action, shortcut, filter, or state unless it is explicitly marked `DELETE` in the approved Capability Parity Ledger.
- **Every ticket owning a complex control must include a `Parity Check` exit criterion**: drive every `PROTECT` / `TUNE` / `UNIFY` row in the browser (including keyboard shortcuts and edge states) and record PASS in the ticket's close reason.
- **Unify the grammar, don't dumb down the tool**: When visually simplifying a dense screen (Soleio / rsms bar), hide *noise* (redundant borders, duplicate labels, competing accents), **never** hide primary capabilities behind mystery icons or bury frequent power actions 3 menus deep.
