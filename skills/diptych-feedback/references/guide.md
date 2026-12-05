# 06 — Feedback & Overlays

Research notes for the "feedback" category: modals, confirmations, undo, toasts/snackbars, alerts, tooltips, bottom sheets, progress, success and permission-denied states, in complex multi-user web apps on desktop and mobile browsers.
Inline links on every claim; Sources at end. **[secondary]** = vendor/third-party. **[synthesis]** = our own conclusion.

---

## 0. Decision tree: which feedback surface?

```
Did the user just do something?
├── yes → is it reversible?
│         ├── yes → DO IT + toast/snackbar with "Undo" (no confirm)
│         └── no  → how severe / rare?
│                   ├── routine, low cost → do it, inline result
│                   ├── serious → confirmation dialog (specific title, outcome-labelled buttons)
│                   └── catastrophic + rare → type-to-confirm (repo/workspace name)
└── no (system/other users) → does it need action?
          ├── urgent + blocking → modal / alert
          ├── important, not urgent → inline banner or inbox item (persistent)
          └── FYI → badge, activity feed, auto-dismiss toast only if info is also elsewhere
```
Sources behind this tree: [NN/g confirmation dialogs](https://www.nngroup.com/articles/confirmation-dialog/), [Apple HIG alerts](https://developer.apple.com/design/human-interface-guidelines/alerts), [Atlassian flags](https://atlassian.design/components/flag/usage), [WCAG 2.2.1](https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable.html).

---

## 1. Response times (the clock behind all feedback)

- [Nielsen, Response times: 3 important limits](https://www.nngroup.com/articles/response-times-3-important-limits/):
  - **0.1 s** — "about the limit for having the user feel that the system is reacting instantaneously." No indicator needed.
  - **1 s** — "about the limit for the user's flow of thought to stay uninterrupted."
  - **10 s** — "about the limit for keeping the user's attention focused on the dialogue." Beyond: percent-done + ability to do other things.
- **Doherty threshold** ([Laws of UX](https://lawsofux.com/doherty-threshold/)): 400 ms (Doherty & Thadani, IBM Systems Journal, 1982). Under 400 ms, systems felt "addicting". Takeaway: feedback within 400 ms; perceived-performance tricks (optimistic UI, skeletons) count.
- [NN/g progress indicators](https://www.nngroup.com/articles/progress-indicators/):
  - Any action > ~1 s → show an indicator. Spinner for ~2–10 s, with text ("Loading comments…"). Percent-done bar for ≥10 s, or "Updating address 3 of 50".
  - Don't show a spinner under 1 s (it just flashes) → delay showing it ~300–500 ms [synthesis].
  - Static "Loading…" text is bad: no sign of life.
  - Progress bars: start slow, speed up; never race ahead then stall.
  - Provide **Stop/Cancel** for long actions: "Otherwise, your design may be hijacking control of the system, leaving the user powerless."
  - Stat: people shown a continuous progress bar were willing to wait **~3× longer** (Univ. of Nebraska-Lincoln study cited by NN/g).

### Long-running jobs in multi-user apps [synthesis]
- Exports/imports/bulk edits > 10 s should be **backgrounded**: dialog closes into a persistent job tray ("Exporting 12,400 rows · 38% · Cancel"), user keeps working, completion lands in notifications inbox + toast with "Download". If the tab closes, the job continues server-side and an email/inbox item delivers the result.
- Never block the whole app with a modal spinner for a server job.

---

## 2. Modal vs non-modal

- [NN/g modal vs nonmodal](https://www.nngroup.com/articles/modal-nonmodal-dialog/):
  - Modals for: critical warnings (irreversible), required info blocking a user-initiated action, splitting complex workflows, time-saving progressive questions.
  - Avoid modals for: unrelated content (newsletter), high-stakes flows like checkout, decisions that need info the modal hides.
  - Problems: interrupt, lose context, extra dismiss step, hide background, overuse trains reflexive dismissal.
  - Gmail compose = good **non-modal** dialog. Desktop popup often becomes full-screen modal on mobile.
  - "no one likes to be interrupted, but if you must, make sure it's worth the cost."
- [NN/g popups](https://www.nngroup.com/articles/popups/): author hit ~25 popups/week; "Users already dismiss modal overlays hastily as they assume nothing good will come of them." "Never show a popup before users can glean value". After login, a popup "will distract and impede them". One popup at a time.
- [Carbon modal](https://carbondesignsystem.com/components/modal/usage/): passive (info, dismiss via ×/scrim/Esc) vs transactional (Cancel + primary; Cancel "undoes all applied changes") vs **danger** modal (danger primary button for "significant data loss"). Two buttons: secondary left, primary right. Avoid "OK"/"Done" for actions; use verbs. "For non-critical messaging, consider using a toast or inline notification". For complex flows use a full page.
- Modelessness wins for multi-user apps [synthesis]: side panels/inspectors let users keep watching live data (presence, incoming comments) while editing.

### Modal mechanics checklist (web)
1. Focus moves into dialog; trapped; returns to trigger on close.
2. Esc closes (unless destructive in progress); scrim click closes passive only. Don't let scrim click discard a half-filled form; ask or keep draft.
3. Browser Back closes an overlay that *looks* like a page ([NN/g user control & freedom](https://www.nngroup.com/articles/user-control-and-freedom/)).
4. Visible × with label; title states the task.
5. Never stack modals.

---

## 3. Confirmation vs undo

- [NN/g confirmation dialogs](https://www.nngroup.com/articles/confirmation-dialog/):
  - Use only for serious consequences, especially irreversible.
  - Overuse → users click through without reading.
  - Be specific: restate the action with names/counts, not "Are you sure?".
  - Label buttons by outcome ("Delete file" / "Keep file"), not Yes/No. Avoid a default "Yes".
  - Rare + severe → non-standard step such as typing a word. Sparingly, or it becomes habit.
  - Undo: provide it "to great lengths", alongside confirmations.
- [Apple HIG alerts](https://developer.apple.com/design/human-interface-guidelines/alerts):
  - "Avoid displaying alerts for common, undoable actions, even when they're destructive."
  - For "an uncommon destructive action that they can't undo", show an alert.
  - "Avoid using an alert merely to provide information." "Avoid showing an alert when your app starts."
  - Use an **action sheet, not an alert**, "to offer choices related to an intentional action."
  - Buttons: one or two words describing the result; "Always use 'Cancel'" for the cancel button; don't make Cancel the default. Destructive style marks actions people *didn't deliberately choose*.
  - Titles: no "Error"/"Error 329347 occurred"; ≤2 lines.
- [NN/g user control & freedom](https://www.nngroup.com/articles/user-control-and-freedom/): multi-level undo/redo; visible Undo where users expect it; "Transient messages that vanish quickly are easy to miss."
- **Gmail Undo Send** ([Google help](https://support.google.com/mail/answer/2819488)): "Message sent · Undo" bottom-left; window configurable **5 / 10 / 20 / 30 s**. Shows undo works even for "irreversible" sends by delaying the commit.

### Undo implementation patterns [synthesis]
1. **Delayed commit**: hold the server call for N seconds (Gmail).
2. **Soft delete + trash**: commit immediately, restore from Trash for 30 days (Drive, Notion). GitHub restores some deleted repos "within 90 days of deletion" ([GitHub docs](https://docs.github.com/en/repositories/creating-and-managing-repositories/deleting-a-repository)).
3. **Inverse operation**: undo issues the reverse mutation (status change, move).
In multi-user apps, soft delete is safest: delayed commit can mislead collaborators who see the item still present.

### Type-to-confirm
- GitHub repo deletion ([docs](https://docs.github.com/en/repositories/creating-and-managing-repositories/deleting-a-repository)): 1) "Delete this repository" → 2) "I want to delete this repository" → 3) "I have read and understand these effects" → 4) type the repo name → 5) "Delete this repository" (enabled only on exact match).
- Use only when: irreversible (or long restore), wide blast radius (affects other users), rare. Examples: delete workspace, delete production project, rotate org-wide API key, transfer ownership.
- Don't: type-to-confirm on deleting a single comment (habituation; NN/g).
- Good copy lists consequences with counts: "This will permanently delete 42 projects, 1,208 issues and remove access for 17 members."

### Platform conventions for confirm
| Platform | Pattern | Source |
|---|---|---|
| iOS | Action sheet from bottom with red destructive button + separate "Cancel"; on iPad becomes popover anchored to the trigger | [HIG action sheets](https://developer.apple.com/design/human-interface-guidelines/action-sheets), [HIG alerts](https://developer.apple.com/design/human-interface-guidelines/alerts) |
| Android | Material dialog, title + body + text buttons right-aligned (dismiss left of confirm); or snackbar with Undo for reversible | [Material snackbars](https://m1.material.io/components/snackbars-toasts.html) |
| Desktop web | Centered modal, specific title, danger primary on right (Carbon) | [Carbon modal](https://carbondesignsystem.com/components/modal/usage/) |
| Mobile web | Bottom sheet styled confirmation with large targets; avoid tiny centered modal with 32px buttons | [NN/g bottom sheets](https://www.nngroup.com/articles/bottom-sheet/) |

---

## 4. Toasts, snackbars, flags, banners

- Material snackbar ([M1 spec](https://m1.material.io/components/snackbars-toasts.html); [Material Android docs](https://github.com/material-components/material-components-android/blob/master/docs/components/Snackbar.md)):
  - Bottom of screen on mobile; desktop: 288–568 dp wide, left or centered, 24 dp from edges.
  - **One action max**, and it can't be Dismiss/Cancel. "For two or more actions, use a dialog".
  - "Only one snackbar may be displayed at a time." Collapse current before showing next.
  - Don't cover the FAB; move FAB up.
  - "If the action described in the snackbar is important enough to block the use of the screen, it should be a dialog."
  - Android presets LENGTH_SHORT / LENGTH_LONG / INDEFINITE.
- Duration figures [secondary]: Customer.io design system: 5 s without action, 10 s with action ([customer.io snackbar](https://design.customer.io/components/snackbar)). Firefox Acorn: longer when there is an action. Material doesn't publish a single number in the docs fetched.
- **Accessibility timing** — [WCAG 2.2.1 Timing Adjustable](https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable.html): the understanding doc's own example is a toast that disappears after 5 s; that's acceptable only because the same info is available elsewhere (the Inbox). If the toast is the *only* place info lives, it must meet 2.2.1 (turn off / adjust ≥10× / extend). Rules [synthesis]:
  1. Pause timer on hover and keyboard focus.
  2. Errors never auto-dismiss.
  3. Undo toasts ≥ 6–10 s, and the action is also reachable elsewhere (Trash, history).
  4. Announce via `role="status"` / `aria-live="polite"`; errors `role="alert"`.
- [Atlassian flags](https://atlassian.design/components/flag/usage): bottom-left, overlay content, stay visible above modals. New flags on top. "Never use auto dismiss flags for any critical warning or error messages." Don't mix dismissible and non-dismissible in one stack. Data-loss/functionality-loss → banner; required action → modal; long content → link out.
- Placement [synthesis]: desktop bottom-left (Gmail, Atlassian) or bottom-center (Material); avoid top-right on desktop apps where it covers the avatar stack/notifications/primary actions. Mobile: bottom, above tab bar and the on-screen keyboard; never under the home indicator.
- Toast is for **result of my action**. Events from other users go to inbox/feed (see 05 §5).
- Anti-patterns: toast stacks of 6 ("Saved", "Saved", "Saved"); error toast that vanishes in 3 s; toast containing the only link to the created object; toast with two buttons; toast covering the Save button.

---

## 5. Tooltips & popovers

- [NN/g tooltip guidelines](https://www.nngroup.com/articles/tooltip-guidelines/):
  - Hover tooltips don't exist on touch → use a tappable "?" / "i" toggletip (popup tip).
  - "Tooltips that appear only on mouse hover are inaccessible for users that rely on keyboards" → show on focus too.
  - "Users shouldn't need to find a tooltip in order to complete their task." Field requirements belong on screen.
  - No redundant text; brief; don't cover what it describes.
- Icon-only buttons: label visibly on mobile (no hover), or use tooltip + `aria-label` on desktop [synthesis].
- Disabled button + tooltip fails: disabled elements aren't focusable ([Primer degraded experiences](https://primer.style/product/ui-patterns/degraded-experiences/): "Tooltips only work on focusable elements"). Use `aria-disabled` + explanation, or inline reason text.
- Popover vs tooltip: tooltip = non-interactive label; popover/toggletip = click-to-open, may contain links, dismiss on Esc/outside tap.
- Delays [synthesis, common in design systems]: ~300–700 ms open delay, instant when moving between adjacent tooltips, ~100 ms close grace.

---

## 6. Bottom sheets (mobile)

- [NN/g bottom sheets](https://www.nngroup.com/articles/bottom-sheet/):
  - Modal (scrim, blocks) vs non-modal (Google Maps, page stays interactive). Expandable sheets often start non-modal, become modal when expanded.
  - Support system Back/gesture to dismiss. Swipe-down handle shouldn't be the only dismissal (clashes with system gestures). Add a visible ×.
  - Full-height sheets look like pages → disorientation; don't stack sheets.
  - Short interactions only; a sheet is "inherently a transient UI element."
  - Reachability benefit is largely a myth (people hold phones many ways).
- Desktop equivalents: popover/menu anchored to trigger, or side panel. Same component should *adapt* by breakpoint: dropdown on desktop → bottom sheet on phone [synthesis].
- iOS: action sheet for choices about an action; iPad: popover anchored to source ([HIG action sheets](https://developer.apple.com/design/human-interface-guidelines/action-sheets)).

---

## 7. Success, error, permission-denied states

### Success
- Proportional feedback [synthesis]: tiny action → inline state change (checkbox ticks, row moves) is enough; created object → toast with "View"; multi-step milestone (workspace created, import done) → success screen with next steps.
- Atlassian success flag: "offers a way to view the result when something was created" ([Atlassian flags](https://atlassian.design/components/flag/usage)).
- Anti-pattern: full-screen confetti modal for saving a setting; success that hides where the thing went.

### Errors / degraded
- [Primer degraded experiences](https://primer.style/product/ui-patterns/degraded-experiences/): "Don't try to conceal or downplay that something is wrong." Global warning banner for system issues; inline error for small parts; don't show empty states for user content that failed to load; don't remove core controls; ≤ ~5 outage messages per page; CLI shouldn't fail silently.
- HIG: no "Error 329347 occurred"; be direct, neutral.
- Atlassian error: explain problem + next step, no blame.

### Permission denied [synthesis + Notion/Google patterns]
- Bad: generic 403 "Access denied" page, or a 404 that hides existence with no path forward, or silently disabled buttons.
- Good (Notion [help](https://www.notion.com/help/sharing-and-permissions) / Google Docs): "You need access" + who you're signed in as (+ "Switch account") + **Request access** button with optional message + who will receive it ("Owner: Dana Lee") → after sending, a confirmation "Request sent to Dana. You'll get an email when approved." Requester sees pending state on revisit; owner gets an actionable inbox item (Approve as Viewer/Editor · Deny).
- In-app partial denial: show the control with lock icon; on click, popover "Only Admins can change billing. Admins: Dana Lee, Omar Ali. [Ask an admin]".
- Security nuance: for private resources where existence itself is sensitive, a 404-like page is acceptable, but still offer "Switch account" and "Request access" if the link was shared to you.

---

## 8. Deceptive patterns to avoid in overlays
[deceptive.design types](https://www.deceptive.design/types):
1. **Confirmshaming** — "No thanks, I don't care about my team's productivity."
2. **Nagging** — repeated upgrade/notification-permission modals.
3. **Obstruction / hard to cancel** — 5-step "Are you sure?" chains to leave a plan, versus 1 click to join.
4. **Preselection** — "Notify all 240 members" pre-checked in share dialog.
5. **Trick wording** — "Don't not send me emails".
6. **Visual interference** — tiny grey "Cancel" vs giant "Keep subscription" when user asked to cancel.
7. **Fake urgency** — countdown modals.

---

## 9. Platform difference table (feedback)

| Surface | Desktop web | iOS | Android | Mobile web |
|---|---|---|---|---|
| Destructive confirm | centered modal, danger button | action sheet (red, + Cancel) | dialog with text buttons | bottom sheet confirm, ≥44 px targets |
| Reversible delete | toast + Undo, bottom-left | inline swipe-delete + undo banner | snackbar + Undo bottom | bottom toast above tab bar |
| Help text | tooltip on hover+focus | inline text / info button | inline / info icon | toggletip (tap) |
| Choice menu | popover/menu | action sheet / menu | bottom sheet / menu | bottom sheet |
| Long job | job tray + inbox | push notification when done | push + progress notification | inbox + email |

---

## 10. Anti-pattern catalogue
1. "Are you sure?" with Yes/No.
2. Confirm dialog on every archive (habituation) instead of undo.
3. Type-to-confirm on trivial deletes.
4. Error toasts auto-dismissing in 3 s.
5. Hover-only tooltips carrying required info, unreachable on touch and keyboard.
6. Disabled button with tooltip explaining why (not focusable, invisible on touch).
7. Modal on login ("What's new!") before value.
8. Stacked modals; modal over modal.
9. Full-screen blocking spinner for a 2-minute export.
10. Static "Loading…" with no progress.
11. Generic 403 with no request-access path.
12. Custom tiny centered modal on iOS instead of the native action-sheet idiom.
13. Scrim tap discards half-written form.
14. Success confetti for routine saves.

---

## Sources
1. NN/g — Confirmation dialogs: https://www.nngroup.com/articles/confirmation-dialog/
2. NN/g — Modal & nonmodal dialogs: https://www.nngroup.com/articles/modal-nonmodal-dialog/
3. NN/g — Response times: 3 important limits: https://www.nngroup.com/articles/response-times-3-important-limits/
4. NN/g — Progress indicators: https://www.nngroup.com/articles/progress-indicators/
5. NN/g — Tooltip guidelines: https://www.nngroup.com/articles/tooltip-guidelines/
6. NN/g — Bottom sheets: https://www.nngroup.com/articles/bottom-sheet/
7. NN/g — Popups: https://www.nngroup.com/articles/popups/
8. NN/g — User control and freedom: https://www.nngroup.com/articles/user-control-and-freedom/
9. NN/g — Indicators, validations, notifications: https://www.nngroup.com/articles/indicators-validations-notifications/
10. Apple HIG — Alerts: https://developer.apple.com/design/human-interface-guidelines/alerts
11. Apple HIG — Action sheets: https://developer.apple.com/design/human-interface-guidelines/action-sheets
12. Material Design (M1) — Snackbars & toasts: https://m1.material.io/components/snackbars-toasts.html
13. Material Components Android — Snackbar: https://github.com/material-components/material-components-android/blob/master/docs/components/Snackbar.md
14. Material 3 — Snackbar guidelines: https://m3.material.io/components/snackbar/guidelines
15. Customer.io design system — Snackbar [secondary]: https://design.customer.io/components/snackbar
16. Atlassian Design — Flag usage: https://atlassian.design/components/flag/usage
17. Carbon Design System — Modal usage: https://carbondesignsystem.com/components/modal/usage/
18. GitHub Primer — Degraded experiences: https://primer.style/product/ui-patterns/degraded-experiences/
19. GitHub Docs — Deleting a repository: https://docs.github.com/en/repositories/creating-and-managing-repositories/deleting-a-repository
20. W3C — Understanding SC 2.2.1 Timing Adjustable: https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable.html
21. Google — Gmail Undo Send: https://support.google.com/mail/answer/2819488
22. Laws of UX — Doherty threshold: https://lawsofux.com/doherty-threshold/
23. deceptive.design — Types: https://www.deceptive.design/types
24. Notion Help — Sharing & permissions: https://www.notion.com/help/sharing-and-permissions
