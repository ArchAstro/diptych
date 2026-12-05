# Multi-User Collaboration, Permissions & Sync — Worked Scenarios (14)

Each scenario includes the problem, exact Don't vs Do patterns, 3 proven idioms with trade-offs, underlying principles, primary sources, and the live React/CSS demo path.

## Sharing a document with people and a link (`collab-share-dialog`)
**Platform:** desktop | **Principles:** `visibility-of-system-status`, `error-prevention`, `mental-model`, `user-control-freedom` | **Live demo:** `site/src/demos/collaboration/collab-share-dialog.tsx`

**Problem:** How do you let someone share 'Q3 Roadmap' with two teammates and get a link without accidentally making it public?

### ✕ Don't — One link toggle that silently widens access
A small 'Share' popover has a single switch 'Link sharing: ON/OFF' and a 'Copy link' button. Clicking 'Copy link' flips the switch to ON (public, can edit) with no message. There's no list of who has access and no way to add people by email.
- ✕ Copying a link changes access without saying so. Google's 2020 redesign added a 'Copy link' button that doesn't change permissions to fix exactly this.
- ✕ No people list, so the owner can't see or revoke who has access.
- ✕ Edit is the default link role, so one forwarded link lets anyone change the doc.

### ✓ Do — Google-Docs-style dialog: people list + separate General access
Modal titled "Share 'Q3 Roadmap'". Top: an 'Add people and groups' field that turns typed emails into chips, a role dropdown (Viewer/Commenter/Editor), a 'Notify people' checkbox and a message box. Middle: 'People with access' rows (avatar, name, email, role dropdown; Owner fixed). Bottom: a 'General access' row with a lock icon, 'Restricted ▾' (options: Restricted / Anyone at Acme / Anyone with the link) and helper text such as 'Only people with access can open with the link'. Footer: 'Copy link' (left, never changes access) and 'Done'. Switching to 'Anyone with the link' turns the icon into a globe and the helper text to 'Anyone on the internet with the link can view'.
- ✓ Inviting people and setting link access are visually separate decisions (Google 2020/2022).
- ✓ Consequence copy under the selector states exactly who can open it.
- ✓ 'Copy link' is safe: getting the URL never widens access.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **People + General access dialog** | Documents and files shared ad hoc (Docs, Drive, Figma) | Familiar and explicit. Slightly heavier than a one-click link. |
| **Inherit from space/project, override per item** | Structured workspaces (Notion teamspaces, Linear teams) | Fewer decisions per item. You must show 'Access via Engineering teamspace' or users can't explain who has access (Notion: broadest access wins). |
| **Expiring/public publish link** | Sharing with outsiders who have no account | Low friction for guests. Needs an expiry, view-only default, and an org-level kill switch. |

**Sources:** [Google Workspace Updates – New file sharing dialog (2020)](https://workspaceupdates.googleblog.com/2020/04/new-file-sharing-dialog-google-drive.html) · [9to5Google – New Docs/Drive sharing (2022)](https://9to5google.com/2022/06/10/new-google-docs-drive-sharing/) · [Google Drive Help – Share files](https://support.google.com/drive/answer/2494822) · [Notion Help – Sharing & permissions](https://www.notion.com/help/sharing-and-permissions)

---

## Choosing a role for a workspace member (`collab-roles-presets`)
**Platform:** desktop | **Principles:** `recognition-over-recall`, `error-prevention`, `visibility-of-system-status`, `mental-model` | **Live demo:** `site/src/demos/collaboration/collab-roles-presets.tsx`

**Problem:** An admin needs to give Priya the right access. Should they get a permission matrix or named roles?

### ✕ Don't — Raw 30-checkbox permission matrix
Clicking 'Edit Priya' opens a grid of 30 checkboxes in rows such as 'issues.write', 'projects.admin', 'billing.read' and 'members.invite', with no grouping, no role names and no summary. Saving shows a toast 'Permissions updated'. Nothing explains what Priya can now actually do.
- ✕ Admins can't predict combined effects, so over-granting is likely.
- ✕ Recall over recognition: admins must know what each internal key means.
- ✕ There's no effective-permission summary to check the result.

### ✓ Do — Role presets with plain-language summaries and an effective-access preview
A role radio list: Owner, Admin ('Manage members, billing and settings'), Member ('Create and edit projects; can't manage billing'), Guest ('Only sees projects shared with them'). Each role shows a one-line summary and an expandable 'See all permissions' list with check/cross icons. A side panel 'What Priya can do' updates live, showing for example 'Can invite members: No (Admin only)'. An 'Advanced: create custom role from Member…' link sits at the bottom.
- ✓ Recognition: named roles plus descriptions match how admins think.
- ✓ The live preview makes the result visible before saving.
- ✓ Custom roles remain possible without being the default path.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Fixed presets (Owner/Admin/Member/Guest)** | SMB and most SaaS | Simple. Inflexible for enterprises with segregation-of-duty needs. |
| **Presets + custom roles cloned from a preset** | Mid-market and enterprise admins | Flexible. Needs a role-management page and audit trail. |
| **Resource-level roles (Viewer/Commenter/Editor per item)** | Document/file-centric products | Fine-grained. Inheritance must be explained ('via folder'). |

**Sources:** [Notion Help – Sharing & permissions (permission levels)](https://www.notion.com/help/sharing-and-permissions) · [Figma – Multiplayer editing (viewer/editor per file or project)](https://www.figma.com/blog/multiplayer-editing-in-figma/)

---

## Inviting several teammates at once (`collab-invite-flow`)
**Platform:** all | **Principles:** `error-prevention`, `visibility-of-system-status`, `user-control-freedom`, `feedback` | **Live demo:** `site/src/demos/collaboration/collab-invite-flow.tsx`

**Problem:** An admin wants to invite five people, two of whom are outside the company domain.

### ✕ Don't — One email at a time, silent Admin default, no pending list
An 'Invite' modal has a single email field and an 'Invite' button. Each invite closes the modal, so the admin reopens it five times. Role is hidden and defaults to Admin. Nothing indicates external emails, and sent invites don't appear anywhere, so the admin can't tell whether Ana got one.
- ✕ High interaction cost for a common bulk task.
- ✕ A dangerous default role grants admin to strangers.
- ✕ No visibility of pending invites leads to duplicate invites and confusion.

### ✓ Do — Paste-many chips, one role, external warning, pending list
Field 'Emails' accepts pasted lists separated by commas or new lines and turns them into chips. Malformed ones turn red with 'Check this email'. A role dropdown defaults to Member. Two chips from gmail.com get an amber dot and an inline note: '2 people are outside acme.com and will join as Guests'. Clicking 'Send 5 invites' closes the form and shows toast 'Invites sent to 5 people'. The 'Pending invites' tab lists each one with 'Sent 2 min ago · expires in 7 days · Resend · Revoke'.
- ✓ Bulk entry fits the real task.
- ✓ Safe default role plus an explicit external-domain warning prevent errors.
- ✓ The pending list shows status and allows recovery (resend/revoke).

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Bulk email invite with role** | Known teammates | Precise. Requires typing addresses. |
| **Invite link with role + expiry** | Onboarding a whole team via chat | Fast. Leak risk; needs reset and expiry. |
| **Domain auto-join / SSO provisioning** | Company-wide rollouts | Zero friction. Needs admin approval rules and SCIM deprovisioning. |

**Sources:** [Notion Help – Guests vs members](https://www.notion.com/help/sharing-and-permissions) · [Google Drive Help – Share files](https://support.google.com/drive/answer/2494822)

---

## Showing who else is in the document (`collab-presence`)
**Platform:** desktop | **Principles:** `visibility-of-system-status`, `user-control-freedom`, `mental-model` | **Live demo:** `site/src/demos/collaboration/collab-presence.tsx`

**Problem:** Three people have the same design spec open. How does each know who is here and where they are working?

### ✕ Don't — No presence, or forced follow
Variant A: nothing indicates others, and text just changes under you. Variant B: when the manager opens the doc, everyone's viewport auto-follows the manager's scroll and there is no way to leave or hide.
- ✕ Without presence, edits from others look like bugs.
- ✕ Forced follow removes control. Figma found mandatory following 'felt wrong'.
- ✕ Being watched with no opt-out creates a 'fishbowl effect' (Ink & Switch Upwelling).

### ✓ Do — Avatar stack, colored cursors, opt-in follow
Top-right avatar stack 'Dana, Omar, +1', each avatar ringed in that person's color. Hovering an avatar shows 'Omar Ali · editing Section 3 · Follow'. In the canvas, each collaborator's cursor appears with a name flag in their color, and their selection is outlined in that color. Clicking 'Follow' pins your view to theirs with a colored frame around the viewport and a 'Following Omar · Stop' chip. Any scroll stops following. A menu option 'Hide my cursor' exists.
- ✓ Ambient awareness of who is where prevents collisions socially.
- ✓ Following is opt-in and easy to exit (Figma).
- ✓ Privacy control reduces the feeling of being watched.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Avatars + live cursors/selection** | Canvases, docs, whiteboards | Rich awareness. Noisy with 10+ people; collapse to '+N'. |
| **Field-level presence ('Sam is editing Priority')** | Records and forms (CRM, issue trackers) | Lightweight. Needs per-field outlines. |
| **Page-level 'Viewing now' list only** | Dashboards, read-mostly pages, mobile | Minimal UI. No location detail. |

**Sources:** [Figma – Multiplayer editing in Figma](https://www.figma.com/blog/multiplayer-editing-in-figma/) · [Figma Help – Spotlight](https://help.figma.com/hc/en-us/articles/360040322673) · [Ink & Switch – Upwelling (fishbowl effect)](https://www.inkandswitch.com/upwelling/)

---

## Two people edit the same record (`collab-concurrent-edit`)
**Platform:** desktop | **Principles:** `visibility-of-system-status`, `forgiveness`, `error-prevention`, `user-control-freedom` | **Live demo:** `site/src/demos/collaboration/collab-concurrent-edit.tsx`

**Problem:** Ana and Ben both open issue ENG-142. Ana changes Priority to High and saves. Ben, who opened it earlier, changes Priority to Low and saves.

### ✕ Don't — Silent last-write-wins
Ben clicks 'Save' and sees 'Saved'. Ana's 'High' is overwritten with no message to either person. Ana later finds Low and assumes the app lost her change.
- ✕ Lost work with no visibility destroys trust.
- ✕ Neither user can recover or discuss the conflict.
- ✕ Local-first essay: older tools offer 'nothing to support the user in resolving the situation'.

### ✓ Do — Live field updates + presence + notice with undo
The form is live. When Ana is focused on Priority, Ben sees a blue outline and the label 'Ana is editing'. When Ana's 'High' lands, Ben's field updates in place with a brief highlight and an inline note 'Changed to High by Ana · just now'. If Ben still changes it to Low, Ana gets an inline note 'Ben changed Priority High → Low · Undo'. The activity log records both.
- ✓ Conflicts are limited to same-field changes (Figma/local-first granularity) and are visible when they happen.
- ✓ Undo plus the named actor let people resolve it socially.
- ✓ There's no blocking lock to go stale.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Field-level live sync, last-writer-wins with notice** | Structured records, settings | Simple and honest. Text fields can't merge simultaneous typing (Figma accepts this). |
| **CRDT/OT merge** | Rich text, canvases, lists | Everyone can type at once. Interleaving, reorder and tree-move anomalies (Kleppmann). |
| **Pessimistic lock or version check on save** | Legal/financial records, low concurrency | Safe. Stale locks; the version-check dialog needs a diff ('Theirs: High / Yours: Low'). |

**Sources:** [Figma – How Figma's multiplayer technology works](https://www.figma.com/blog/how-figmas-multiplayer-technology-works/) · [Ink & Switch – Local-first software](https://www.inkandswitch.com/essay/local-first/) · [Martin Kleppmann – CRDTs: The Hard Parts](https://martin.kleppmann.com/2020/07/06/crdt-hard-parts-hydra.html)

---

## @mentioning someone in a comment (`collab-mention-no-access`)
**Platform:** all | **Principles:** `error-prevention`, `feedback`, `visibility-of-system-status` | **Live demo:** `site/src/demos/collaboration/collab-mention-no-access.tsx`

**Problem:** Dana writes '@Priya can you review this?' in a doc Priya can't open.

### ✕ Don't — Mention sends a dead-end notification
The autocomplete lists every workspace member identically. Dana picks Priya and posts. Priya gets an email 'Dana mentioned you', clicks it, and lands on 'Access denied'. Dana never learns why there was no reply.
- ✕ The mention promises something the system can't deliver.
- ✕ Errors surface late and to the wrong person.
- ✕ Wasted round trip of 'request access' → approve → reread.

### ✓ Do — Access-aware autocomplete with inline share prompt
In the autocomplete, Priya's row shows a small lock icon with the text 'No access'. After Dana posts, an inline bar appears under the comment: 'Priya doesn't have access to this doc. [Share as Commenter] [Mention without sharing]'. Choosing 'Share as Commenter' shares the doc and posts. The comment renders '@Priya' as a chip, and Priya's notification opens straight to the comment thread.
- ✓ The problem is caught at the point of action and fixed in one click.
- ✓ The author keeps control: they choose whether to share.
- ✓ Notification deep-links to the anchored comment.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Anchored comment threads with @mentions** | Docs, designs, specs | Context-rich. Orphaned anchors need a 'Detached comments' section. |
| **Record-level discussion feed** | Issues, tickets, CRM records | Simple. Less precise about what is being discussed. |
| **Assign comment as task ('Assign to Priya')** | Review workflows | Creates accountability. More notifications; needs resolve state. |

**Sources:** [Notion Help – Request access](https://www.notion.com/help/sharing-and-permissions) · [Ink & Switch – Upwelling (comment overload)](https://www.inkandswitch.com/upwelling/)

---

## Seeing what changed on a project (`collab-activity-audit`)
**Platform:** desktop | **Principles:** `visibility-of-system-status`, `recognition-over-recall`, `mental-model` | **Live demo:** `site/src/demos/collaboration/collab-activity-audit.tsx`

**Problem:** A lead returns from vacation and needs to know what happened on 'Website Relaunch'. Separately, an admin needs proof of who changed billing.

### ✕ Don't — Raw event firehose
An 'Activity' tab lists 400 rows like 'Sam updated description', one per autosave, in UTC ISO timestamps, with no filters, no grouping and no diff. The same list is the only 'audit log' and can't be exported.
- ✕ Signal is buried in noise. The lead can't skim.
- ✕ No diff, so 'updated' says nothing.
- ✕ Collaborator needs and compliance needs are mixed into one view.

### ✓ Do — Grouped human feed + separate filterable audit log
The project 'Activity' feed groups bursts: 'Sam edited 12 fields on 3 issues · 2h ago ▸' expands to before/after chips such as 'Status: In progress → Done'. Filters: People, Type (comments, status, assignments), 'Since my last visit'. Under Admin › Audit log is a separate table: Time (local, with UTC on hover), Actor, Action, Target, IP, and before/after JSON. It has date range filtering and 'Export CSV'.
- ✓ History visualization explains 'how a document came to look the way it does' (local-first essay).
- ✓ Grouping and filters make catching up fast.
- ✓ The immutable audit log serves security without cluttering collaboration.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Per-object history with diffs** | Docs and records (version history) | Precise. Only answers one object at a time. |
| **Aggregated project/workspace feed** | Catching up | Skimmable. Grouping can hide detail; needs expansion. |
| **Admin audit log (immutable, exportable)** | Security/compliance | Complete. Too dense for everyday users. |

**Sources:** [Ink & Switch – Local-first software (history visualization)](https://www.inkandswitch.com/essay/local-first/) · [Ink & Switch – Upwelling (Show Changes)](https://www.inkandswitch.com/upwelling/)

---

## Notification settings (`collab-notification-settings`)
**Platform:** all | **Principles:** `user-control-freedom`, `mental-model`, `consistency-standards`, `recognition-over-recall` | **Live demo:** `site/src/demos/collaboration/collab-notification-settings.tsx`

**Problem:** A user is overwhelmed by alerts from a busy workspace but must not miss mentions and assignments.

### ✕ Don't — Event × channel checkbox matrix, coupled settings
Settings has a 25-row by 3-column grid (In-app / Email / Push) of checkboxes for events like 'Issue label changed'. Everything is checked by default. Turning off Push for a row also hides it from the in-app inbox. Desktop and mobile settings live in different places and don't sync.
- ✕ Coupling what to notify about with how to interrupt was a top problem Slack fixed. Notifications were among its 'top three drivers' of support tickets.
- ✕ All-on defaults cause fatigue and lead users to disable everything.
- ✕ Settings that differ across devices break the mental model.

### ✓ Do — Two clear decisions: what + how, with sensible defaults
Section 'Notify me about' has radio buttons: All activity / Mentions, assignments & replies (default) / Nothing. Section 'Deliver via' has toggles: In-app inbox (always on), Mobile push, Desktop push, and Email with '(•) Daily digest at 8 AM ( ) Instantly'. A 'Quiet hours 7 PM–8 AM' toggle follows. 'Per-project overrides' lists 'Website Relaunch: All activity · Remove'. Changes auto-save with a small 'Saved' tick.
- ✓ Slack's Activity/Push split raised settings engagement 5x and most users kept the Mentions & DMs default.
- ✓ Digest batching follows NN/g ('combine' bursts of more than 5).
- ✓ Auto-save gives immediate feedback without a Save button.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Global what/how presets + per-project overrides** | Most collaboration apps | Simple. Power users may want per-event control. |
| **Per-object subscribe/unsubscribe (watch)** | Issue trackers, threads | Precise. Users must remember what they watch; show a 'Watching' list. |
| **Smart routing (push only if inactive on desktop) + digests** | Chat and high-volume apps | Reduces duplicates. Less predictable; explain the rule in settings. |

**Sources:** [Slack Engineering – How Slack rebuilt notifications](https://slack.engineering/how-slack-rebuilt-notifications/) · [NN/g – Push notifications](https://www.nngroup.com/articles/push-notification/) · [Courier – How Slack builds smart notification systems (secondary)](https://www.courier.com/blog/how-slack-builds-smart-notification-systems-users-want)

---

## Switching between organizations (`collab-workspace-switcher`)
**Platform:** all | **Principles:** `visibility-of-system-status`, `recognition-over-recall`, `error-prevention` | **Live demo:** `site/src/demos/collaboration/collab-workspace-switcher.tsx`

**Problem:** A consultant belongs to 'Acme Prod', 'Acme Staging' and 'Globex'. How do they know where they are and switch safely?

### ✕ Don't — Hidden switcher, identical logos
The current org name appears only in Profile › Settings. All three orgs use the same grey default logo. The URL is app.example.com/projects with no tenant slug. A 'Delete project' dialog says only 'Delete this project?'.
- ✕ Users act in the wrong tenant, for example deleting in Prod instead of Staging.
- ✕ Shared links open in whichever org was last active.
- ✕ The destructive dialog lacks the workspace name.

### ✓ Do — Always-visible switcher with distinct identity
The top-left shows the org logo and name 'Acme Prod ▾'. Each org has a distinct color tile with initials (green 'AP', orange 'AS', purple 'G'). The menu lists orgs with the signed-in email under each, shortcuts ⌘1–3 and '+ Join or create'. URLs are /acme-prod/projects. Destructive dialogs repeat the org: 'Delete "Billing v2" from Acme Prod'. On mobile web, the org tile sits in the header and tapping opens a bottom sheet list.
- ✓ Context is always visible, which prevents wrong-tenant mistakes.
- ✓ Distinct colors give recognition over recall.
- ✓ Tenant in the URL keeps shared links pointing to the right org.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Top-left org switcher menu** | Users in a few orgs (Slack, Linear, Notion) | Familiar. Gets crowded with 20+ orgs; add search. |
| **Org rail (vertical icons)** | Frequent switching (Slack desktop, Discord) | One-click switching. Uses horizontal space; poor on mobile. |
| **Separate sessions per org (subdomain)** | Strong isolation needs, agencies | Safe. Re-login friction. |

**Sources:** [NN/g – User control and freedom](https://www.nngroup.com/articles/user-control-and-freedom/) · [Notion Help – Workspaces & members](https://www.notion.com/help/sharing-and-permissions)

---

## Support agent viewing a customer's account (`collab-view-as`)
**Platform:** desktop | **Principles:** `visibility-of-system-status`, `error-prevention`, `modelessness` | **Live demo:** `site/src/demos/collaboration/collab-view-as.tsx`

**Problem:** Support needs to see what customer Priya sees to debug her issue without accidentally changing her data.

### ✕ Don't — Invisible impersonation with full write access
Clicking 'Log in as Priya' in the admin console reloads the normal app UI, identical to Priya's, with all buttons active. The only clue is a small grey 'imp' tag in the footer. The agent drags a card thinking it's a test account, and the move shows as done by Priya in the activity log.
- ✕ Mode error: the agent forgets they are someone else.
- ✕ Writes are attributed to the customer, which breaks audit integrity.
- ✕ There's no clear way to exit.

### ✓ Do — Unmistakable banner, read-only by default, audited
A full-width magenta banner pinned above the app reads 'Viewing as Priya Shah (Member, Globex) · Read-only · [Enable actions…] [Exit]'. All write controls are greyed, and clicking one shows a popover 'Read-only while viewing as Priya'. 'Enable actions…' asks for a reason and expires in 15 minutes. Activity shows 'Omar (Support) as Priya moved card…'. 'Exit' returns to the admin console.
- ✓ A persistent, unique color prevents mode errors.
- ✓ Read-only default prevents accidental changes.
- ✓ Honest attribution in the activity log keeps the audit trail correct.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Preview as role (no real user)** | Admins checking what Guests see | Safe. Doesn't reproduce user-specific data bugs. |
| **Read-only view-as user** | Support debugging | Accurate and safe. Can't reproduce write bugs. |
| **Time-boxed act-as with reason + customer consent** | Fixing data on the customer's behalf | Powerful. Needs consent, logging and expiry. |

**Sources:** [NN/g – Indicators, validations, notifications (global indicators)](https://www.nngroup.com/articles/indicators-validations-notifications/) · [GitHub Primer – Degraded experiences (global banner)](https://primer.style/product/ui-patterns/degraded-experiences/)

---

## Assigning ownership of a task (`collab-assignment`)
**Platform:** all | **Principles:** `recognition-over-recall`, `error-prevention`, `feedback` | **Live demo:** `site/src/demos/collaboration/collab-assignment.tsx`

**Problem:** Who is responsible for ENG-142, and what happens when that person leaves the team?

### ✕ Don't — Free-text owner, multi-assignee by default
The 'Owner' field is free text where people type 'dana?' or 'frontend team'. A separate 'Assignees' multi-select has five avatars on most issues. When Dana is deactivated, her issues still show her greyed avatar and nobody is told.
- ✕ Diffused responsibility: five owners means no owner.
- ✕ Free text can't notify or filter.
- ✕ Orphaned work goes unnoticed after offboarding.

### ✓ Do — Single assignee picker + watchers + reassign-on-leave
An 'Assignee' button opens a picker with 'Assign to me (I)' first, then recent collaborators with avatars, then search. A separate 'Subscribers' row holds watchers. Assigning shows a toast 'Assigned to Omar · Undo', and Omar gets a single inbox item. Deactivating Dana opens 'Dana owns 14 open issues and 3 docs → Reassign to [Omar ▾] [Review individually]'.
- ✓ One accountable owner is clear.
- ✓ Recent-first picker uses recognition over recall.
- ✓ The offboarding prompt prevents orphaned work.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Single assignee + subscribers** | Issue trackers, tasks | Clear accountability. Pair work needs a workaround. |
| **Owner + collaborators roles** | Docs, projects | Captures teamwork. Owner can feel ceremonial. |
| **Team/queue assignment, then claim** | Support queues, on-call | Balances load. Needs claim visibility to avoid double work. |

**Sources:** [NN/g – Push notifications (relevance: notify only those involved)](https://www.nngroup.com/articles/push-notification/) · [NN/g – User control and freedom (undo)](https://www.nngroup.com/articles/user-control-and-freedom/)

---

## Saving and sync status in a shared doc (`collab-optimistic-sync`)
**Platform:** all | **Principles:** `visibility-of-system-status`, `doherty-threshold`, `feedback`, `forgiveness` | **Live demo:** `site/src/demos/collaboration/collab-optimistic-sync.tsx`

**Problem:** Users edit a shared board all day. How do they know changes reached the server and teammates, including when the network is flaky?

### ✕ Don't — Spinner per action, or a 'Saved' label that lies
Variant A: every card move shows a full-board spinner for 800 ms. Variant B: the header always reads 'All changes saved' even while requests fail. Ten minutes later, a reload reverts three moves with no explanation.
- ✕ Spinner-per-action breaks the 0.1 s 'instantaneous' feel (Nielsen) and the 400 ms Doherty threshold.
- ✕ A status label that lies destroys trust in autosave.
- ✕ Silent rollbacks look like data loss.

### ✓ Do — Optimistic local apply + honest status pill + visible rollback
The card moves instantly. A header pill cycles through 'Saving…' (grey dot), then 'Saved' (green tick, fades after 2 s). On failure it reads 'Retrying… (2 unsaved)', then after 3 attempts 'Couldn't save 2 changes · Retry · Details'. If the server rejects a move, the card animates back with an inline note 'Moved back: you no longer have access to Project X'.
- ✓ Instant local response, as with Linear and Figma's local-first approach.
- ✓ Status reflects reality, including pending counts.
- ✓ Rollbacks are explained, not silent (Figma keeps unacknowledged local edits on top).

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Optimistic + status pill** | Frequent small edits | Fast. Must handle and explain rejections. |
| **Pessimistic with inline per-item progress** | Payments, irreversible operations | Truthful. Slower; needs per-item spinners after about 1 s. |
| **Local-first CRDT (works offline)** | Docs, notes, field apps | Best feel and resilience. Merge anomalies, storage and complexity. |

**Sources:** [NN/g – Response times: 3 important limits](https://www.nngroup.com/articles/response-times-3-important-limits/) · [Laws of UX – Doherty threshold](https://lawsofux.com/doherty-threshold/) · [Figma – How Figma's multiplayer technology works](https://www.figma.com/blog/how-figmas-multiplayer-technology-works/) · [Linear – Scaling the Linear sync engine](https://linear.app/now/scaling-the-linear-sync-engine)

---

## Going offline on a phone mid-edit (`collab-offline-mobile`)
**Platform:** mobile-web | **Principles:** `visibility-of-system-status`, `forgiveness`, `user-control-freedom` | **Live demo:** `site/src/demos/collaboration/collab-offline-mobile.tsx`

**Problem:** A field tech updates a shared checklist on mobile web and enters a basement with no signal.

### ✕ Don't — Full-screen error that blocks work
A full-screen 'No internet connection' overlay with a 'Retry' button appears the moment the signal drops, hiding the checklist. Checks made just before the drop are lost. When the signal returns, the page reloads to the top.
- ✕ The network should be optional (local-first ideal #3).
- ✕ It blocks the task and loses data.
- ✕ Reloading to the top loses the user's place.

### ✓ Do — Slim offline pill, keep working, sync summary on reconnect
After 2 seconds without connection, a slim amber pill appears under the header: 'Offline · changes saved on this phone (3)'. Checkboxes still toggle, and pending items show a small clock icon. 'Share' and 'Invite' are dimmed, and tapping them shows 'Needs connection'. When back online, the pill turns green: 'Back online · 3 changes synced', then disappears. If a teammate also changed an item, it reads 'Item 4: Ben marked it N/A while you were offline · Keep mine / Keep Ben's'.
- ✓ Work continues offline, and status shows a pending count.
- ✓ Only network-dependent actions are limited, and each says why.
- ✓ Conflicts are surfaced with a choice instead of silently resolved.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Offline-capable local store + sync queue** | Field work, mobile-heavy apps | Resilient. Conflict UI needed. |
| **Read-only offline cache** | Reference content, dashboards | Simple. Can't edit offline; say so clearly. |
| **Online-only with draft preservation** | Admin/billing flows | Simplest. Must keep form input and retry, never discard. |

**Sources:** [Ink & Switch – Local-first software (seven ideals)](https://www.inkandswitch.com/essay/local-first/) · [GitHub Primer – Degraded experiences](https://primer.style/product/ui-patterns/degraded-experiences/)

---

## Real-time list updates without yanking content (`collab-live-list-updates`)
**Platform:** all | **Principles:** `user-control-freedom`, `visibility-of-system-status`, `error-prevention` | **Live demo:** `site/src/demos/collaboration/collab-live-list-updates.tsx`

**Problem:** A support queue receives new tickets every few seconds while an agent is about to click one.

### ✕ Don't — Rows insert and re-sort under the pointer
New tickets insert at the top instantly, pushing every row down 56 px. The agent aims at 'Refund for order #881', the list shifts, and they open '#902 Password reset' instead. Tickets deleted by others vanish without a trace.
- ✕ Moving targets cause mis-clicks.
- ✕ Users lose their reading position.
- ✕ Silent removals look like bugs or data loss (Primer).

### ✓ Do — Buffered updates behind a 'new items' pill
New tickets are held back, and a pill floats at the top of the list: '↑ 3 new tickets'. Clicking it inserts them with a 1 s highlight and scrolls to the top. If the user is already scrolled to the top and not hovering, new tickets insert directly. Status changes to visible rows update in place with a soft flash. A ticket closed by Ben greys out with 'Closed by Ben' for 5 s before collapsing. Re-sorting waits until the pointer leaves the list.
- ✓ The user stays in control of when the layout changes.
- ✓ Visibility is maintained: they know new items exist.
- ✓ Explained removals preserve the mental model.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **'N new items' pill (buffer)** | Feeds, queues, chats | Stable. Users may miss updates if the pill is subtle. |
| **In-place update with highlight, no re-sort** | Dashboards, tables with fixed order | Stable layout. Order may go stale; offer 'Re-sort'. |
| **Auto-insert only when at top and idle** | Chat, live logs | Feels live. Needs a 'Jump to latest' button when scrolled up. |

**Sources:** [GitHub Primer – Degraded experiences (don't show content as missing)](https://primer.style/product/ui-patterns/degraded-experiences/) · [NN/g – User control and freedom](https://www.nngroup.com/articles/user-control-and-freedom/)

---
