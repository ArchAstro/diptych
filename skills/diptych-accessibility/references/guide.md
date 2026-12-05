# 09 — Accessibility (WCAG 2.2, WAI-ARIA APG, practical patterns)

Accessibility for complex multi-user web apps (dashboards, editors, collaboration tools). Focuses on what designers decide, with enough implementation detail to build mocks correctly. Sources are inline, with the full list at the end.

---

## 0. TL;DR

1. **Native HTML first.** `<button>`, `<a href>`, `<label>`, `<select>`, `<dialog>`, `<details>`. "No ARIA is better than bad ARIA" ([APG: Read me first](https://www.w3.org/WAI/ARIA/apg/practices/read-me-first/)). WebAIM found home pages *with* ARIA averaged more detected errors than those without ([WebAIM Million](https://webaim.org/projects/million/)).
2. **Keyboard:** everything operable by keyboard (2.1.1), in a logical order (2.4.3), with a **visible focus** indicator (2.4.7) that isn't hidden behind sticky UI (2.4.11 Focus Not Obscured, new in 2.2).
3. **Contrast:** 4.5:1 for text, 3:1 for large text, and 3:1 for UI component boundaries, states, and focus rings (1.4.3 / 1.4.11).
4. **Color is never the only signal** (1.4.1). Pair it with an icon, text, pattern, or position.
5. **Every control has an accessible name** that matches or contains its visible label (4.1.2, 2.5.3 Label in Name).
6. **Dialogs:**
   - Focus moves in.
   - Tab is trapped.
   - Esc closes.
   - Focus returns to the trigger.
   - Uses `role=dialog` + `aria-modal` + `aria-labelledby`. The native `<dialog>.showModal()` does most of this.
7. **Status messages** (toasts, "Saved", errors, live collaborator events) are announced via live regions without moving focus (4.1.3).
8. **Targets ≥ 24×24px** (2.5.8, new in 2.2).
9. **Respect `prefers-reduced-motion`** and other user preferences (contrast, transparency, color scheme, text size).
10. **Test:**
    - Keyboard only.
    - VoiceOver (macOS/iOS).
    - NVDA (Windows).
    - TalkBack.
    - 200%/400% zoom.
    - axe/Lighthouse. Automated tools catch only about 30–40% of issues.

---

## 1. WCAG 2.2: what changed (Oct 2023)
New success criteria ([What's new in WCAG 2.2](https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/)):
| SC | Level | Requirement |
|---|---|---|
| 2.4.11 Focus Not Obscured (Minimum) | AA | Focused element not *entirely* hidden by author content (sticky headers or footers, cookie banners, chat widgets). Fix: `scroll-padding-block: <sticky height>` ([Understanding](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html)) |
| 2.4.12 Focus Not Obscured (Enhanced) | AAA | No part hidden |
| 2.4.13 Focus Appearance | AAA | Indicator area ≥ a **2 CSS px thick perimeter** of the component, with **≥ 3:1 contrast between focused and unfocused pixels** ([Understanding](https://www.w3.org/WAI/WCAG22/Understanding/focus-appearance.html)) |
| 2.5.7 Dragging Movements | AA | Every drag (kanban, reorder, sliders, resize) has a single-pointer alternative (buttons, menu "Move to…") |
| 2.5.8 Target Size (Minimum) | AA | ≥ 24×24 CSS px, or 24px spacing circles. Exceptions: inline, equivalent, UA default, essential ([Understanding](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)) |
| 3.2.6 Consistent Help | A | Help mechanisms (chat, contact, FAQ) in the same relative place across pages |
| 3.3.7 Redundant Entry | A | Don't make users re-type information they already gave in the same process (autofill it, or offer "same as billing") |
| 3.3.8 Accessible Authentication (Minimum) | AA | No cognitive function test (memorize, transcribe, puzzle) to log in unless there is an alternative. **Allow paste and password managers.** Passkeys and magic links are OK |
| 3.3.9 Accessible Authentication (Enhanced) | AAA | No object or image recognition either |
| *Removed:* 4.1.1 Parsing | — | obsolete |

---

## 2. Perceivable

### 2.1 Contrast (1.4.3, 1.4.6, 1.4.11)
- **Text:** 4.5:1. **Large text** (≥ 18pt/24px regular, or ≥ 14pt/18.66px bold): 3:1. AAA is 7:1 / 4.5:1 ([1.4.3](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)).
- **Non-text (1.4.11): 3:1** against adjacent colors, with no rounding ([1.4.11](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html)). It applies to:
  - Input borders (the identifying boundary when there is no fill).
  - Checkbox and radio outlines, toggle tracks *and* thumbs.
  - Focus indicators.
  - Icon-only buttons.
  - Chart lines, segments, and data points needed to understand them.
  - Selected-state indicators (e.g. a selected tab underline vs unselected).
- **Placeholders** are text and must meet 4.5:1 if they convey information. Better: never put the label in the placeholder.
- **Disabled controls are exempt.** That's why "disabled-looking" enabled controls are a trap.
- **Links within text:** distinguish from body text by an underline (best), or by ≥ 3:1 contrast with the surrounding text *plus* a non-color cue on hover and focus ([G183 technique](https://www.w3.org/WAI/WCAG22/Techniques/general/G183)).
- **Text over images:** use a scrim or gradient overlay and test against the worst-case region.
- **APCA as a perceptual cross-check** (dark mode especially): body ≥ Lc 75 (prefer 90), placeholder and disabled ≥ Lc 30 ([APCA](https://git.apcacontrast.com/documentation/APCA_in_a_Nutshell.html)).

### 2.2 Use of color (1.4.1)
- Status (error, success, warning, online/offline presence), required fields, chart series, diff added/removed, and link vs text **must not rely on color alone** ([1.4.1](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html)).
- Pair the color with:
  - An icon shape (✓ ✕ ⚠ ●).
  - A text label ("Failed").
  - A pattern or dash style in charts.
  - Position or weight.
- **Color-vision deficiency:** about 8% of men and 0.5% of women, mostly red–green (deuteranomaly is the most common). Red/green status pairs are the classic failure. Use blue/orange, or add shapes.
- **Presence avatars:** a green dot vs a grey dot fails. Add a ring style or an icon (a filled vs hollow dot is shape) plus a tooltip or text in lists.

### 2.3 Text and reflow
- **1.4.4 Resize Text:** works at 200% zoom. Use `rem` and avoid fixed-height containers holding text.
- **1.4.10 Reflow:** no 2D scrolling at 320 CSS px width (400% zoom on 1280). Exemptions: data tables, maps, diagrams, toolbars.
- **1.4.12 Text Spacing:** nothing breaks when users set line-height 1.5, paragraph spacing 2×, letter-spacing 0.12em, and word-spacing 0.16em. Avoid fixed heights and `overflow:hidden` on text.
- **1.4.13 Content on Hover or Focus:** tooltips and popovers must be **dismissible** (Esc), **hoverable** (pointer can move onto them), and **persistent** (they don't vanish on a timer).

### 2.4 Non-text content (1.1.1)
- Informative images get meaningful `alt`. Decorative ones get `alt=""` or a CSS background.
- **Icon-only buttons** need an accessible name: `aria-label="Delete comment"`, visually hidden text, or `aria-labelledby`. A `title` attribute alone is unreliable.
- SVG icons inside labeled buttons: `aria-hidden="true" focusable="false"`.
- Avatars: `alt="Ana Lopez"`, or `alt=""` when the name is adjacent.
- Charts: a text summary plus an accessible data table.

---

## 3. Operable

### 3.1 Keyboard (2.1.1, 2.1.2, 2.4.3, 2.4.7)
- **Everything that works with a mouse works with a keyboard.** No keyboard traps, except the intentional *modal* focus containment that Esc can exit.
- **Tab order follows the visual and reading order.** Don't use positive `tabindex` values (> 0).
- **Composite widgets use one tab stop plus arrow keys** (roving tabindex or `aria-activedescendant`): tabs, menus, toolbars, listboxes, grids, radio groups, tree views ([APG keyboard interface](https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/)).
- **Skip link:** "Skip to main content" as the first focusable element, visible on focus (2.4.1 Bypass Blocks).
- **Keyboard shortcuts:**
  - Single-character shortcuts (like `c` to create in Linear) must be turn-off-able or remappable, or active only on focus (2.1.4 Character Key Shortcuts).
  - Show shortcuts in tooltips and menus. Provide `?` for a cheat sheet.
- **Command palette (⌘K):** a combobox plus listbox pattern. Announce result counts.

### 3.2 Focus visibility and appearance
- **Never `outline: none` without a replacement.** It is the single most common keyboard-accessibility failure.
- **Use `:focus-visible`** to show rings for keyboard users without showing them on mouse click ([MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/:focus-visible)).
- **Recommended ring** (meets 2.4.13 AAA): `outline: 2px solid var(--focus); outline-offset: 2px;`, with `--focus` ≥ 3:1 against both the component and the page background.
- **Double ring** for unknown backgrounds: `box-shadow: 0 0 0 2px var(--bg), 0 0 0 4px var(--focus)` (the inner gap color plus the outer ring). Better still, use an `outline` color that contrasts with everything (e.g. dark blue on light, or a light ring on dark).
- **Outlines follow `border-radius`** in modern browsers, and `outline` survives Windows High Contrast / forced-colors mode. `box-shadow` does **not**, so add `@media (forced-colors: active) { outline: 2px solid CanvasText }`.
- **Focus Not Obscured:** sticky headers and footers hide focused elements while tabbing. Fix with `scroll-padding-top: var(--header-h)`.
- **Sara Soueidan's guide** on designing focus indicators covers the full detail ([sarasoueidan.com](https://www.sarasoueidan.com/blog/focus-indicators/)).

### 3.3 Focus management in SPAs and dynamic UI
- **Route change:** move focus to the new page's `<h1>` (with `tabindex="-1"`) or a wrapper, and announce the title. Otherwise screen-reader users stay "on" a link that no longer exists.
- **Deleting the focused item:** move focus to the next item (or previous, or the list container). Never let focus fall to `<body>`.
- **Inline edit:** focus the input on open and return focus to the edit trigger on save or cancel.
- **Opening a menu or popover:** focus the first item. Closing returns focus to the trigger.
- **Toasts must not steal focus.** Announce them via a live region. If one has an action (Undo), make it reachable: a keyboard shortcut, and a duration of ≥ 5–10s or pause-on-focus. WCAG 2.2.1 Timing Adjustable applies to timed actions.

### 3.4 Target size and pointer
- **2.5.8:** 24×24 minimum or spacing. Aim for 44×44 on touch (see 08-mobile-web.md).
- **2.5.1 Pointer Gestures:** multipoint or path gestures (pinch, swipe) need a single-pointer alternative.
- **2.5.2 Pointer Cancellation:** trigger on **up**, not down, so users can slide off to cancel.
- **2.5.7 Dragging:** kanban drag needs a "Move to column" menu, and reorder needs up/down buttons or keyboard (space to lift, arrows to move, space to drop, with live-region announcements, as in dnd-kit and react-beautiful-dnd patterns).

### 3.5 Motion and timing
- **2.3.3 Animation from Interactions (AAA, but do it):** honor `prefers-reduced-motion: reduce`. Swap motion for fades or instant changes. Don't remove state feedback ([Understanding 2.3.3](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html), [MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion)).
  - **Triggers for vestibular disorders:** parallax, large-area zoom/scale, spinning, scroll-jacking, and auto-playing background video.
- **2.2.2 Pause, Stop, Hide:** auto-moving content longer than 5s (carousels, marquees, live tickers) needs controls.
- **2.3.1 Three flashes:** no more than 3 per second.
- **Session timeouts:** warn ≥ 20s before, and let the user extend (2.2.1).

---

## 4. Understandable
- **Labels (3.3.2, 1.3.1):**
  - Visible, persistent `<label for>`. Don't use placeholder-as-label (it disappears, has low contrast, and gets mistaken for a filled value).
  - Floating labels are OK if they meet contrast.
  - Group radios and checkboxes with `<fieldset><legend>`.
- **Required fields:** mark with text or an asterisk *with a legend*, plus `required` / `aria-required`. Don't use color alone.
- **Errors (3.3.1, 3.3.3):**
  - Identify the field in text, describe how to fix it, and associate it with `aria-describedby`.
  - Set `aria-invalid="true"`.
  - Show an icon plus text, not just a red border.
  - On submit with several errors, show an **error summary** at the top with links to fields, move focus to it, or focus the first invalid field ([GOV.UK error summary](https://design-system.service.gov.uk/components/error-summary/)).
- **Consistent navigation (3.2.3) and identification (3.2.4).** The same icon means the same thing everywhere.
- **On focus / on input (3.2.1 / 3.2.2):** no unexpected context changes (e.g. a select that navigates on change).
- **Language:** `<html lang="en">`, plus `lang` on passages in other languages.

---

## 5. Robust: name, role, value (4.1.2) and status messages (4.1.3)
- **Custom controls need correct role, name, and state.**
  - Toggle buttons: `aria-pressed`.
  - Disclosures: `aria-expanded` + `aria-controls`.
  - Tabs: `aria-selected`.
  - Switches: `role="switch"` + `aria-checked`.
  - Current nav item: `aria-current="page"`.
- **Label in Name (2.5.3):** the accessible name contains the visible text, so voice-control users can say "click Save". Example failure: visible "Save" with `aria-label="Submit form"`.
- **Live regions:**
  - `role="status"` (polite) for "Saved", "3 results", and "Ana joined".
  - `role="alert"` (assertive) only for errors that need immediate attention.
  - The region must exist in the DOM *before* the content changes.
  - **Throttle collaboration chatter.** Don't announce every remote cursor move. Batch it ("3 new comments").
- **`aria-busy="true"`** on regions being updated. Skeletons get `aria-hidden` plus a single "Loading…" status.

---

## 6. WAI-ARIA Authoring Practices: key patterns

### 6.1 Dialog (modal) ([APG](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/))
- **Attributes:** `role="dialog"` (or `alertdialog` for urgent confirmations), `aria-modal="true"`, `aria-labelledby` → the title, and optional `aria-describedby` (only for short plain text).
- **Initial focus:** usually the first focusable element.
  - Long content: focus a static element at the top (the title, with `tabindex=-1`).
  - Destructive confirm: focus the *least destructive* action (Cancel).
  - Informational: focus the most likely button (OK).
- **Tab / Shift+Tab** cycle within the dialog (wrap). **Esc closes.**
- **On close, focus returns to the invoking element,** or to a logical next element if it no longer exists.
- **A visible close button is in the tab sequence.** The background is `inert`.
- **Native:** `<dialog>` + `showModal()` gives the top layer, `::backdrop`, inert background, Esc → `cancel` event, and focus-in. Browsers return focus on close in modern implementations, but verify. Add `aria-labelledby` yourself.
- **Anti-patterns:**
  - A div overlay with no trap (Tab walks behind the modal).
  - Focus left on the page trigger.
  - Esc does nothing.
  - Close is an unlabeled ✕ `<div>`.
  - Scroll bleeds to the page.
  - Focus lands at the top of the page after close.

### 6.2 Menu button ([APG](https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/), [Menu](https://www.w3.org/WAI/ARIA/apg/patterns/menubar/))
- **Trigger:** `<button aria-haspopup="menu" aria-expanded="false|true" aria-controls>`.
- **Menu:** `role="menu"` holding `role="menuitem"` (or `menuitemcheckbox` / `menuitemradio`).
- **Open:** Enter, Space, or ↓ focuses the first item. ↑ focuses the last.
- **Inside:** ↑/↓ move with wrap. Home/End. Type-ahead by first letter.
- **Close:** Enter activates and closes, Esc closes, and focus returns to the trigger. Tab closes and moves on.
- **Use `role=menu` only for *action* menus** (app-like). Navigation link lists should be a disclosure (`<button aria-expanded>` + `<ul>` of links), not `role=menu` ([Adrian Roselli: Don't use ARIA menu roles for site nav](https://adrianroselli.com/2017/10/dont-use-aria-menu-roles-for-site-nav.html)).

### 6.3 Combobox ([APG](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/))
- `<input role="combobox" aria-expanded aria-controls="lb" aria-autocomplete="list">` + `<ul role="listbox" id="lb">` holding `role="option"` items.
- **Focus stays in the input.** The highlighted option is conveyed via `aria-activedescendant`.
- **Keys:**
  - ↓ opens or moves down. ↑ moves up.
  - Enter selects. Esc closes, and a second Esc clears.
  - Alt+↓ opens without moving.
- **Announce result counts** via a polite live region ("5 results").
- **Prefer native `<select>`** for fewer than about 15 static options, or `<input list>` + `<datalist>` for simple suggestions.

### 6.4 Tabs ([APG](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/))
- `role="tablist"` (with `aria-label`) → `role="tab"` with `aria-selected`, `aria-controls`, and roving `tabindex` (0 on selected, -1 on others) → `role="tabpanel"` with `aria-labelledby` and `tabindex=0` if it has no focusable content.
- **Keys:** ←/→ move (vertical lists use ↑/↓), Home/End jump. **Automatic activation** on arrow when panels load fast, **manual** (Enter/Space) when they're slow.
- **Tab** moves from the tablist into the panel.
- **Visual:** the selected tab has a non-color indicator (underline 2–3px, weight change) at ≥ 3:1.

### 6.5 Other patterns worth knowing
- **Disclosure** (`aria-expanded`) for accordions and "show more". Native `<details>` works.
- **Switch:** `role="switch"` + `aria-checked`. Its label states the *thing*, not the action.
- **Toolbar:** `role="toolbar"`, one tab stop, arrows move between buttons.
- **Grid** (`role="grid"`) for spreadsheet-like data with cell navigation. Use a plain `<table>` for static data.
- **Tree view** for file explorers.
- **Feed** (`role="feed"`) for infinite activity streams.
- **Tooltip:** `role="tooltip"` referenced by `aria-describedby`. Shows on hover *and* focus, and Esc dismisses. Never use it for interactive content (that's a popover/dialog). The `popover` attribute plus anchor positioning helps natively.

---

## 7. User preferences (media features)
| Feature | What to do |
|---|---|
| `prefers-reduced-motion: reduce` | Replace transforms with opacity or instant changes, stop auto-play, disable parallax and smooth scroll |
| `prefers-color-scheme` | Light and dark token sets; `color-scheme: light dark` |
| `prefers-contrast: more` | Stronger borders (step 8), darker muted text, thicker focus rings |
| `forced-colors: active` (Windows High Contrast) | Use system colors (`CanvasText`, `Highlight`, `ButtonText`). Make sure focus and state aren't conveyed only by `background-color` or `box-shadow` (both stripped) |
| `prefers-reduced-transparency` | Replace backdrop-blur materials with opaque surfaces |
| User font size (rem) | Size type and spacing in rem. Test at 200% browser zoom and iOS Dynamic Type (Safari honors `-apple-system-body` / `font: -apple-system-body`) |

---

## 8. Complex-app specific concerns (multi-user / collaborative)
- **Real-time updates:** don't reflow content under the user's focus or cursor. Insert new items with an "N new items" pill the user activates (this also prevents CLS and lost place).
- **Presence and cursors:** decorative for screen readers (`aria-hidden`), with a text summary ("3 people viewing"). Announce joins and leaves politely, or let users turn that off.
- **Comments and mentions:** a threaded structure with headings or `article` per comment. The mention combobox follows the APG combobox pattern.
- **Notifications:** a badge count with a text alternative ("Notifications, 4 unread") in the accessible name.
- **Drag and drop** (kanban, reorder): keyboard and menu alternatives per 2.5.7, plus announcements ("Picked up task 3. Moved to In Progress, position 2").
- **Data tables:**
  - `<th scope>` and `<caption>`.
  - Sortable headers are buttons with `aria-sort`.
  - Row selection checkboxes are labeled "Select row: Invoice 1042".
- **Canvas and whiteboards:** provide an alternate structured view, or ARIA on the overlay DOM. Figma and tldraw use an accessible layer.
- **Rich-text editors:** `contenteditable` with `role="textbox" aria-multiline="true"`, a toolbar pattern, and formatting announced.

---

## 9. Testing checklist (designer-runnable)
1. Unplug the mouse. Tab through everything. Is focus always visible, in a logical order, never lost, never trapped (except in modals)?
2. Open and close every dialog, menu, and popover with the keyboard. Does focus come back?
3. Zoom to 200% and 400% (320px). Any horizontal scroll or clipped text?
4. Grayscale the screen (macOS Accessibility → Color Filters). Can you still read every status?
5. Run axe DevTools or Lighthouse. Fix contrast and names. Remember automated tools catch only about 30–40% of issues.
6. VoiceOver (⌘F5): rotor → headings, landmarks, form controls. Is every button named sensibly?
7. Turn on Reduce Motion. Are there still big movements?
8. Phone: are targets ≥ 44px? Is anything hover-only?

---

## 10. Anti-pattern catalog (a11y)
| Anti-pattern | WCAG | Fix |
|---|---|---|
| `*:focus { outline: none }` | 2.4.7 | `:focus-visible` ring 2px, ≥ 3:1 |
| Div overlay "modal" | 2.1.2, 2.4.3 | `<dialog>.showModal()` / APG dialog |
| `<div onclick>` buttons | 2.1.1, 4.1.2 | `<button>` |
| Icon-only ✕ 🗑 ✎ with no name | 1.1.1, 4.1.2 | `aria-label`, plus a visible tooltip |
| Red/green dots for status | 1.4.1 | icon + text + color |
| `#aaa` placeholder-as-label | 1.4.3, 3.3.2 | visible label; placeholder ≥ 4.5:1 or only examples |
| Error = red border only | 1.4.1, 3.3.1 | icon + message + `aria-describedby` + `aria-invalid` |
| Toast that steals focus, or disappears in 2s with an Undo | 2.2.1, 4.1.3 | live region; ≥ 5s, pause on hover/focus |
| Sticky footer hides the focused field | 2.4.11 | `scroll-padding` |
| Drag-only kanban | 2.5.7 | "Move to…" menu, keyboard DnD |
| Parallax and zoom on scroll with no opt-out | 2.3.3 | `prefers-reduced-motion` |
| `role="menu"` on site navigation | 4.1.2 (misused semantics) | disclosure nav |
| Positive tabindex | 2.4.3 | DOM order |
| CAPTCHA/puzzle login, paste blocked on password | 3.3.8 | passkeys, magic link, allow paste |

---

## Sources
- W3C, What's New in WCAG 2.2 — https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/
- WCAG 2.2 Understanding — 1.4.1 Use of Color https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html ; 1.4.3 Contrast (Minimum) https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html ; 1.4.11 Non-text Contrast https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html ; 2.4.11 Focus Not Obscured https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html ; 2.4.13 Focus Appearance https://www.w3.org/WAI/WCAG22/Understanding/focus-appearance.html ; 2.5.7 Dragging Movements https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html ; 2.5.8 Target Size https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html ; 2.3.3 Animation from Interactions https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html
- WCAG Technique G183 (link contrast 3:1) — https://www.w3.org/WAI/WCAG22/Techniques/general/G183
- WAI-ARIA APG — Read Me First https://www.w3.org/WAI/ARIA/apg/practices/read-me-first/ ; Keyboard interface https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/ ; Dialog (Modal) https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/ ; Menu Button https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/ ; Menubar https://www.w3.org/WAI/ARIA/apg/patterns/menubar/ ; Combobox https://www.w3.org/WAI/ARIA/apg/patterns/combobox/ ; Tabs https://www.w3.org/WAI/ARIA/apg/patterns/tabs/
- WebAIM Million — https://webaim.org/projects/million/
- APCA in a Nutshell — https://git.apcacontrast.com/documentation/APCA_in_a_Nutshell.html
- Sara Soueidan, A guide to designing accessible, WCAG-compliant focus indicators — https://www.sarasoueidan.com/blog/focus-indicators/
- Adrian Roselli, Don't Use ARIA Menu Roles for Site Nav — https://adrianroselli.com/2017/10/dont-use-aria-menu-roles-for-site-nav.html
- GOV.UK Design System, Error summary — https://design-system.service.gov.uk/components/error-summary/
- MDN — :focus-visible https://developer.mozilla.org/en-US/docs/Web/CSS/:focus-visible ; prefers-reduced-motion https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion ; forced-colors https://developer.mozilla.org/en-US/docs/Web/CSS/@media/forced-colors ; <dialog> https://developer.mozilla.org/en-US/docs/Web/HTML/Element/dialog ; inert https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/inert
- Heydon Pickering, Inclusive Components — https://inclusive-components.design/
- Apple HIG, Accessibility — https://developer.apple.com/design/human-interface-guidelines/accessibility
