# Feedback, Dialogs, Toasts & Overlays — Worked Scenarios (12)

Each scenario includes the problem, exact Don't vs Do patterns, 3 proven idioms with trade-offs, underlying principles, primary sources, and the live React/CSS demo path.

## Archiving an item: confirm or undo? (`feedback-confirm-vs-undo`)
**Platform:** desktop | **Principles:** `forgiveness`, `user-control-freedom`, `error-prevention` | **Live demo:** `site/src/demos/feedback/feedback-confirm-vs-undo.tsx`

**Problem:** Users archive 30+ issues a day. Should each archive ask 'Are you sure?'

### ✕ Don't — 'Are you sure?' modal on every archive
Clicking 'Archive' on ENG-142 opens a centered modal: 'Are you sure?' with [No] [Yes], and Yes is focused. After a few days users press Enter reflexively, and one day they archive the wrong issue. There's no undo.
- ✕ Overused confirmations train click-through (NN/g).
- ✕ A generic title and Yes/No buttons give nothing to evaluate.
- ✕ Apple HIG: avoid alerts 'for common, undoable actions, even when they're destructive'.

### ✓ Do — Act immediately + 'Undo' toast + Archive view
Clicking 'Archive' removes the row with a 200 ms collapse. A toast appears bottom-left: 'Archived ENG-142 "Fix login redirect" · Undo' for 8 seconds, pausing while hovered or focused. Pressing ⌘Z also undoes. Clicking Undo restores the row in place with a highlight. Archived items remain in 'Archived' for 30 days.
- ✓ Forgiveness without friction: reversible actions don't need a confirmation.
- ✓ Undo stays available elsewhere (⌘Z, Archive view), so the timed toast meets WCAG 2.2.1.
- ✓ The specific name in the toast makes it easy to spot mistakes.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Undo toast/snackbar** | Frequent, reversible actions | Fastest. Toast can be missed; back it with ⌘Z and Trash. |
| **Soft delete to Trash/Archive** | Any delete in multi-user apps | Recoverable for days. Needs storage and a findable Trash. |
| **Specific confirmation dialog** | Rare, irreversible, costly | Prevents slips. Habituates if overused. |

**Sources:** [NN/g – Confirmation dialogs](https://www.nngroup.com/articles/confirmation-dialog/) · [Apple HIG – Alerts](https://developer.apple.com/design/human-interface-guidelines/alerts) · [Google – Gmail Undo Send](https://support.google.com/mail/answer/2819488)

---

## Deleting a whole workspace (`feedback-type-to-confirm`)
**Platform:** desktop | **Principles:** `error-prevention`, `forgiveness`, `visibility-of-system-status` | **Live demo:** `site/src/demos/feedback/feedback-type-to-confirm.tsx`

**Problem:** An owner deletes workspace 'acme-prod' containing 42 projects used by 17 people. How do you stop slips without nagging?

### ✕ Don't — Same lightweight confirm as deleting a comment
'Delete workspace' opens 'Delete?' with a red [Delete] button that is already focused. One Enter keystroke deletes everything for 17 people. The consequences aren't listed, and nothing says whether it can be recovered.
- ✕ The confirmation strength doesn't match the severity or blast radius.
- ✕ The focused destructive default invites slips.
- ✕ No consequences are listed, so there's no informed consent.

### ✓ Do — Consequence list + type the name + restore window
Danger modal titled 'Delete workspace acme-prod'. The body lists: 'Permanently deletes 42 projects and 1,208 issues', 'Removes access for 17 members', 'Cancels billing at period end', and 'You can restore it within 30 days from Settings › Deleted workspaces'. A text field reads 'Type acme-prod to confirm'. The red [Delete workspace] button stays disabled until the text matches exactly. [Cancel] is on the left and has default focus.
- ✓ A nonstandard step for rare, severe actions (NN/g), as GitHub does when deleting a repo.
- ✓ Concrete counts make the impact real.
- ✓ The restore window adds forgiveness after the fact.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Type-to-confirm (resource name)** | Rare + irreversible + affects others | Strong guard. Annoying if used for small actions. |
| **Multi-step acknowledgement (GitHub: 'I want to delete' → 'I understand' → type)** | Highest-stakes actions | Very safe. Slow; reserve for one or two actions in the product. |
| **Scheduled deletion with grace period + email** | Accounts, orgs | Recoverable. Data lingers; needs a clear 'Scheduled for deletion' banner. |

**Sources:** [GitHub Docs – Deleting a repository](https://docs.github.com/en/repositories/creating-and-managing-repositories/deleting-a-repository) · [NN/g – Confirmation dialogs](https://www.nngroup.com/articles/confirmation-dialog/) · [Carbon – Modal (danger modal)](https://carbondesignsystem.com/components/modal/usage/)

---

## Confirming a destructive choice on iPhone (`feedback-confirm-ios`)
**Platform:** ios | **Principles:** `consistency-standards`, `error-prevention`, `user-control-freedom` | **Live demo:** `site/src/demos/feedback/feedback-confirm-ios.tsx`

**Problem:** On iPhone Safari, a user taps '⋯ › Remove from project' on a teammate. How should the confirmation look?

### ✕ Don't — Custom tiny centered desktop modal
A 300 px centered web modal with grey title 'Confirm', body 'Are you sure?' and two 28 px-tall buttons [OK] [Cancel] side by side, with OK on the left in blue. Tapping the scrim dismisses it. The modal doesn't adapt from desktop.
- ✕ It breaks iOS conventions: choices about an intentional action belong in an action sheet (HIG).
- ✕ Small targets are far from the thumb, and 'OK' doesn't describe the result.
- ✕ No destructive styling or safe Cancel placement.

### ✓ Do — Bottom action sheet with red destructive button and separate Cancel
A sheet slides up from the bottom. A small grey header reads 'Remove Dana Lee from Website Relaunch? She'll lose access to 12 docs.' Below it is a full-width red 'Remove Dana' row. A separate rounded block underneath holds bold 'Cancel'. Tapping outside the sheet also cancels. After removing, a bottom toast shows 'Dana removed · Undo'.
- ✓ It matches the iOS action-sheet idiom users already know.
- ✓ Outcome-labelled destructive button plus an always-present Cancel (HIG: 'Always use Cancel').
- ✓ Large full-width targets.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Action sheet (bottom)** | Choices related to an intentional action on iPhone | Native-feeling. On iPad it should become a popover anchored to the trigger. |
| **Alert (centered, 2 buttons)** | Uncommon, irreversible, unexpected | Strong interruption. Overuse habituates. |
| **Act + undo toast** | Reversible removals | No interruption. Undo must also exist elsewhere. |

**Sources:** [Apple HIG – Action sheets](https://developer.apple.com/design/human-interface-guidelines/action-sheets) · [Apple HIG – Alerts](https://developer.apple.com/design/human-interface-guidelines/alerts)

---

## Deleting a comment on Android (`feedback-snackbar-android`)
**Platform:** android | **Principles:** `consistency-standards`, `forgiveness`, `feedback` | **Live demo:** `site/src/demos/feedback/feedback-snackbar-android.tsx`

**Problem:** A user deletes their own comment on Android Chrome. What feedback follows?

### ✕ Don't — Stacked toasts with two buttons covering the FAB
Three toasts stack at the top of the screen: 'Deleted', 'Comment deleted successfully!', and 'Sync complete'. Each has [Dismiss] [Undo] buttons and an icon. They cover the composer and hide the floating '+' button.
- ✕ Material: 'Only one snackbar may be displayed at a time.'
- ✕ A snackbar gets one action, never Dismiss.
- ✕ Covers the FAB and composer (Material: move the FAB up instead).

### ✓ Do — Single bottom snackbar with one Undo action
One dark snackbar rises from the bottom above the nav bar: 'Comment deleted' with a text button 'UNDO' at the right. The FAB slides up by the snackbar's height. It stays about 8 s, then collapses. A new snackbar replaces it instead of stacking. Swiping it away dismisses it.
- ✓ Matches Material conventions: brief, one action, bottom placement.
- ✓ Reversible action → undo, not a confirmation dialog.
- ✓ Doesn't obscure primary controls.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Snackbar with Undo** | Reversible, user-initiated actions | Light. Timed; undo must exist elsewhere for accessibility. |
| **Material dialog** | Irreversible or needs 2+ choices | Clear. Interrupts. |
| **Inline placeholder ('Comment deleted · Undo') in place** | Lists and threads | Persistent and contextual. Takes list space until refresh. |

**Sources:** [Material Design – Snackbars & toasts](https://m1.material.io/components/snackbars-toasts.html) · [Material Components Android – Snackbar](https://github.com/material-components/material-components-android/blob/master/docs/components/Snackbar.md)

---

## Toast timing for errors vs success (`feedback-toast-error-timing`)
**Platform:** desktop | **Principles:** `visibility-of-system-status`, `feedback`, `error-prevention` | **Live demo:** `site/src/demos/feedback/feedback-toast-error-timing.tsx`

**Problem:** A bulk update to 50 issues partly fails: 47 succeed, 3 are blocked by permissions. How do you report it?

### ✕ Don't — Auto-dismissing red toast, top-right, 3 seconds
A red toast in the top-right reads 'Error: 403' and fades after 3 s, covering the avatar stack. No details. The success count is never shown. The user can't tell which 3 failed.
- ✕ Atlassian: 'Never use auto dismiss flags for any critical warning or error messages.'
- ✕ Timed content with no other way to get it fails WCAG 2.2.1.
- ✕ Error codes instead of human language (HIG).

### ✓ Do — Persistent partial-result message with details
Bottom-left flag, not auto-dismissing: '47 of 50 issues updated. 3 couldn't be changed: you don't have edit access in Project Atlas. [View 3 issues] [Dismiss]'. 'View 3 issues' filters the list to those rows, each with a lock icon. Successful updates alone get a plain toast 'Updated 50 issues' that dismisses after 6 s and pauses on hover. Announced via aria-live.
- ✓ Errors persist until handled; success can fade.
- ✓ Plain-language cause plus a next step (Atlassian error guidance).
- ✓ Partial success is reported honestly.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Auto-dismiss toast (success only)** | Confirmation of user's own successful action | Unobtrusive. Info must exist elsewhere. |
| **Persistent flag/notification** | Errors, partial failures, warnings | Can't be missed. Needs dismiss and stack management. |
| **Inline error at the item** | Field or row-level failures | Precise. Not visible if the item is off-screen; pair with a summary. |

**Sources:** [Atlassian Design – Flag](https://atlassian.design/components/flag/usage) · [W3C – Understanding 2.2.1 Timing Adjustable](https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable.html) · [Apple HIG – Alerts (no 'Error 329347')](https://developer.apple.com/design/human-interface-guidelines/alerts) · [Customer.io – Snackbar durations (secondary)](https://design.customer.io/components/snackbar)

---

## Where events from other people appear (`feedback-toast-vs-inbox`)
**Platform:** desktop | **Principles:** `modelessness`, `visibility-of-system-status`, `user-control-freedom` | **Live demo:** `site/src/demos/feedback/feedback-toast-vs-inbox.tsx`

**Problem:** While Ana edits, teammates assign her two issues, mention her once and comment 14 times on her doc.

### ✕ Don't — Every event becomes a toast
Toasts slide in top-right one after another: 'Ben commented', 'Ben commented', 'Cara assigned you ENG-9'. Each disappears after 4 seconds and covers the Share button. There is no place to find them later.
- ✕ Interrupts the user's current task for events they didn't trigger.
- ✕ Auto-dismissing toasts are the only record, which fails WCAG 2.2.1's 'available elsewhere' condition.
- ✕ No batching, so 14 toasts appear for one thread.

### ✓ Do — Inbox with badge, grouped by object; toasts only for my actions
A bell icon in the sidebar shows a badge '3' (only items needing Ana). The inbox panel has tabs 'For you' and 'All'. Rows are grouped by object: 'Launch plan — 14 new comments from Ben, Cara', 'ENG-9 assigned to you by Cara', '@mention in Q3 Roadmap'. Each row has 'Mark done' and 'Snooze'. The doc itself shows a quiet '14 new comments' pill in the margin.
- ✓ Notifications not caused by the user are passive and should be 'less intrusive' (NN/g).
- ✓ Grouping follows NN/g's batching advice.
- ✓ The persistent inbox lets users process items on their own schedule.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **In-app inbox + badge** | Work that needs triage (assignments, mentions) | Calm and recoverable. Easy to ignore unless push or email backs it up. |
| **Contextual indicators in place** | Activity on the object the user is viewing | Relevant. Invisible when elsewhere. |
| **Email/push digest** | User is away | Reaches them. Delay; must dedupe with the inbox. |

**Sources:** [NN/g – Indicators, validations, notifications](https://www.nngroup.com/articles/indicators-validations-notifications/) · [NN/g – Push notifications](https://www.nngroup.com/articles/push-notification/) · [W3C – Understanding 2.2.1 Timing Adjustable](https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable.html)

---

## Explaining a setting on touch devices (`feedback-tooltip-touch`)
**Platform:** mobile-web | **Principles:** `recognition-over-recall`, `consistency-standards`, `visibility-of-system-status` | **Live demo:** `site/src/demos/feedback/feedback-tooltip-touch.tsx`

**Problem:** A permissions screen has 'Can create guests' with a hover tooltip explaining guest billing. What happens on a phone?

### ✕ Don't — Hover-only tooltip holding required info
A small grey ⓘ icon shows the tooltip 'Guests are billed at $8/mo each' only on mouse hover. On a phone, tapping the icon does nothing (or briefly flashes the tooltip and toggles the switch underneath). Keyboard focus doesn't show it either.
- ✕ Hover doesn't exist on touch (NN/g).
- ✕ Hover-only tooltips are inaccessible to keyboard users.
- ✕ Task-critical info like cost doesn't belong in a tooltip.

### ✓ Do — Visible helper text + tappable toggletip
Under the switch, visible grey text reads 'Guests are billed at $8/month each.' A 24 px ⓘ button (44 px hit area) opens a popover on tap with 'Guests can only see projects shared with them. Learn more ›' and closes on outside tap or ×. On desktop the same button opens on click or focus.
- ✓ Critical info is always visible.
- ✓ A tap-to-open toggletip works on touch and keyboard.
- ✓ Large hit area and explicit close.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Inline helper text** | Info needed to decide | Always visible. Uses space. |
| **Toggletip / info popover (tap or click)** | Optional detail, links | Works everywhere. Extra tap. |
| **Hover + focus tooltip** | Desktop labels for icon-only buttons | Compact. Absent on touch, so pair with a visible label on mobile. |

**Sources:** [NN/g – Tooltip guidelines](https://www.nngroup.com/articles/tooltip-guidelines/) · [GitHub Primer – Degraded experiences (tooltips need focusable elements)](https://primer.style/product/ui-patterns/degraded-experiences/)

---

## Writing a reply while referencing the thread (`feedback-modal-vs-nonmodal`)
**Platform:** desktop | **Principles:** `modelessness`, `user-control-freedom`, `forgiveness` | **Live demo:** `site/src/demos/feedback/feedback-modal-vs-nonmodal.tsx`

**Problem:** A user composes a long status update and needs to look at the issue list and incoming comments while writing.

### ✕ Don't — Blocking modal composer
'New update' opens a centered modal with a dark scrim over the app. The issue list behind it can't be scrolled. Clicking the scrim to peek closes the modal and discards three paragraphs with no warning.
- ✕ Modals block background content needed to complete the task (NN/g).
- ✕ Scrim-click discards work, so there's no forgiveness.
- ✕ Live collaborator updates are hidden.

### ✓ Do — Non-modal docked composer (Gmail-style)
'New update' opens a panel docked bottom-right, 520×420, with a header 'New update · — ⤢ ×'. The app behind stays fully interactive. The user can scroll, open issues and drag links into the composer. A draft saves automatically ('Draft saved'). Minimize collapses it to a tab. × on non-empty content asks 'Discard draft?' [Keep editing] [Discard].
- ✓ Modelessness keeps context; NN/g cites Gmail compose as a good nonmodal dialog.
- ✓ Autosaved draft plus discard confirmation protect work.
- ✓ Live data stays visible.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Docked non-modal panel** | Long input that needs reference | Flexible. Can overlap content; allow minimize and move. |
| **Side panel / inspector** | Editing a selected item in a list | Keeps the list visible. Narrows the main area. |
| **Modal dialog** | Short, blocking, critical decisions | Focuses attention. Hides context; overuse leads to reflexive dismissal. |

**Sources:** [NN/g – Modal & nonmodal dialogs](https://www.nngroup.com/articles/modal-nonmodal-dialog/) · [Carbon – Modal usage](https://carbondesignsystem.com/components/modal/usage/) · [NN/g – Popups](https://www.nngroup.com/articles/popups/)

---

## Item actions menu on a phone (`feedback-bottom-sheet-mobile`)
**Platform:** mobile-web | **Principles:** `consistency-standards`, `user-control-freedom`, `error-prevention` | **Live demo:** `site/src/demos/feedback/feedback-bottom-sheet-mobile.tsx`

**Problem:** Tapping '⋯' on an issue row on a phone must offer Assign, Move, Copy link and Delete.

### ✕ Don't — Desktop dropdown shrunk onto mobile
A 160 px desktop dropdown opens next to the ⋯ icon with 28 px rows, partly off-screen on the right. Delete is directly under Copy link. There's no close button, and the browser Back button navigates away from the page instead of closing the menu.
- ✕ Tiny, clipped targets make Delete easy to hit by accident.
- ✕ Back doesn't dismiss the overlay (NN/g: support Back).
- ✕ No visible way to exit.

### ✓ Do — Modal bottom sheet with large rows and Back support
A sheet slides up with a grab handle, title 'ENG-142 · Fix login redirect', and 56 px rows with icons: Assign…, Move to…, Copy link. A divider separates the red 'Delete issue' row at the bottom. There's an × in the header, a scrim tap closes it, and Android Back or swipe-down closes it. On desktop, the same menu renders as an anchored dropdown.
- ✓ A transient, short action list is the right use of a sheet (NN/g).
- ✓ Several dismissal methods, not just the handle.
- ✓ The destructive action is separated and colored.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Modal bottom sheet** | Short action lists on phones | Large targets. Don't stack sheets or use for long flows. |
| **Non-modal/expandable sheet** | Map/list detail where background matters | Keeps context. Becomes modal when expanded; can confuse. |
| **Full-screen page** | Multi-step or long content | Room to work. Feels like navigation; needs a clear Back. |

**Sources:** [NN/g – Bottom sheets](https://www.nngroup.com/articles/bottom-sheet/) · [NN/g – User control and freedom](https://www.nngroup.com/articles/user-control-and-freedom/)

---

## Exporting a large workspace (`feedback-long-running-job`)
**Platform:** all | **Principles:** `visibility-of-system-status`, `user-control-freedom`, `modelessness`, `doherty-threshold` | **Live demo:** `site/src/demos/feedback/feedback-long-running-job.tsx`

**Problem:** Exporting 12,400 rows to CSV takes about 2 minutes. What does the user see?

### ✕ Don't — Full-screen spinner that locks the app
Clicking 'Export' covers the app with a scrim and a spinner labelled 'Loading…' with no percentage or cancel. After 90 s users reload, which kills the export. On mobile the screen sleeps and the job is lost.
- ✕ Looped spinners are for about 2–10 s. Beyond that, users think it has stalled (NN/g).
- ✕ No cancel 'hijacks control' of the system.
- ✕ Blocks all other work for a server job.

### ✓ Do — Backgrounded job with determinate progress and delivery
Clicking 'Export' closes the dialog and shows a job chip in the bottom-left: 'Exporting Website Relaunch · 4,210 / 12,400 rows · 34% · Cancel'. The user keeps working. When done, a toast reads 'Export ready · Download' and an inbox item 'Your export is ready (expires in 7 days)' appears. If the tab is closed, an email arrives with the link. Failure shows a persistent 'Export failed at row 8,031 · Retry'.
- ✓ Percent-done for waits of 10 s or more; people wait about 3× longer with a progress bar (NN/g).
- ✓ Cancel keeps the user in control.
- ✓ Delivery doesn't depend on keeping the tab open.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Inline determinate progress** | 10–60 s, user waits on the result | Simple. Ties up that screen. |
| **Background job tray + notify when done** | Over 30 s, or server-side batch | Non-blocking. Needs job persistence and an inbox. |
| **Skeleton/spinner with delayed appearance** | 1–10 s fetches | Light. Never for long or unknown durations. |

**Sources:** [NN/g – Progress indicators](https://www.nngroup.com/articles/progress-indicators/) · [NN/g – Response times: 3 important limits](https://www.nngroup.com/articles/response-times-3-important-limits/)

---

## Confirming that something was created (`feedback-success-state`)
**Platform:** all | **Principles:** `feedback`, `visibility-of-system-status`, `doherty-threshold` | **Live demo:** `site/src/demos/feedback/feedback-success-state.tsx`

**Problem:** A user creates a new project 'Mobile v3' from a dialog. How do you confirm success and show where it is?

### ✕ Don't — Celebration modal that hides the result
A full-screen confetti modal says 'Success!!' with a single [OK] button. Dismissing it returns to the dashboard, where the new project is somewhere in a 60-item list sorted alphabetically. Saving a setting shows the same confetti.
- ✕ The feedback isn't proportional to the action, and confetti for routine saves loses meaning.
- ✕ An extra dismiss step adds interaction cost.
- ✕ It doesn't show where the created object went.

### ✓ Do — Proportional feedback that lands the user on the result
Clicking 'Create project' disables the button with an inline spinner ('Creating…'). Within about 1 s, the user lands on the new 'Mobile v3' page with an empty state: 'Add your first issue · Invite teammates · Import from CSV'. Routine saves elsewhere show only an inline 'Saved ✓' next to the field. Creating from a list instead shows a toast 'Project Mobile v3 created · Open'.
- ✓ Atlassian success guidance: offer a way to view the result.
- ✓ The next-step empty state turns success into momentum.
- ✓ Calm inline feedback for small actions.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Navigate to the new object** | Creation flows | Clear. Interrupts batch creation. |
| **Toast with 'Open' link** | Creating while staying in a list | Keeps flow. Link is timed; item must also highlight in the list. |
| **Inline state change ('Saved ✓')** | Field edits, toggles | Minimal. Easy to miss for bigger actions. |

**Sources:** [Atlassian Design – Flag (success)](https://atlassian.design/components/flag/usage) · [NN/g – Response times](https://www.nngroup.com/articles/response-times-3-important-limits/)

---

## Opening a link you can't access (`feedback-permission-denied`)
**Platform:** all | **Principles:** `user-control-freedom`, `visibility-of-system-status`, `recognition-over-recall` | **Live demo:** `site/src/demos/feedback/feedback-permission-denied.tsx`

**Problem:** Omar opens a link to 'Q3 Roadmap' from Slack but has no access.

### ✕ Don't — Dead-end 403
A blank page shows '403 Forbidden' or 'You don't have permission.' with no account info, no owner and no action. Omar has to guess who owns it and ask in chat. If he's signed into his personal account by mistake, nothing tells him.
- ✕ No path forward, which is an emergency-exit failure.
- ✕ Hides which account is signed in (the common root cause).
- ✕ Pushes coordination out of the product.

### ✓ Do — 'You need access' page with request flow
Centered card with a lock icon: 'You need access to "Q3 Roadmap"'. Below it: 'Signed in as omar@acme.com · Switch account'. A message field ('Hi Dana, need this for planning') sits next to [Request access]. After sending: 'Request sent to Dana Lee (owner). We'll email you when it's approved.' Revisiting shows 'Request pending · sent 2h ago'. Dana gets an inbox item with [Approve as Viewer ▾] [Deny].
- ✓ Explains who can grant access and offers a one-click action (Notion/Google pattern).
- ✓ Account-switch handles the wrong-identity cause.
- ✓ Pending state gives visibility of system status.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Request access page** | Shared links to private items | Unblocks. Reveals the item exists; omit the title if that's sensitive. |
| **Inline locked control + 'Ask an admin' popover** | Partial permissions inside the app (billing, settings) | In context. Needs an admin list. |
| **404-style 'Not found or no access' + switch account** | Existence itself is sensitive | Secure. Less helpful; still offer account switch. |

**Sources:** [Notion Help – Request access](https://www.notion.com/help/sharing-and-permissions) · [GitHub Primer – Degraded experiences](https://primer.style/product/ui-patterns/degraded-experiences/) · [NN/g – User control and freedom](https://www.nngroup.com/articles/user-control-and-freedom/)

---
