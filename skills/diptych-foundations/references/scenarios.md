# Foundations & Interaction Psychology — Worked Scenarios (8)

Each scenario includes the problem, exact Don't vs Do patterns, 3 proven idioms with trade-offs, underlying principles, primary sources, and the live React/CSS demo path.

## Signifiers: making the primary action look clickable (`foundations-button-signifier`)
**Platform:** all | **Principles:** `signifier`, `affordance`, `von-restorff`, `fitts-law`, `gestalt-similarity`, `feedback`, `gulf-of-execution` | **Live demo:** `site/src/demos/foundations/foundations-button-signifier.tsx`

**Problem:** A record detail page has one key action ("Assign to me"). How do you make it obvious that it can be clicked, on desktop and on touch where there is no hover?

### ✕ Don't — Flat text 'link' that only reveals itself on hover
The action is gray 14px text, "Assign to me", with no container, no underline and the same color as surrounding metadata. On desktop it turns blue only on hover; on mobile it never changes and the tap target is the 18px-tall text line.
- ✕ No signifier: it looks like static metadata, so users don't perceive the affordance (Norman: signifiers, not affordances).
- ✕ Hover is the only cue, and touch screens have no hover, so mobile users get no cue at all.
- ✕ Gestalt similarity: it is styled like non-interactive text, so it is grouped with labels, not actions.
- ✕ Fitts's law: a short text-only hit area is slow and error-prone to tap.

### ✓ Do — Filled button with label, icon and pressed state
A filled button in the brand color with a person-plus icon and the label "Assign to me". It is at least 44px tall on touch, the cursor changes to a pointer on desktop, and it visibly depresses on press, then switches to a spinner and "Assigned".
- ✓ Shape, fill and label are static signifiers that work without hover, so the same design serves desktop and touch.
- ✓ Von Restorff: as the only filled button in the view, it reads as the primary action.
- ✓ Immediate pressed-state and result feedback closes the gulf of evaluation.
- ✓ The large hit area follows Fitts's law and the 44pt / 48dp touch-target guidance.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Filled (primary) button** | The single most important action in the view | Strongest signifier; overusing it dilutes emphasis (von Restorff). |
| **Outlined / secondary button** | Important but non-primary actions next to a primary | Clearly clickable with less visual weight; can look disabled if the contrast is too low. |
| **Underlined text link** | Navigation inline in prose or tables | Convention-backed (Jakob's law) and compact; weak for actions and needs padding to make a decent touch target. |

**Sources:** [Norman – Signifiers, not affordances](https://jnd.org/signifiers-not-affordances/) · [NN/g – Flat UI Elements Attract Less Attention and Cause Uncertainty](https://www.nngroup.com/articles/flat-ui-less-attention-cause-uncertainty/) · [WCAG 2.2 – Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)

---

## Mapping: where table filters live (`foundations-control-mapping`)
**Platform:** desktop | **Principles:** `mapping`, `recognition-over-recall`, `visibility-of-system-status`, `user-control-freedom`, `gulf-of-evaluation` | **Live demo:** `site/src/demos/foundations/foundations-control-mapping.tsx`

**Problem:** A team task table has columns Assignee, Status, Due date, Priority. Where should the filter controls go so it's obvious which control affects which column?

### ✕ Don't — Detached filter panel in a different order
A left sidebar holds filter dropdowns ordered Priority, Due date, Assignee, Status, opposite to the table's column order and far from the columns. Active filters show only as a small "(3)" badge on a collapsed sidebar toggle.
- ✕ Poor mapping: control order and position don't match the columns they affect (Norman's stovetop problem).
- ✕ Recall over recognition: users must remember which filters are active because the table shows no trace of them.
- ✕ Gulf of evaluation: the table changes with no visible explanation of why rows are missing.

### ✓ Do — Filter controls in column headers plus visible filter chips
Each column header has a filter icon that opens a popover for that column. Active filters appear as removable chips above the table ("Status: In review ×") and the filtered header icon is highlighted.
- ✓ Natural spatial mapping: each control sits on the thing it controls.
- ✓ Chips keep state visible (recognition over recall, visibility of system status).
- ✓ Each chip's × offers a one-step exit (user control and freedom).

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Column-header filters** | Data tables where filters map 1:1 to columns | Best mapping; cramped on mobile and hidden until the header is clicked. |
| **Filter bar with chips above the list** | Filters that don't map to visible columns, or card/list views | Highly visible and works on mobile; takes vertical space. |
| **Faceted sidebar** | Search-heavy catalogs with many facets and counts | Scales to many facets; weaker mapping, so it needs chips to show active state. |

**Sources:** [NN/g – 10 Usability Heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/) · [Norman – The Design of Everyday Things (2013)](https://en.wikipedia.org/wiki/The_Design_of_Everyday_Things)

---

## Feedback: what happens after 'Send invite' (`foundations-click-feedback`)
**Platform:** all | **Principles:** `feedback`, `visibility-of-system-status`, `doherty-threshold`, `gulf-of-evaluation`, `error-prevention`, `locus-of-attention`, `perceived-performance` | **Live demo:** `site/src/demos/foundations/foundations-click-feedback.tsx`

**Problem:** Inviting a teammate takes 1–3 seconds of server work. How should the UI respond so users know the action registered and succeeded?

### ✕ Don't — Silent button, delayed full refresh
Clicking "Send invite" causes no visible change for ~2 seconds; then the whole members list re-renders and the new person appears at an arbitrary position. Impatient users click again and send a duplicate invite.
- ✕ No acknowledgement within 0.1 s, so the click feels ignored (response-time limits; Tog's 50 ms rule).
- ✕ Above the Doherty threshold with no progress, so users re-click and cause duplicates (a slip the design invited).
- ✕ Gulf of evaluation: nothing says whether the email went out or to whom.

### ✓ Do — Instant pressed state, optimistic row, confirmable result
The button disables and shows an inline spinner at once. The invitee appears immediately at the top of the list as "Pending invite" with a subtle highlight, and a toast confirms "Invite sent to sam@acme.co · Undo". If the server fails, the row turns red with "Couldn't send — Retry".
- ✓ Feedback under 100 ms plus an optimistic update keeps the interaction under the Doherty threshold.
- ✓ Disabling the button while pending prevents duplicate-submit slips.
- ✓ The result appears where the user is looking (locus of attention) and failure is recoverable in place.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Optimistic UI with rollback** | High-success, fast, reversible actions (comments, invites, reactions) | Feels instant; needs clear visible rollback when the server rejects. |
| **In-button progress state** | Actions with a likely failure or a meaningful wait | Honest and simple; adds a perceptible wait. |
| **Progress indicator plus background job** | Long operations over ~10 s (bulk import) | Lets users keep working; needs a notification on completion and a place to check status. |

**Sources:** [NN/g – Response Times: The 3 Important Limits](https://www.nngroup.com/articles/response-times-3-important-limits/) · [Laws of UX – Doherty Threshold](https://lawsofux.com/doherty-threshold/) · [Tognazzini – First Principles of Interaction Design](https://asktog.com/atc/principles-of-interaction-design/)

---

## Hick's law: the 'Create new…' menu (`foundations-hicks-choice-list`)
**Platform:** desktop | **Principles:** `hicks-law`, `choice-overload`, `pareto-principle`, `progressive-disclosure`, `flexibility-efficiency`, `recognition-over-recall`, `spatial-memory` | **Live demo:** `site/src/demos/foundations/foundations-hicks-choice-list.tsx`

**Problem:** A workspace app can create 22 kinds of things (doc, task, board, form, sprint, automation…). How do you present the 'New' menu without slowing every user down?

### ✕ Don't — One flat alphabetical list of 22 items
Clicking "+ New" opens a single unsorted, alphabetical dropdown of 22 text-only items with equal weight: Automation, Board, Calendar, Dashboard, Doc, Form, … Wiki. There are no icons, groups or search.
- ✕ Hick's law: more equally weighted options means more decision time, and the 3–4 items people use daily are buried.
- ✕ Alphabetical order has no relation to the task (weak mapping and information scent).
- ✕ Choice overload pushes users into satisficing on the wrong item.

### ✓ Do — Frequent items first, grouped rest, and type-to-filter
The menu shows the 4 most common types (Doc, Task, Board, Form) as large icon tiles, then grouped sections (Planning, Data, Automation) in a scrollable list, with a search box at the top that filters as you type. A "Recently created" row adapts without reordering the fixed groups.
- ✓ A smaller first decision set cuts decision time, and grouping turns one big choice into two small ones.
- ✓ Pareto principle: the few frequent items are the fastest to reach.
- ✓ Type-to-filter serves experts (flexibility and efficiency) while groups give novices recognition.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Featured items plus grouped overflow** | A few items dominate usage | Fast for the common case; requires usage data to choose the featured items. |
| **Searchable command palette** | Large sets and keyboard-heavy sovereign apps | Scales without limit; relies on recall of names, so it needs good synonyms. |
| **Two-step categorized picker (template gallery)** | Rich items that benefit from preview | Great scent and preview; slower for repeat use. |

**Sources:** [Laws of UX – Hick's Law](https://lawsofux.com/hicks-law/) · [Laws of UX – Choice Overload](https://lawsofux.com/choice-overload/) · [NN/g – Progressive Disclosure](https://www.nngroup.com/articles/progressive-disclosure/)

---

## Serial position: ordering a mobile bottom bar (`foundations-serial-position-nav`)
**Platform:** mobile-web | **Principles:** `serial-position`, `spatial-memory`, `consistency-standards`, `recognition-over-recall`, `fitts-law`, `visible-navigation` | **Live demo:** `site/src/demos/foundations/foundations-serial-position-nav.tsx`

**Problem:** A team chat web app on phones has 5 top-level destinations: Home, Activity, Search, DMs, You. What order makes the key ones memorable and reachable?

### ✕ Don't — Arbitrary order with the key destination in the middle
The bottom bar reads Search, You, Home, Settings, Activity, with Home buried in the middle. The order differs from the desktop sidebar, and icons have no labels.
- ✕ Serial position: the middle items are the least remembered, and Home is the most important destination.
- ✕ Inconsistency with desktop breaks spatial memory across devices.
- ✕ Icon-only tabs force recall rather than recognition.

### ✓ Do — Anchor ends with the most important items, labeled
The labeled bar reads Home · DMs · Activity · Search · You. Home is first (primacy) and the personal "You" is last (recency), in the same order as the desktop sidebar, with Activity carrying an unread badge.
- ✓ Primacy and recency place the two anchor destinations where memory is strongest.
- ✓ One order across platforms supports spatial memory and consistency.
- ✓ Labels add recognition; the thumb zone makes all five reachable (Fitts).

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Bottom tab bar (3–5 items)** | Peer top-level destinations on mobile | Visible and reachable; limited to ~5 slots. |
| **Sidebar with primary items at top and account at bottom** | Desktop sovereign apps | Scales to many items; the middle of a long list fades (serial position). |
| **Tab bar plus 'More'** | More than 5 destinations | Keeps the top 4 visible; items under More lose discoverability. |

**Sources:** [Laws of UX – Serial Position Effect](https://lawsofux.com/serial-position-effect/) · [Wikipedia – Serial-position effect](https://en.wikipedia.org/wiki/Serial-position_effect)

---

## Von Restorff: one primary CTA in a toolbar (`foundations-von-restorff-cta`)
**Platform:** desktop | **Principles:** `von-restorff`, `gestalt-focal-point`, `minimalist-design`, `progressive-disclosure`, `hicks-law`, `color-not-sole-cue` | **Live demo:** `site/src/demos/foundations/foundations-von-restorff-cta.tsx`

**Problem:** A document header has Share, Export, Duplicate, Move, Version history and Publish. How do you make Publish, the action that matters, stand out without shouting?

### ✕ Don't — Every action is a bright filled button
Six filled buttons in six different saturated colors sit in a row, all the same size. Publish is purple between a green Export and an orange Duplicate.
- ✕ When everything is emphasized, nothing is: the isolation effect needs a single difference.
- ✕ Many competing focal points increase decision time (Hick's law) and visual noise (minimalist design).
- ✕ Color-only differences fail for color-blind users.

### ✓ Do — One filled primary, quiet secondaries, overflow for rare actions
Publish is the only filled button, at the far right. Share is an outlined button beside it. Export, Duplicate, Move and Version history sit under a "⋯" overflow menu.
- ✓ The single filled element is isolated, so it is noticed and remembered (von Restorff).
- ✓ Progressive disclosure moves rare actions to overflow and cuts noise.
- ✓ The right edge is the end of the scan path and a conventional spot for the primary action (Jakob's law, serial position).

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Primary / secondary / tertiary button hierarchy** | Any view with multiple actions | Clear priority; needs design-system discipline to keep one primary. |
| **Split button (primary plus dropdown of variants)** | A primary action with variants (Publish / Schedule) | Compact; the dropdown half is a smaller target. |
| **Overflow menu for rare actions** | Infrequent actions | Reduces clutter; hidden actions lose discoverability. |

**Sources:** [Laws of UX – Von Restorff Effect](https://lawsofux.com/von-restorff-effect/) · [NN/g – 10 Usability Heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/)

---

## Gestalt proximity: which label belongs to which field? (`foundations-proximity-form-labels`)
**Platform:** all | **Principles:** `gestalt-proximity`, `gestalt-common-region`, `cognitive-load`, `chunking`, `gestalt-continuity` | **Live demo:** `site/src/demos/foundations/foundations-proximity-form-labels.tsx`

**Problem:** A profile form stacks fields vertically. How should labels, help text and fields be spaced so grouping is unambiguous?

### ✕ Don't — Equal spacing everywhere
Every label, input and help line is separated by the same 16px gap. The help text "Visible to your team" sits exactly between the Display name input and the Email label, so it's unclear which field it describes.
- ✕ Proximity gives no grouping cue, so users must read and reason to pair labels with fields (extraneous cognitive load).
- ✕ Ambiguous help text leads to mistakes (a wrong mental model of who sees what).
- ✕ Scanning a long form gets slower.

### ✓ Do — Tight within groups, loose between groups
Each label sits 4–6px above its input and help text 4px below it; field groups are separated by 24–32px. Related fields (first and last name) share a row, and sections sit in cards with headings.
- ✓ Proximity binds each label, input and help line into a single unit.
- ✓ Common region (cards) groups sections more strongly than spacing alone.
- ✓ Clear grouping cuts cognitive load and form errors.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Top-aligned labels with spacing hierarchy** | Most forms, especially on mobile | Fastest to scan and works on narrow screens; adds height. |
| **Sectioned cards (common region)** | Long forms with distinct topics | Strong grouping; too many boxes adds visual noise. |
| **Left-aligned labels in two columns** | Dense desktop admin forms where labels need comparing | Compact and comparable; slower to scan and breaks on mobile. |

**Sources:** [Laws of UX – Law of Proximity](https://lawsofux.com/law-of-proximity/) · [Laws of UX – Law of Common Region](https://lawsofux.com/law-of-common-region/) · [IxDF – Gestalt Principles](https://www.interaction-design.org/literature/topics/gestalt-principles)

---

## Forgiveness: deleting a shared item (`foundations-undo-vs-confirm`)
**Platform:** all | **Principles:** `forgiveness`, `undo-over-confirm`, `easy-reversal`, `error-prevention`, `slips-vs-mistakes`, `forcing-functions`, `protect-users-work`, `excise` | **Live demo:** `site/src/demos/foundations/foundations-undo-vs-confirm.tsx`

**Problem:** Users delete tasks dozens of times a day, but deleting a task also removes it for every collaborator. How do you prevent costly slips without nagging?

### ✕ Don't — 'Are you sure?' modal on every delete, then permanent loss
Each delete opens a modal reading "Are you sure you want to delete this item? This cannot be undone. [Cancel] [OK]", with OK focused by default. After OK the task is gone for everyone with no trash or restore.
- ✕ Habituation: after a few repetitions users click OK on autopilot, so the confirmation stops preventing slips (Raskin).
- ✕ Excise: an extra click and a context switch on every routine delete.
- ✕ No reversal: one capture slip destroys a teammate's work (protect users' work).

### ✓ Do — Immediate soft delete with undo, plus a strong guard for bulk deletes
Deleting removes the task at once and shows a toast: "Task deleted for everyone · Undo" for 8 seconds; deleted items stay in Trash for 30 days. Bulk-deleting more than 20 items or deleting a whole project asks the user to type the project name first.
- ✓ Undo beats confirmation for frequent, reversible actions (safe exploration, user control).
- ✓ The toast states the multi-user consequence, closing the gulf of evaluation.
- ✓ A forcing function (typing the name) is reserved for rare, high-cost actions, where it still prompts thought.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Undo toast plus soft delete** | Frequent, reversible actions | Frictionless; needs backend support for restore and a visible Trash. |
| **Typed confirmation (lock-out)** | Rare, irreversible, high-blast-radius actions | Hard to slip past; too heavy for routine actions. |
| **Version history / restore point** | Content edits in collaborative docs | Recovers from anything, including others' edits; less discoverable than undo. |

**Sources:** [Shneiderman – Eight Golden Rules](https://www.cs.umd.edu/users/ben/goldenrules.html) · [NN/g – Preventing User Errors: Avoiding Unconscious Slips](https://www.nngroup.com/articles/slips/) · [Raskin Center – Core principles of humane interface design](https://www.raskincenter.org/rchi/core-principles)

---
