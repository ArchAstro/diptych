---
name: diptych-feedback
description: Apply Diptych feedback, dialogs, toasts & overlays standards (12 Bad vs Good scenarios). Use when building modals, non-modal popovers, confirmation dialogs, type-to-confirm destructive flows, undo toasts, error toast timing, toast vs notification inbox, bottom sheets, iOS/Android native alerts/snackbars, touch tooltips, long-running jobs, permission-denied screens, or success states. Not for focus-trap implementation details (pair with diptych-accessibility) or sheet velocity physics (pair with diptych-motion).
---

You are applying Diptych's **Feedback, Dialogs, Toasts & Overlays** standards.

## Core Rules (non-negotiable)

1. Reserve modals for decisions that truly block the parent task; prefer inline edits, popovers, or drawers otherwise.
2. Use Undo toasts for reversible deletes; reserve confirm dialogs for irreversible loss and type-to-confirm for catastrophic workspace/data destruction.
3. Never auto-dismiss error toasts or put critical actions only inside a 3-second toast.
4. Keep persistent/actionable events in a notification inbox; use toasts only for ephemeral confirmations.
5. Never rely on hover tooltips on touch devices or put interactive links/buttons inside hover tooltips.
6. On permission-denied states, state what is blocked, why, and the exact path to request access.

## Don't → Do Quick Reference (12 scenarios)

| Scenario ID | Platform | ✕ Don't | ✓ Do |
|---|---|---|---|
| `feedback-confirm-vs-undo` | desktop | 'Are you sure?' modal on every archive | Act immediately + 'Undo' toast + Archive view |
| `feedback-type-to-confirm` | desktop | Same lightweight confirm as deleting a comment | Consequence list + type the name + restore window |
| `feedback-confirm-ios` | ios | Custom tiny centered desktop modal | Bottom action sheet with red destructive button and separate Cancel |
| `feedback-snackbar-android` | android | Stacked toasts with two buttons covering the FAB | Single bottom snackbar with one Undo action |
| `feedback-toast-error-timing` | desktop | Auto-dismissing red toast, top-right, 3 seconds | Persistent partial-result message with details |
| `feedback-toast-vs-inbox` | desktop | Every event becomes a toast | Inbox with badge, grouped by object; toasts only for my actions |
| `feedback-tooltip-touch` | mobile-web | Hover-only tooltip holding required info | Visible helper text + tappable toggletip |
| `feedback-modal-vs-nonmodal` | desktop | Blocking modal composer | Non-modal docked composer (Gmail-style) |
| `feedback-bottom-sheet-mobile` | mobile-web | Desktop dropdown shrunk onto mobile | Modal bottom sheet with large rows and Back support |
| `feedback-long-running-job` | all | Full-screen spinner that locks the app | Backgrounded job with determinate progress and delivery |
| `feedback-success-state` | all | Celebration modal that hides the result | Proportional feedback that lands the user on the result |
| `feedback-permission-denied` | all | Dead-end 403 | 'You need access' page with request flow |

## Progressive Disclosure (load on demand)

- **Full worked scenarios + 3 proven approaches + live demo pointers**: read `references/scenarios.md`
- **Underlying HCI principles for feedback**: read `references/principles.md`
- **Deep research notes & citations**: read `references/guide.md`

## Storybook

**If the repo has a Storybook** (a `.storybook/` directory): use it. Find the stories for the components you touch, check your change in each state there, and add or update stories for the states you add or change in the same commit. A layout or container component's stories render the real children the app puts in it, with fixture data, not stand-ins. For coverage work or components that cannot render in isolation, load `diptych-storybook`.

## Look Closely (component level)

A page screenshot is too small to show a control sitting 3px low or a label that wrapped. After building or changing a component, run `node <diptych-review>/scripts/component-lens.mjs --url <route or story iframe URL> --selector "<component>" --states default,hover,focus` at 390 and 1440 (`<diptych-review>` is the sibling skill's directory). Open each 2x crop, compare the component with its row peers and with the same component elsewhere, and fix what you see before reporting done. A component moved into a narrower container (a side panel, an inspector) is a new state: look at it again at that width, and check every scroll container for sideways overflow, not only the page.

**Reminder:** You will drift toward auto-dismissing error toasts, modal dialogs for every tiny action, and hover-only tooltips on mobile. Don't.
