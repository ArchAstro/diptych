---
name: diptych-onboarding
description: Apply Diptych onboarding, first run & feature discovery standards (18 Bad vs Good scenarios). Use when designing sign-up and first-run flows, welcome screens, setup questions and wizards, permission requests, first-run empty states, onboarding checklists, product tours, coach marks and tips, feature announcements and what's-new, invited-user and developer first runs, AI assistant first screens, or deciding how to measure activation. Not for form field mechanics such as labels and validation (use diptych-forms), general empty/loading/error states (use diptych-data), or dialog and tooltip mechanics alone (use diptych-feedback).
---

You are applying Diptych's **Onboarding, First Run & Feature Discovery** standards.

## Core Rules (non-negotiable)

1. Test the first run with no onboarding first. A tour is evidence of a UI problem; people who skip tutorials do as well as people who read them.
2. Value before the ask: sort every step before first value into needed now, later or never. Accounts, permissions, invites, profile and payment wait for the step that needs them.
3. Guidance is pulled, not pushed: trigger it from what the person is doing. Nothing instructional fires on app open, page load or straight after login.
4. One guidance surface at a time. Never stack a welcome modal, a tour, a what's-new card and a chat greeting; only a legally required consent may interrupt first load.
5. Tours are started by the user, aim for 1 step and never exceed 3, stay on one screen, and are replayable from Help. Ending one early is not final.
6. Every first-run empty screen says what will appear there and offers one primary action, plus a template, an import or clearly labelled, removable sample data.
7. Ask only questions whose answers visibly change the next screen. Say why you ask, preselect the recommended option, keep answers editable.
8. Checklists hold at most 5 items, tick from real product events (never from clicks on the list), credit only steps that are really done, and can be collapsed, hidden and reopened.
9. Ask for a permission when its feature is first used, after one benefit sentence; a no to your own ask never fires the system prompt, and a denial leaves a working product.
10. Progress must not discourage: easy steps first, no 'Step 1 of 12', save at every step and resume where the person left off.
11. Every hint is a record with rules: eligibility from behaviour, one at a time, a cooldown, a view cap, an end date, cancelled once the feature is used or the hint dismissed, state stored per person across devices.
12. A tour step with buttons is a named dialog (headline + 'step 2 of 3'), not `role="tooltip"`: focus is managed, Escape exits, nothing auto-advances, and a step whose target is missing or cannot fit is skipped.
13. Invited people skip setup: show who invited them, sign in once, land in the thing they were invited to. Developers get a working test key inlined in a runnable snippet on the first screen.
14. Size an announcement to the change (label → tip → banner → modal), never interrupt a task with it, give declines a neutral label of equal weight, and keep upgrade prompts out of teaching surfaces.
15. Measure activation (an event that predicts retention) against a holdout that sees no tours or tips. Tour and checklist completion are diagnostics, not goals.

## Don't → Do Quick Reference (18 scenarios)

| Scenario ID | Platform | ✕ Don't | ✓ Do |
|---|---|---|---|
| `onboard-intro-carousel` | ios | Five-slide feature tour before the app | Straight into a first task, with one hint in context |
| `onboard-login-wall` | mobile-web | Sign-up wall before anything is visible | Use it as a guest; save prompt after the first contribution |
| `onboard-permission-timing` | ios | System prompts in a row at first launch | Ask when a reminder is first set, after one benefit line |
| `onboard-web-push-prompt` | desktop | Browser prompt on page load | Site's own ask after a real action, then the browser prompt |
| `onboard-setup-questions` | all | Four questions, then the same empty dashboard for everyone | One goal question that visibly builds the first project |
| `onboard-progress` | all | 'Step 1 of 12' and a bar at 8% | Short named steps, done ones credited, leave and resume |
| `onboard-first-project` | desktop | Blank table with 'No issues yet' | Three ways to start: template, import, sample data |
| `onboard-auto-tour` | desktop | Seven-step tour that starts by itself | No automatic tour; the page leads, the tour is one click away |
| `onboard-first-load-stack` | desktop | Welcome modal, cookie banner, what's new and chat greeting together | One surface now; the rest wait where people look for them |
| `onboard-checklist` | desktop | Nine items ticked by clicking, impossible to hide | Five items ticked by real events, collapsible, reopenable |
| `onboard-tip-rules` | all | Same tip every session, for everyone, on every device | Eligibility, cooldown, view cap, cancelled on use, synced dismissal |
| `onboard-tour-step-dialog` | desktop | Tour card marked as a tooltip that advances on a timer | Named dialog with step count, managed focus, Escape, no timer |
| `onboard-tour-target-missing` | mobile-web | Spotlight points at nothing; the card is cut off | Check each step; skip or swap it; never render what cannot fit |
| `onboard-invited-user` | desktop | The invitee gets the workspace creator's setup | Who invited you, one sign-in, straight to the shared project |
| `onboard-dev-first-call` | desktop | Company details and a plan before any key | A test key on the first screen, inlined in a runnable snippet |
| `onboard-ai-first-prompt` | all | Empty box under 'Ask me anything' | Broad examples, a plain limits line, follow-ups |
| `onboard-feature-announcement` | desktop | Full-screen modal in the middle of someone's work | A 'New' label where the feature lives, one tip at first use |
| `onboard-check-inbox` | all | 'We sent you a link' and nothing to do | Code entry on the same screen, inbox shortcuts, resend, change email |

## Progressive Disclosure (load on demand)

- **Full worked scenarios + 3 proven approaches + live demo pointers**: read `references/scenarios.md`
- **Underlying HCI principles for onboarding**: read `references/principles.md`
- **Deep research notes & citations**: read `references/guide.md`

## Storybook

**If the repo has a Storybook** (a `.storybook/` directory): use it. Find the stories for the components you touch, check your change in each state there, and add or update stories for the states you add or change in the same commit. A layout or container component's stories render the real children the app puts in it, with fixture data, not stand-ins. For coverage work or components that cannot render in isolation, load `diptych-storybook`.

## Look Closely (component level)

A page screenshot is too small to show a control sitting 3px low or a label that wrapped. After building or changing a component, run `node <diptych-review>/scripts/component-lens.mjs --url <route or story iframe URL> --selector "<component>" --states default,hover,focus` at 390 and 1440 (`<diptych-review>` is the sibling skill's directory). Open each 2x crop, compare the component with its row peers and with the same component elsewhere, and fix what you see before reporting done. A component moved into a narrower container (a side panel, an inspector) is a new state: look at it again at that width, and check every scroll container for sideways overflow, not only the page.

**Reminder:** You will drift toward a welcome carousel, a sign-up wall, permission prompts at launch, an auto-starting tooltip tour and a 'No data yet' first screen. Don't.
