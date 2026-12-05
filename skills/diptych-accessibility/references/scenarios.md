# Accessibility, WCAG 2.2, ARIA & Focus — Worked Scenarios (8)

Each scenario includes the problem, exact Don't vs Do patterns, 3 proven idioms with trade-offs, underlying principles, primary sources, and the live React/CSS demo path.

## Modal dialog focus management (`a11y-dialog-focus`)
**Platform:** desktop | **Principles:** `user-control-freedom`, `consistency-standards`, `visibility-of-system-status` | **Live demo:** `site/src/demos/accessibility/a11y-dialog-focus.tsx`

**Problem:** Clicking 'Delete project' opens a confirmation modal. How should keyboard focus behave?

### ✕ Don't — Div overlay with no focus handling
A styled div overlay appears, but focus stays on the 'Delete project' button behind it. Pressing Tab walks through the page links underneath the dim backdrop, with a visible focus counter showing 14 tabs before reaching the modal. Esc does nothing. After clicking Cancel, focus jumps to the top of the page. The ✕ is a div with no name.
- ✕ Keyboard and screen-reader users don't know the dialog opened.
- ✕ Tab escaping to inert background content breaks the modal contract.
- ✕ Losing focus on close forces users to re-navigate the entire page.

### ✓ Do — APG dialog: focus in, trapped, Esc, return
A native <dialog> opened with showModal(), with role semantics, aria-labelledby pointing to 'Delete “Atlas”?', and the background inert. Initial focus lands on Cancel (the least destructive action). Tab and Shift+Tab cycle Cancel → Delete → Close ✕ (aria-label 'Close'). Esc closes. On close, focus returns to the 'Delete project' trigger. An on-screen key log shows each step.
- ✓ Moving focus inside announces the dialog and its title.
- ✓ Containment matches the visual modality, and Esc gives a universal exit.
- ✓ Returning focus preserves the user's place (APG).

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Native <dialog> + showModal()** | Most modals in modern browsers | Top layer, inert, and Esc for free. Still add a label and verify focus return. |
| **Headless library (Radix Dialog, React Aria)** | Design systems needing animation and portal control | Battle-tested a11y. Dependency weight. |
| **alertdialog for destructive confirms** | Urgent confirmations requiring a response | Announces urgency. Don't overuse for routine dialogs. |

**Sources:** [WAI-ARIA APG — Dialog (Modal) Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) · [MDN — <dialog>](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/dialog) · [MDN — inert](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/inert)

---

## Visible focus indicator (`a11y-focus-visible`)
**Platform:** desktop | **Principles:** `visibility-of-system-status`, `feedback`, `universal-usability` | **Live demo:** `site/src/demos/accessibility/a11y-focus-visible.tsx`

**Problem:** A designer dislikes the browser's default focus ring on buttons and links. What should replace it?

### ✕ Don't — outline: none, nothing instead
Global CSS *:focus { outline: none }. Tabbing through a toolbar, sidebar, and form shows no indication of where focus is. The mock asks the user to press Tab 5 times and guess which element is focused, then reveals the answer.
- ✕ Keyboard users can't see where they are (WCAG 2.4.7 failure).
- ✕ It is one of the most common keyboard accessibility failures on the web.
- ✕ It also hurts power users who navigate with the keyboard.

### ✓ Do — :focus-visible 2px ring with offset
Mouse clicks show no ring. Keyboard focus shows outline: 2px solid var(--focus) with outline-offset: 2px, following each element's border-radius, at ≥ 3:1 against both the component and the page. A forced-colors fallback uses Highlight. A sticky header doesn't cover focused items because scroll-padding-top equals the header height.
- ✓ :focus-visible shows rings for keyboard users without bothering mouse users.
- ✓ A 2px perimeter at 3:1 change meets WCAG 2.4.13 Focus Appearance.
- ✓ scroll-padding prevents 2.4.11 Focus Not Obscured failures.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Outline ring with offset** | Default for all interactive elements | Robust in forced-colors mode. Can be clipped by overflow: hidden parents. |
| **Double ring (inner bg + outer color via box-shadow)** | Controls over varied or image backgrounds | Visible everywhere. box-shadow disappears in forced-colors mode, so add a fallback. |
| **Background/underline change + ring for composite items** | Menus, list options, tabs (roving focus) | Integrated look. Must still meet 3:1 change. |

**Sources:** [WCAG 2.2 — Understanding 2.4.13 Focus Appearance](https://www.w3.org/WAI/WCAG22/Understanding/focus-appearance.html) · [WCAG 2.2 — Understanding 2.4.11 Focus Not Obscured (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html) · [Sara Soueidan — Designing accessible focus indicators](https://www.sarasoueidan.com/blog/focus-indicators/) · [MDN — :focus-visible](https://developer.mozilla.org/en-US/docs/Web/CSS/:focus-visible)

---

## Status conveyed by color alone (`a11y-color-only-status`)
**Platform:** all | **Principles:** `visibility-of-system-status`, `recognition-over-recall`, `universal-usability`, `color-not-sole-cue` | **Live demo:** `site/src/demos/accessibility/a11y-color-only-status.tsx`

**Problem:** A deployments list shows each build as passed, failed, or running. How do you show status?

### ✕ Don't — Red and green dots
Each row has an 8px colored dot: green for passed, red for failed, and amber for running. No text or icon. A 'simulate deuteranopia' toggle filters the mock, and the red and green dots become indistinguishable brownish-olive.
- ✕ About 8% of men have color-vision deficiency, mostly red–green (WCAG 1.4.1).
- ✕ Screen readers get no status at all.
- ✕ Small dots under 3:1 against the background also fail non-text contrast.

### ✓ Do — Icon shape + word + color
Each status is a pill with a distinct icon shape and a text label: ✓ Passed (green tint), ✕ Failed (red tint, bold), and a spinning ◌ Running (blue, static under reduced motion). The simulated deuteranopia filter still leaves every status distinguishable by shape and word. A filter bar lets users show only Failed.
- ✓ Redundant coding (shape plus text plus color) survives every vision type and grayscale.
- ✓ Text gives screen readers the status.
- ✓ Failed is emphasized beyond color with bold weight and sort priority.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Icon + text label pills** | Lists and tables with a few states | Clearest. Takes more horizontal space. |
| **Shape-coded icons with accessible names (tooltip + aria-label)** | Very dense views (CI matrices) | Compact. Shape vocabulary must be learned. |
| **Patterns or dash styles in charts** | Data visualization series | Works in print and grayscale. Can add visual noise. |

**Sources:** [WCAG 2.2 — Understanding 1.4.1 Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html) · [WCAG 2.2 — Understanding 1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html)

---

## Icon-only buttons need accessible names (`a11y-icon-button-names`)
**Platform:** all | **Principles:** `recognition-over-recall`, `consistency-standards`, `universal-usability` | **Live demo:** `site/src/demos/accessibility/a11y-icon-button-names.tsx`

**Problem:** A comment card has icon buttons for edit (pencil), delete (trash), and more (⋯). What does a screen reader announce?

### ✕ Don't — Unlabeled icon buttons (or div clickables)
The icons are <div onclick> elements wrapping SVGs. A simulated screen-reader transcript panel reads: 'clickable, image, clickable, image, clickable'. They are not focusable by Tab. One uses a title attribute only.
- ✕ No role or name means the controls are invisible or meaningless to assistive tech (WCAG 4.1.2, 1.1.1).
- ✕ Divs aren't keyboard operable (2.1.1).
- ✕ title is unreliable and not exposed on touch.

### ✓ Do — <button> + aria-label + visible tooltip
Each is a <button type=button> with aria-label='Edit comment', 'Delete comment', and 'More actions' (the latter with aria-haspopup='menu' and aria-expanded). The SVGs are aria-hidden. Hover and focus show a tooltip with the same text. The transcript panel reads 'Edit comment, button', and so on.
- ✓ Native buttons give role, focus, and keyboard activation for free.
- ✓ Specific names ('Delete comment', not 'Delete') give context in a list of many cards.
- ✓ The visible tooltip text matches the accessible name (2.5.3 Label in Name) for voice control.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **aria-label on <button>** | Icon-only buttons | Simple. The name is hidden from sighted users unless there's a tooltip. |
| **Visually hidden text inside button** | Translatable content, CMS-driven labels | Gets translated by browser tools. Needs a utility class. |
| **Visible text label** | Primary or ambiguous actions | Best for everyone. Takes space. |

**Sources:** [WCAG 2.2 — Understanding 4.1.2 Name, Role, Value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) · [WCAG 2.2 — Understanding 2.5.3 Label in Name](https://www.w3.org/WAI/WCAG22/Understanding/label-in-name.html) · [Heydon Pickering — Inclusive Components](https://inclusive-components.design/)

---

## Low-contrast secondary text and placeholders (`a11y-text-contrast`)
**Platform:** all | **Principles:** `aesthetic-usability`, `recognition-over-recall`, `universal-usability` | **Live demo:** `site/src/demos/accessibility/a11y-text-contrast.tsx`

**Problem:** A sign-in form and a settings list use light grey for hints, placeholders, and secondary text. Is it readable?

### ✕ Don't — #aaa on white, placeholder as label
Field labels exist only as #aaa placeholder text (2.3:1), which disappears on typing. Helper text is #bbb at 12px. Input borders are #e5e5e5 (1.2:1), so empty fields are nearly invisible. A live contrast meter beside each element shows FAIL with its ratio.
- ✕ Text below 4.5:1 fails WCAG 1.4.3. Low contrast is the most common failure on the web (WebAIM Million).
- ✕ Placeholder-as-label vanishes on input and gets mistaken for a filled value.
- ✕ Input boundaries under 3:1 fail 1.4.11, so users can't find the fields.

### ✓ Do — Visible labels, ≥4.5:1 text, ≥3:1 borders
Persistent labels above the fields in ink (14:1). Helper text in muted grey at ≥ 4.5:1 and 13px+. Placeholders show only example formats at ≥ 4.5:1. Input borders at 3.2:1. The contrast meters show PASS with ratios and APCA Lc values.
- ✓ Meeting 4.5:1 for text and 3:1 for component boundaries ensures legibility in sunlight and for low vision.
- ✓ Persistent labels support memory and error recovery.
- ✓ Hierarchy is still achievable within the passing range (muted ≠ illegible).

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Token-level contrast guarantees (e.g. Radix steps 11/12 on 1/2)** | Design systems | Correct by construction. Less freedom for one-off greys. |
| **APCA-tuned text levels** | Dark mode and perceptual fine-tuning | More accurate perception. Not yet a legal standard, so also check WCAG 2. |
| **User contrast preference (prefers-contrast: more)** | Apps with dense muted UI | Adapts to user needs. Requires a second token mapping. |

**Sources:** [WCAG 2.2 — Understanding 1.4.3 Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) · [WCAG 2.2 — Understanding 1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) · [WebAIM Million](https://webaim.org/projects/million/) · [APCA in a Nutshell](https://git.apcacontrast.com/documentation/APCA_in_a_Nutshell.html)

---

## Respecting reduced motion (`a11y-reduced-motion`)
**Platform:** all | **Principles:** `user-control-freedom`, `aesthetic-usability`, `universal-usability` | **Live demo:** `site/src/demos/accessibility/a11y-reduced-motion.tsx`

**Problem:** A project dashboard uses a parallax header, cards that fly in on scroll, and a zooming page transition. What about users with vestibular disorders?

### ✕ Don't — Motion ignores the OS setting
With 'Reduce motion' enabled (simulated toggle), the header still parallaxes at 0.5× scroll speed, cards still slide in 80px with a bounce, and route changes still zoom from 0.8 to 1 over 600ms. An auto-playing looping background video has no pause control.
- ✕ Large-area movement, zoom, and parallax can trigger dizziness and nausea (WCAG 2.3.3).
- ✕ Ignoring an explicit OS preference disrespects user control.
- ✕ Auto-playing motion over 5s without pause fails 2.2.2.

### ✓ Do — prefers-reduced-motion: fades, not flights
Motion is authored inside @media (prefers-reduced-motion: no-preference). With reduce on, the header is static, cards appear with a 150ms opacity fade only, the route transition is a crossfade, and the background video shows a poster frame with a play button. State feedback (pressed, toggled, toasts) is still present.
- ✓ Replacing movement with opacity keeps the feedback without vestibular triggers.
- ✓ An opt-in motion pattern makes reduced motion the safe default.
- ✓ User-initiated playback restores control.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **CSS no-preference opt-in** | All CSS animations and transitions | Safe default. Must remember to wrap each motion rule. |
| **JS hook (matchMedia / useReducedMotion)** | JS-driven animations (Framer Motion, GSAP) | Fine-grained control. Must subscribe to changes. |
| **In-app motion setting (System / Reduced / Full)** | Motion-heavy products | Respects people who don't know the OS setting. One more preference to maintain. |

**Sources:** [WCAG 2.2 — Understanding 2.3.3 Animation from Interactions](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html) · [MDN — prefers-reduced-motion](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion) · [Emil Kowalski — Great animations](https://emilkowal.ski/ui/great-animations)

---

## Accessible form error messages (`a11y-form-errors`)
**Platform:** all | **Principles:** `error-prevention`, `visibility-of-system-status`, `feedback`, `universal-usability`, `color-not-sole-cue`, `error-recovery` | **Live demo:** `site/src/demos/accessibility/a11y-form-errors.tsx`

**Problem:** A 'Create workspace' form fails validation on submit (workspace URL taken, invalid email). How are errors communicated?

### ✕ Don't — Red borders only
On submit, invalid fields get a red border and nothing else. No message text, no icon, and focus stays on the Submit button. The screen-reader transcript panel announces nothing. A grayscale toggle shows the red borders look identical to normal ones.
- ✕ Color-only error indication fails 1.4.1, and there's no text description (3.3.1).
- ✕ No guidance on how to fix it (3.3.3).
- ✕ Screen-reader users don't know submission failed.

### ✓ Do — Error summary + inline messages linked to fields
On submit, focus moves to an error summary at the top ('There are 2 problems' with links to each field). Each invalid field has aria-invalid=true, an ⚠ icon, and a message below ('That URL is taken. Try acme-design.') linked via aria-describedby. Messages update on blur after correction. The transcript panel shows the announcement.
- ✓ Text plus icon plus color identifies errors for everyone.
- ✓ Specific fix suggestions reduce retries.
- ✓ Programmatic association makes errors announced in context.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Error summary + inline (GOV.UK pattern)** | Multi-field forms submitted at once | Most robust. More UI to build. |
| **Inline validation on blur** | Fields with checkable formats (email, URL availability) | Early feedback. Don't validate on every keystroke or before the user finishes. |
| **Focus first invalid field + live region** | Short forms (1–3 fields) | Simple. No overview of multiple errors. |

**Sources:** [GOV.UK Design System — Error summary](https://design-system.service.gov.uk/components/error-summary/) · [WCAG 2.2 — Understanding 3.3.1 Error Identification](https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html) · [WCAG 2.2 — Understanding 3.3.3 Error Suggestion](https://www.w3.org/WAI/WCAG22/Understanding/error-suggestion.html)

---

## Custom dropdown / combobox keyboard support (`a11y-custom-select`)
**Platform:** desktop | **Principles:** `consistency-standards`, `recognition-over-recall`, `universal-usability` | **Live demo:** `site/src/demos/accessibility/a11y-custom-select.tsx`

**Problem:** An 'Assignee' picker with avatar rows and search replaces a native select. How must it behave for keyboard and screen readers?

### ✕ Don't — Div soup dropdown
A div shows the current value. Clicking reveals a div list of avatars and names. It isn't reachable by Tab, arrow keys do nothing, Esc doesn't close it, and typing doesn't filter. The transcript panel reads 'group' and the visible text only. The selected state is shown with background color alone.
- ✕ Not keyboard operable (2.1.1), with no role or state (4.1.2).
- ✕ Screen-reader users can't tell it's a picker or what's selected.
- ✕ Color-only selection fails 1.4.1.

### ✓ Do — APG combobox with listbox
A text input with role=combobox, aria-expanded, and aria-controls opens a role=listbox of role=option rows (avatar plus name, aria-selected, ✓ icon on the selected one). Down opens and moves, Up moves, Enter selects, and Esc closes (a second Esc clears). Typing filters, and a polite live region announces '3 results'. Focus stays in the input via aria-activedescendant. A keyboard legend sits under the mock.
- ✓ Following APG keyboard conventions matches user expectations.
- ✓ Role, state, and active-descendant expose everything to assistive tech.
- ✓ The checkmark plus aria-selected conveys selection beyond color.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Native <select>** | < ~15 static text options | Fully accessible and mobile-native. Can't show avatars or search. |
| **APG combobox (or React Aria / Radix / Downshift)** | Searchable or rich option lists | Rich UI. Complex to get right, so prefer a vetted library. |
| **Menu button (role=menu)** | Choosing an action, not a form value | Right semantics for actions. Wrong for form values. |

**Sources:** [WAI-ARIA APG — Combobox Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/) · [WAI-ARIA APG — Menu Button Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/) · [WAI-ARIA APG — Read Me First (no ARIA is better than bad ARIA)](https://www.w3.org/WAI/ARIA/apg/practices/read-me-first/)

---
