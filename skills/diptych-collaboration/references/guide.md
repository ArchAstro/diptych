# 05 — Multi-user & Collaboration

Research notes for the "collaboration" category: complex multi-user web apps on desktop and mobile browsers.
Every claim has an inline link. Full source list at the end. Items marked **[secondary]** come from vendor blogs or forums, not primary research. Items marked **[synthesis]** are our own conclusions drawn from several sources.

---

## 0. Map of the topic

```
Collaboration UX
├── Who can do what ........ roles/permissions, invites, sharing, ownership/assignment
├── Who is here now ........ presence avatars, cursors, "X is editing", follow/spotlight
├── What happens when we
│   collide ................ locking vs merging vs last-write-wins (with notice)
├── What changed ........... comments/mentions, activity feed, audit log, notifications
├── Where am I ............. workspace/org switching, "viewing as"/impersonation
└── Is it saved ............ optimistic UI, sync status, offline, live list updates
```

Core thesis **[synthesis]**: multi-user UI makes visible an invisible social system: who has access, who is present, who changed what, and whether my change reached everyone. Most failures are a **visibility-of-system-status** failure about *other people*.

---

## 1. Real-time engines and what they mean for UX

### 1.1 Figma: last-writer-wins per property
- Source: Evan Wallace, [How Figma's multiplayer technology works](https://www.figma.com/blog/how-figmas-multiplayer-technology-works/).
- The server keeps "the latest value that any client has sent for a given property". Two people editing *different* properties (or different objects) never conflict. Only same-property-same-object collides, and the last value received by the server wins.
- "the eventually consistent value for a given property is always a value sent by one of the clients". Users never see a merged value that nobody typed.
- Honest trade-off: "This is why simultaneous editing of the same text value doesn't work in Figma." Acceptable because it is a design tool, not a text editor.
- Anti-flicker rule: clients keep their own *unacknowledged* changes on top of incoming server state. Without this, your just-typed value briefly reverts to the server's stale one. **UX lesson:** optimistic local state must win visually until the server confirms or rejects.
- Offline: "Figma lets you go offline for an arbitrary amount of time and continue editing." On reconnect the client downloads a fresh copy, reapplies offline edits, resumes syncing.
- Rejected OT as too complex; uses CRDT-inspired, server-authoritative design. "Figma isn't using true CRDTs though."
- Undo in multiplayer: undo a lot, copy, redo back to present → the document must be unchanged. Undo only reverts *your* changes, never a teammate's.
- Reparenting race: concurrent moves can create cycles; the server rejects one, so a client can see an object briefly vanish. **UX lesson:** any server correction of an optimistic change needs a visible explanation, not a silent jump.

### 1.2 Figma: multiplayer as a complexity *reducer*
- [Multiplayer editing in Figma](https://www.figma.com/blog/multiplayer-editing-in-figma/) (2016): multiplayer "reduced the overall complexity of Figma's UX" by deleting the workarounds (file versions, "final_v3_REAL").
- Presence = every participant's cursor + selection visible; avatars top-right.
- Click an avatar → follow that person ("they are presenting to you"). Following is **opt-in**: a forced version "felt wrong". Viewers can leave and rejoin.
- New files private by default; viewer/editor per file or per project.

### 1.3 Presence has a social cost
- [Figma Spotlight help](https://help.figma.com/hc/en-us/articles/360040322673): Spotlight shares *canvas view only*, not toolbar/sidebar. A viewer can *request* a spotlight; the presenter accepts or declines → consent built in.
- Figma forum threads on observation mode **[secondary]** ([disable observe mode](https://forum.figma.com/t/disable-observe-mode/647?page=4)): users describe being observed as a privacy concern; "hide my cursor" does not hide you from being followed; preference does not persist.
- Ink & Switch [Upwelling](https://www.inkandswitch.com/upwelling/) names the **"fishbowl effect"**: writers feel watched when editors see drafts live. Workarounds: copying docs into private files, going offline on purpose. Quote: "Writers don't want first drafts visible to the editor."
- Upwelling's answer: **private drafts (layers)** merged on purpose; merged layers lock; drafts "float" so others' merges show up in your draft early, surfacing conflicts before final merge. "Show Changes" toggle; deletions shown as small markers, not strikethrough, because heavy track-changes is "nearly impossible" to read.
- **Takeaway [synthesis]:** presence must be *ambient and controllable*. Show who is here; don't force following; let people work privately.

### 1.4 Local-first (Ink & Switch / Kleppmann)
- [Local-first software essay](https://www.inkandswitch.com/essay/local-first/) (Kleppmann, Wiggins, van Hardenberg, McGranaghan; Onward! 2019). Seven ideals:
  1. No spinners: your work at your fingertips
  2. Your work is not trapped on one device
  3. The network is optional
  4. Seamless collaboration with your colleagues
  5. The Long Now
  6. Security and privacy by default
  7. You retain ultimate ownership and control
- "the user can read and write this data anytime, even while offline."
- "Conflicts arise only if users concurrently modify the same property of the same object." Same granularity as Figma.
- Criticizes Evernote-style conflict handling: "nothing to support the user in resolving the situation."
- "Visualizing document history is important": without it, "it can be difficult to understand how a document came to look the way it does." → argues for activity/history UI.
- Kleppmann, [CRDTs: The Hard Parts](https://martin.kleppmann.com/2020/07/06/crdt-hard-parts-hydra.html): interleaving anomalies (two people typing at the same spot produce character soup in some algorithms), moving list items (reorder in a shared list can duplicate items), tree moves (concurrent moves create cycles), metadata overhead. "Many published algorithms have anomalies that cause them to behave strangely in some situations." **UX lesson:** reorderable lists and tree moves (folders, outlines, kanban) are where merges look wrong. Show the result plainly and keep undo.
- Linear treats its sync engine as core product ([Scaling the Linear sync engine](https://linear.app/now/scaling-the-linear-sync-engine), talk). Its widely known effect: actions apply instantly locally and sync in the background → near-zero perceived latency. (The page is a talk announcement; details in the video.)

### 1.5 Strategy table: concurrent edits

| Strategy | How it feels | Use when | Fails when |
|---|---|---|---|
| **Pessimistic lock** ("Dana is editing — read-only") | Safe, blocks | Long-form records with legal weight (contracts, invoices, configs); low concurrency | Lock owner walks away → stale lock; blocks real-time work |
| **Merge (CRDT/OT)** | Magical, everyone types | Rich text, canvases, lists | Same-spot edits, reorders, semantic conflicts (two people "fix" the same sentence differently) |
| **Last-write-wins + notice** | Simple, honest | Field-level forms, settings, status fields | Silent LWW = lost work; must show "Sam changed this 10 s ago" |
| **Version check on save** ("This record changed since you opened it") | Familiar (Jira/Salesforce style) | Forms with Save button | Without a diff/merge option, users just overwrite |

**Anti-pattern:** silent overwrite. User A saves; B, who opened the form 5 min ago, saves and erases A's change without anyone knowing.
**Good:** field-level presence ("Sam is editing Priority") + field-level LWW + inline notice with undo, or a pre-save diff showing *their* value vs *yours*.

---

## 2. Sharing, roles, permissions

### 2.1 Google Docs / Drive sharing dialog (canonical pattern)
- 2020 redesign ([Workspace Updates](https://workspaceupdates.googleblog.com/2020/04/new-file-sharing-dialog-google-drive.html)): **visually separated "share with people and groups" from link sharing**, and added a **"Copy link" button that does not change link permissions**. Before this, getting a link often widened access by accident.
- 2022 ([9to5Google](https://9to5google.com/2022/06/10/new-google-docs-drive-sharing/)): one box; **General access** is its own section: "Restricted" vs "Anyone with the link" (+ domain option on Workspace).
- [Drive help](https://support.google.com/drive/answer/2494822): general access chooses who can open; role per person (Viewer / Commenter / Editor); admins can restrict what users may grant.
- Anatomy to copy:
  1. Title: "Share 'Q3 Roadmap'"
  2. Add people/groups field with autocomplete + role dropdown + "Notify people" checkbox + optional message
  3. "People with access" list: avatar, name, email, role dropdown (Owner fixed; Remove at bottom of each dropdown)
  4. "General access" row with globe/lock icon: Restricted / [Org] / Anyone with the link, plus role for the link
  5. Footer: "Copy link" (left) / "Done" (right)
- Clear consequence copy: "Anyone on the internet with the link can view" in plain words under the selector.

### 2.2 Notion's levels and broadest-wins rule
- [Notion help](https://www.notion.com/help/sharing-and-permissions): Full access / Can edit / Can edit content (DB) / Can create (DB) / Can comment / Can view.
- "Notion respects the broadest level of access given to a user." → when someone has access via multiple paths (page, teamspace, link), the UI must show **why** they have access ("via Engineering teamspace") or admins can't remove it.
- Guests (external, need an account, count against limits) vs members (org email domain, auto-converted).
- Link options: Only people invited / Everyone at workspace / Anyone on the web with link (+ expiry date; enterprise can disable public links).
- Request access: user with no access clicks a button; creators/editors accept or deny. View/comment users can "Request edit access" from the Share menu.

### 2.3 RBAC matrix vs presets
- **Presets** (Owner / Admin / Member / Guest; Viewer / Commenter / Editor): fast, legible, fits 90% of cases. Each preset needs one-line plain-language summary ("Can edit, can't share or delete").
- **Matrix** (roles × permissions checkbox grid): powerful, error-prone; admins can't predict combined effects. Use only for enterprise admins, behind presets, with "Create custom role from Member" cloning.
- **Effective-permissions preview** [synthesis]: "What can Priya do?" view lists the resulting capabilities with the source of each grant. Answers Notion's broadest-wins confusion.
- Anti-patterns:
  - A 40-row checkbox matrix as the *only* way to invite someone.
  - Role names without descriptions ("Contributor" vs "Collaborator").
  - Silent inheritance: removing someone from a page while they still have access via folder.
  - Disabled controls with no reason (see [Primer degraded experiences](https://primer.style/product/ui-patterns/degraded-experiences/): tooltips only work on focusable elements; disabled buttons can't explain themselves).

### 2.4 Invites
- Good flow [synthesis from Google/Notion/Figma patterns above]:
  1. Bulk paste emails (comma/space/newline) → chips; invalid emails turn red inline.
  2. One role selector applies to all chips; per-chip override.
  3. Detect external domains → inline warning "2 people are outside acme.com and will join as guests".
  4. Pending invites listed with "Resend" / "Revoke" and expiry ("expires in 6 days").
  5. Invite link alternative with role + expiry + reset.
- Anti-patterns: invite requires recipient to already have an account; no pending list (people re-invite repeatedly); role silently defaults to Admin; invite email from "noreply" with no inviter name.

### 2.5 Ownership & assignment
- Single accountable owner field (Linear/Jira "Assignee") + optional subscribers/watchers. Multi-assignee fields diffuse responsibility [synthesis].
- Assign-to-me shortcut ("I" / "Assign to me" button) and avatar picker with recent collaborators first.
- When owner leaves the org: block deactivation until items are reassigned, or bulk-reassign dialog listing counts ("Dana owns 14 open issues, 3 docs").
- Notify the new assignee once; don't notify the assigner.

---

## 3. Presence

- Avatar stack (top-right; max ~3–5 then "+4"), each with a colored ring matching that person's cursor/selection color. Hover/tap → name + "Viewing page 2" + "Follow".
- Live cursors with name labels on canvases; in documents, colored caret + name flag that fades after ~2 s of idle [synthesis, standard in Google Docs/Figma].
- Field-level presence in forms/records: colored outline + "Sam is editing" on the field. Lets people avoid collisions socially before tech has to resolve them.
- Idle state: grey avatar after inactivity; drop after disconnect. Stale "online" presence erodes trust.
- Mobile web: no cursors; show avatar stack collapsed to "3 here" pill; selection highlights only.
- Respect: offer "hide my cursor", don't force follow (Figma 2016), consent for spotlight (Figma help).

---

## 4. Comments, mentions, activity, audit

### 4.1 Comments & mentions
- Anchor comments to content (text range, object, cell). Orphaned comments (anchor deleted) should remain visible in a "Detached" section, not vanish.
- @mention autocomplete should show **whether the person can see the doc**. Mentioning someone without access → inline prompt "Priya doesn't have access. Share with Priya (Can comment)?" (Google Docs pattern).
- Resolve ≠ delete. Resolved threads collapse but remain searchable. Upwelling editor quote: "There can be hundreds of comments, and you can't search them."
- Mobile: comments open in bottom sheet / full-screen thread; anchors shown as margin badges.

### 4.2 Activity feed vs audit log
| | Activity feed | Audit log |
|---|---|---|
| Audience | collaborators | admins, security, compliance |
| Grouping | aggregated ("Sam edited 12 fields") | one row per event, immutable |
| Content | human sentences + diff preview | actor, action, target, IP, timestamp (UTC + local), before/after |
| Controls | filter by person/type | filter, date range, export CSV, retention |
- Local-first essay: history visualization is how people understand "how a document came to look the way it does".
- Anti-pattern: feed that logs every keystroke ("Sam edited description" ×40). Batch consecutive edits by same actor within a window.

---

## 5. Notifications

### 5.1 Channels
| Channel | Use | Avoid |
|---|---|---|
| In-app toast | result of *my* action; brief | events from others (they arrive while I'm mid-task) |
| In-app inbox / bell | events from others that need me: mentions, assignments, review requests | marketing |
| Push (mobile) | time-sensitive, personal | anything batchable |
| Email | digest, or when I'm away | duplicating push for same event |
| Badge | passive count | counts that never clear |

- NN/g [Indicators, validations, notifications](https://www.nngroup.com/articles/indicators-validations-notifications/): notifications are system events *not* triggered by the user's immediate action; action-required ones are intrusive; passive ones "should be less intrusive".

### 5.2 Slack's rebuild (primary)
- [How Slack rebuilt notifications](https://slack.engineering/how-slack-rebuilt-notifications/):
  - Notification issues were among the "top three drivers" of Customer Experience tickets.
  - Old problems: desktop vs mobile had different models; *what* to notify about was coupled with *how* to interrupt; settings didn't sync; controls buried.
  - New model splits **Activity** (All new messages / Mentions & DMs / Mute) from **Push** (desktop+mobile / desktop only / mobile only / off).
  - Defaults: Mentions & DMs; push on both. "The vast majority of users" kept it.
  - Settings auto-save. "Settings engagement increased 5x and sustained for weeks". Per-channel overrides dropped.
  - Migration lesson: "Trust must never break."
- Slack's earlier logic [secondary, [Courier](https://www.courier.com/blog/how-slack-builds-smart-notification-systems-users-want)]: push to phone only when the user is inactive on desktop. Avoids double-buzz.

### 5.3 NN/g push guidance
- [Push notifications](https://www.nngroup.com/articles/push-notification/): "If you have more than five notifications that you need to send at once, combine them into a single message." Group like Instagram's likes. Don't rely on the OS to group. Ask permission after value, not on first launch. Per-type toggles in-app settings. 2016 stat: average user got **56 notifications/day** (Telefonica Research, Pielot).

### 5.4 Granularity settings: good shape [synthesis]
```
Notify me about:  ( ) Everything  (•) Mentions, assignments & replies  ( ) Nothing
Deliver via:      [x] In-app  [x] Mobile push  [ ] Email → (•) Daily digest ( ) Instant
Per-project override: Roadmap ▸ Everything
Quiet hours: 7 PM – 8 AM MST
```
Anti-pattern: 30-row matrix of event × channel checkboxes with no presets; "Unsubscribe" that only stops one email type.

---

## 6. Workspaces, tenants, impersonation

- Workspace switcher: top-left, shows current org name + logo always (Slack, Notion, Linear, GitHub "context switcher"). Each workspace gets a distinct avatar/color so a mis-click is obvious.
- Show account email per workspace when the user has multiple identities.
- Keyboard: ⌘1..9 / ⌘K "Switch workspace". Mobile: long-press or dedicated screen, not hidden in settings.
- Dangerous cross-tenant actions (delete, billing, invite) should repeat the workspace name in the button/heading: "Delete project in **Acme Prod**".
- Anti-pattern: switcher buried in profile menu; two orgs with identical default logos; URL lacks tenant slug so shared links open in the wrong org.
- **Viewing as / impersonation** [synthesis; standard in admin consoles]:
  - Persistent, high-contrast full-width banner: "Viewing as Priya Shah (Member) · read-only · Exit" in a color no other UI uses.
  - Default read-only; write actions require explicit "Act as" with reason, logged in audit log.
  - Never let it look like the normal app. Support agents acting unknowingly in a customer account is a security incident.
  - "Preview as role" for permission design (see what a Guest sees) without full impersonation.

---

## 7. Saving, sync, offline, live updates

### 7.1 Optimistic UI + sync status
- Optimistic UI: apply locally immediately, sync in background (Linear, Figma). Meets the 0.1 s "instantaneous" limit ([NN/g response times](https://www.nngroup.com/articles/response-times-3-important-limits/)).
- Sync indicator states (Google Docs style): `Saving…` → `Saved` (or "All changes saved") → `Offline — changes saved on this device` → `Can't sync — Retry`.
- Must handle rejection: if the server rejects, roll back *visibly* with reason ("Couldn't move issue — you no longer have access to Project X. Undo kept your draft.").
- Anti-patterns: spinner on every checkbox toggle; "Saved" shown before the server confirms then silently reverting; no indicator at all so users don't trust autosave and hunt for a Save button.

### 7.2 Offline
- Local-first ideal 3: "The network is optional."
- Banner/pill: "You're offline. You can keep editing; changes will sync when you're back." Show count of pending changes. On reconnect: "Back online — 3 changes synced" (auto-dismiss).
- Disable only what truly needs the network (Share, Invite), with reason on hover/tap. Primer: don't hide core controls; remove non-functional ones or explain.
- Mobile web: connectivity flaps (elevators, subway). Debounce offline banner (~2–3 s) to avoid flashing [synthesis].

### 7.3 Live lists without yanking content
- Problem: a list re-sorts or inserts rows while a user is reading or about to click → mis-click on the wrong row (Fitts + motion).
- Good: buffer incoming items; show a "3 new updates ↑" pill (Twitter/X, Slack "new messages" bar); apply on click or when the user is at top. Updates to *existing* rows can apply in place with a brief highlight. Never re-sort under the pointer; defer re-sort until pointer leaves list or user clicks "Re-sort".
- Deletions by others: grey out row with "Deleted by Sam" for a few seconds rather than vanishing.
- Primer: "Don't show a generic empty state for content the user created, since it may look like data loss."

---

## 8. Platform differences (collab)

| Concern | Desktop | iOS/Android/mobile web |
|---|---|---|
| Presence | avatar stack + cursors + hover cards | "3 here" pill; tap for list; no cursors |
| Sharing | modal dialog ~560 px | full-screen sheet; native share sheet for "Copy link"/send |
| Roles | inline dropdowns in people list | tap row → action sheet with roles + Remove |
| Comments | right margin rail | bottom sheet / thread screen |
| Notifications | inbox panel + toasts | push + inbox tab; respect OS notification grouping |
| Workspace switch | top-left menu, ⌘K | dedicated tab/drawer; current org always in header |
| Offline | rare | frequent; banner must not eat precious height (use a slim pill) |

---

## 9. Anti-pattern catalogue (quick list)
1. "Copy link" that silently widens access (pre-2020 Drive behavior the redesign fixed).
2. Silent last-write-wins on forms.
3. Forced follow/observe; no way to hide.
4. Mention someone without access → they get a notification for a doc they can't open.
5. Notification settings coupling *what* with *how* (Slack pre-rebuild).
6. One email per event; no batching (NN/g: combine >5).
7. Impersonation that looks identical to normal mode.
8. List rows jumping while the user aims.
9. Spinner per keystroke; "Save" button users must remember in a multi-user doc.
10. Generic empty state when data failed to load (looks like data loss, Primer).
11. Role dropdown with undefined jargon.
12. Workspace context invisible on destructive screens.

---

## Sources
1. Evan Wallace, Figma — How Figma's multiplayer technology works: https://www.figma.com/blog/how-figmas-multiplayer-technology-works/
2. Evan Wallace, Figma — Multiplayer editing in Figma: https://www.figma.com/blog/multiplayer-editing-in-figma/
3. Figma Help — Present to collaborators using spotlight: https://help.figma.com/hc/en-us/articles/360040322673
4. Figma Forum — Disable observe mode [secondary]: https://forum.figma.com/t/disable-observe-mode/647?page=4
5. Ink & Switch — Local-first software: https://www.inkandswitch.com/essay/local-first/
6. Ink & Switch — Upwelling: https://www.inkandswitch.com/upwelling/
7. Martin Kleppmann — CRDTs: The Hard Parts: https://martin.kleppmann.com/2020/07/06/crdt-hard-parts-hydra.html
8. Linear — Scaling the Linear sync engine: https://linear.app/now/scaling-the-linear-sync-engine
9. Google Workspace Updates — New file sharing dialog (2020): https://workspaceupdates.googleblog.com/2020/04/new-file-sharing-dialog-google-drive.html
10. 9to5Google — New Docs/Drive sharing (2022): https://9to5google.com/2022/06/10/new-google-docs-drive-sharing/
11. Google Drive Help — Share files: https://support.google.com/drive/answer/2494822
12. Notion Help — Sharing & permissions: https://www.notion.com/help/sharing-and-permissions
13. GitHub Primer — Degraded experiences: https://primer.style/product/ui-patterns/degraded-experiences/
14. Slack Engineering — How Slack rebuilt notifications: https://slack.engineering/how-slack-rebuilt-notifications/
15. Courier — How Slack builds smart notification systems [secondary]: https://www.courier.com/blog/how-slack-builds-smart-notification-systems-users-want
16. NN/g — Push notifications: https://www.nngroup.com/articles/push-notification/
17. NN/g — Indicators, validations, notifications: https://www.nngroup.com/articles/indicators-validations-notifications/
18. NN/g — Response times: 3 important limits: https://www.nngroup.com/articles/response-times-3-important-limits/
19. NN/g — User control and freedom: https://www.nngroup.com/articles/user-control-and-freedom/
