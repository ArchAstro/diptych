---
name: diptych-collaboration
description: Apply Diptych multi-user collaboration, permissions & sync standards (14 Bad vs Good scenarios). Use when building share dialogs, role/permission presets, invite flows, @mentions without access, workspace switchers, presence indicators, live list updates, concurrent edit conflict resolution, optimistic UI sync, offline mobile queues, activity/audit logs, assignment pickers, notification preferences, or view-as-user previews. Not for single-user CRUD forms (use diptych-forms) or generic toast notifications (use diptych-feedback).
---

You are applying Diptych's **Multi-User Collaboration, Permissions & Sync** standards.

## Core Rules (non-negotiable)

1. Use human-readable role presets (Viewer / Commenter / Editor / Admin) before exposing raw permission matrices.
2. When @mentioning someone without access, offer an inline 1-click grant-access prompt instead of silent failure.
3. Make optimistic updates instant when success is likely, with clear rollback + retry on failure.
4. Never jump a user's reading/editing position when live updates arrive — show a '3 new updates' pill instead.
5. In concurrent edits, preserve both users' work and surface clear diff/merge options; never silently overwrite.
6. On offline mobile, queue edits visibly, show sync status honestly, and let users keep reading/working.

## Don't → Do Quick Reference (14 scenarios)

| Scenario ID | Platform | ✕ Don't | ✓ Do |
|---|---|---|---|
| `collab-share-dialog` | desktop | One link toggle that silently widens access | Google-Docs-style dialog: people list + separate General access |
| `collab-roles-presets` | desktop | Raw 30-checkbox permission matrix | Role presets with plain-language summaries and an effective-access preview |
| `collab-invite-flow` | all | One email at a time, silent Admin default, no pending list | Paste-many chips, one role, external warning, pending list |
| `collab-presence` | desktop | No presence, or forced follow | Avatar stack, colored cursors, opt-in follow |
| `collab-concurrent-edit` | desktop | Silent last-write-wins | Live field updates + presence + notice with undo |
| `collab-mention-no-access` | all | Mention sends a dead-end notification | Access-aware autocomplete with inline share prompt |
| `collab-activity-audit` | desktop | Raw event firehose | Grouped human feed + separate filterable audit log |
| `collab-notification-settings` | all | Event × channel checkbox matrix, coupled settings | Two clear decisions: what + how, with sensible defaults |
| `collab-workspace-switcher` | all | Hidden switcher, identical logos | Always-visible switcher with distinct identity |
| `collab-view-as` | desktop | Invisible impersonation with full write access | Unmistakable banner, read-only by default, audited |
| `collab-assignment` | all | Free-text owner, multi-assignee by default | Single assignee picker + watchers + reassign-on-leave |
| `collab-optimistic-sync` | all | Spinner per action, or a 'Saved' label that lies | Optimistic local apply + honest status pill + visible rollback |
| `collab-offline-mobile` | mobile-web | Full-screen error that blocks work | Slim offline pill, keep working, sync summary on reconnect |
| `collab-live-list-updates` | all | Rows insert and re-sort under the pointer | Buffered updates behind a 'new items' pill |

## Progressive Disclosure (load on demand)

- **Full worked scenarios + 3 proven approaches + live demo pointers**: read `references/scenarios.md`
- **Underlying HCI principles for collaboration**: read `references/principles.md`
- **Deep research notes & citations**: read `references/guide.md`

## Storybook

**If the repo has a Storybook** (a `.storybook/` directory): use it. Find the stories for the components you touch, check your change in each state there, and add or update stories for the states you add or change in the same commit. A layout or container component's stories render the real children the app puts in it, with fixture data, not stand-ins. For coverage work or components that cannot render in isolation, load `diptych-storybook`.

## Look Closely (component level)

A page screenshot is too small to show a control sitting 3px low or a label that wrapped. After building or changing a component, run `node <diptych-review>/scripts/component-lens.mjs --url <route or story iframe URL> --selector "<component>" --states default,hover,focus` at 390 and 1440 (`<diptych-review>` is the sibling skill's directory). Open each 2x crop, compare the component with its row peers and with the same component elsewhere, and fix what you see before reporting done. A component moved into a narrower container (a side panel, an inspector) is a new state: look at it again at that width, and check every scroll container for sideways overflow, not only the page.

**Reminder:** You will drift toward raw 40-checkbox permission tables, silent last-write-wins overwrites, and jarring live-list jumps. Don't.
