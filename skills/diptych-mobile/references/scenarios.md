# Mobile Web, Touch Targets & Safe Areas — Worked Scenarios (10)

Each scenario includes the problem, exact Don't vs Do patterns, 3 proven idioms with trade-offs, underlying principles, primary sources, and the live React/CSS demo path.

## Touch target size for row actions (`mobile-tap-targets`)
**Platform:** mobile-web | **Principles:** `fitts-law`, `error-prevention`, `consistency-standards`, `undo-over-confirm` | **Live demo:** `site/src/demos/mobile/mobile-tap-targets.tsx`

**Problem:** Each comment in a thread has Reply, React, Edit, and Delete actions. How big should they be on a phone?

### ✕ Don't — 16px icons packed 4px apart
Each comment ends with four 16×16px icons spaced 4px apart, with Delete directly next to Edit. A tap-heatmap overlay on the mock shows taps landing on the wrong icon. Tapping near Edit often triggers Delete.
- ✕ 16px is far below 44pt (iOS), 48dp (Material), and even the 24px WCAG 2.5.8 floor.
- ✕ A fingertip pad is about 10mm, so it covers several targets at once.
- ✕ Putting a destructive action next to a common one multiplies the cost of errors.

### ✓ Do — 44px hit areas, destructive tucked away
Reply and React are 44×44px targets (20px icon plus a label for Reply) with 8px gaps. Edit and Delete move into a ⋯ menu (44px target) that opens a bottom sheet with 56px rows. Delete is last, in red, and offers Undo. A 'show hit areas' toggle reveals the padded target boxes.
- ✓ 44–48px targets match finger size and platform guidelines.
- ✓ Spacing between targets prevents adjacent mis-taps.
- ✓ Separating destructive actions plus Undo prevents costly errors.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Padded hit areas (visual 20px, target 44px)** | Icon buttons in dense layouts | Keeps visuals light. Hit areas must not overlap. |
| **Overflow menu → bottom sheet** | 3+ secondary actions per item | Big targets, clean rows. One extra tap. |
| **Swipe actions + menu fallback** | List items with 1–2 frequent actions (archive, delete) | Fast for experts. Undiscoverable alone, and needs a visible alternative (WCAG 2.5.7). |

**Sources:** [WCAG 2.2 — Understanding 2.5.8 Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) · [Apple HIG — Layout](https://developer.apple.com/design/human-interface-guidelines/layout) · [Material 3 — Accessibility / structure (48dp)](https://m3.material.io/foundations/designing/structure) · [Smashing — Finger-friendly design](https://www.smashingmagazine.com/2012/02/finger-friendly-design-ideal-mobile-touchscreen-target-sizes/)

---

## Full-height app shell: 100vh vs dvh (`mobile-viewport-height`)
**Platform:** mobile-web | **Principles:** `visibility-of-system-status`, `consistency-standards` | **Live demo:** `site/src/demos/mobile/mobile-viewport-height.tsx`

**Problem:** A chat screen has a header, a scrolling message list, and a composer pinned to the bottom. How do you size it to the screen in mobile Safari or Chrome?

### ✕ Don't — height: 100vh
The shell uses height: 100vh. In a simulated iPhone Safari frame with the bottom toolbar visible, the composer sits behind the browser toolbar and only appears after the user scrolls and the toolbar collapses. A toggle animates the toolbar in and out to show the mismatch.
- ✕ On mobile, vh equals the large viewport (toolbars hidden), so content overflows while the toolbars are visible.
- ✕ Critical bottom UI (composer, CTA) is hidden on first load.
- ✕ Users must scroll a full-height layout to reach its own controls.

### ✓ Do — height: 100dvh (with 100vh fallback)
The shell declares height: 100vh then height: 100dvh. The composer always sits just above the browser toolbar and moves smoothly as the toolbar shows or hides. The hero on the landing page uses min-height: 100svh so it always fits. A side panel labels svh / lvh / dvh with live pixel values.
- ✓ dvh tracks the actual visible viewport as browser UI expands and collapses.
- ✓ svh guarantees full visibility for one-off full-screen sections.
- ✓ The fallback keeps older browsers working.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **100dvh app shell** | Chat, editors, maps: anything with pinned bottom UI | Always correct. Resizes (throttled) during toolbar motion. |
| **100svh sections** | Heroes, splash, onboarding screens | Never cut off. Leaves a gap when toolbars retract. |
| **Normal document flow + position: sticky footer** | Content pages and forms | No viewport math. The bottom bar isn't always visible. |

**Sources:** [web.dev — The large, small, and dynamic viewport units](https://web.dev/blog/viewport-units)

---

## Input font size and iOS auto-zoom (`mobile-input-zoom`)
**Platform:** ios | **Principles:** `consistency-standards`, `user-control-freedom`, `universal-usability` | **Live demo:** `site/src/demos/mobile/mobile-input-zoom.tsx`

**Problem:** A compact desktop-styled search field and comment box use 14px text. What happens on iPhone?

### ✕ Don't — 14px inputs (or zoom disabled to 'fix' it)
Tapping the 14px search input zooms the whole page about 115% in Safari. The layout runs off-screen horizontally and stays zoomed after blur, so the user must pinch out. A second variant shows the 'fix' of maximum-scale=1, user-scalable=no, which blocks pinch-zoom for everyone.
- ✕ iOS Safari auto-zooms any focused field whose font-size is under 16px.
- ✕ The zoomed state persists and breaks layout and orientation.
- ✕ Disabling zoom fails WCAG 1.4.4 and harms low-vision users.

### ✓ Do — 16px+ inputs on coarse pointers
Inputs use font-size: max(16px, 1rem) under @media (pointer: coarse), keeping 14px on desktop. Focus causes no zoom. The page stays at 100% and pinch-zoom remains available. Field height is 44px with 12px horizontal padding.
- ✓ At 16px or more, Safari doesn't trigger focus zoom.
- ✓ User zoom stays available for accessibility.
- ✓ Larger input text is easier to read on small screens anyway.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **16px minimum for all form controls** | Default for any responsive site | Simple and robust. Slightly larger text in dense desktop UIs. |
| **16px only on coarse pointers** | Dense desktop apps that also run on phones | Best of both. Hybrid devices need testing. |
| **Scale trick (16px input, transform: scale(.875))** | Strict visual spec that needs smaller text | Visually small without zoom. Fragile hit areas and alignment. |

**Sources:** [Rick Strahl — Preventing iOS Textbox Auto Zooming](https://weblog.west-wind.com/posts/2023/Apr/17/Preventing-iOS-Textbox-Auto-Zooming-and-ViewPort-Sizing) · [CSS-Tricks — 16px or larger text prevents iOS form zoom](https://css-tricks.com/16px-or-larger-text-prevents-ios-form-zoom/) · [WCAG 2.2 — Understanding 1.4.4 Resize Text](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html)

---

## Hover-revealed row actions on touch (`mobile-hover-actions`)
**Platform:** mobile-web | **Principles:** `visibility-of-system-status`, `recognition-over-recall`, `consistency-standards`, `discoverability` | **Live demo:** `site/src/demos/mobile/mobile-hover-actions.tsx`

**Problem:** A file list shows Rename, Share, and Delete buttons only when hovering over a row. What happens on a phone?

### ✕ Don't — Actions appear only on :hover
On desktop, row actions fade in on hover. On the phone mock the rows show only file names. Tapping a row opens the file, and the actions are never visible. On some rows the first tap 'sticks' the hover state, requiring a second tap to open.
- ✕ Touch screens have no hover, so the features are effectively missing.
- ✕ iOS sticky-hover emulation causes double-tap confusion.
- ✕ Hidden actions fail discoverability even on desktop.

### ✓ Do — Visible ⋯ button; hover enhancement only on fine pointers
Every row shows a 44px ⋯ button at right that opens a bottom sheet with Rename, Share, and Delete. Under @media (hover: hover) and (pointer: fine), inline action icons also fade in on hover as a shortcut. Long-press on a row opens the same sheet as an accelerator.
- ✓ A persistent affordance works on every input type.
- ✓ Hover becomes a progressive enhancement, not a requirement.
- ✓ Long-press is an accelerator, never the only path.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Persistent overflow (⋯) per row** | Lists with 2+ secondary actions | Universal. Adds a column of icons. |
| **Select mode + bottom action bar** | Bulk operations (files, email) | Great for multi-select. Modal state to manage. |
| **Swipe actions + visible fallback** | 1–2 very frequent actions (archive) | Fast. Gesture-only would fail discoverability and 2.5.7. |

**Sources:** [MDN — @media hover](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/hover) · [MDN — @media pointer](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/pointer) · [WCAG 2.2 — Understanding 2.5.7 Dragging Movements](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html)

---

## Primary action placement in the thumb zone (`mobile-thumb-zone-cta`)
**Platform:** mobile-web | **Principles:** `fitts-law`, `von-restorff`, `visibility-of-system-status` | **Live demo:** `site/src/demos/mobile/mobile-thumb-zone-cta.tsx`

**Problem:** An 'Edit task' screen on a phone has a form and a Save action. Where should Save go?

### ✕ Don't — Small 'Save' text link in the top-right corner
Save is a 14px text link in the top-right of the header, inside a 28px tap area. A thumb-zone heatmap overlay (green bottom-center, red top corners) shows it in the hardest-to-reach area for one-handed right-thumb use. Cancel is top-left.
- ✕ About 49% of users hold phones one-handed, and the top corners need a grip shift.
- ✕ Edge and corner targets need to be bigger for accuracy, not smaller.
- ✕ The primary action is visually weak and physically far away.

### ✓ Do — Sticky full-width bottom action bar
A sticky bottom bar holds a full-width 48px 'Save task' primary button, with padding-bottom calc(12px + env(safe-area-inset-bottom)). The bar lifts above the keyboard while typing. Cancel is a secondary text button in the top-left as an escape route. The heatmap overlay shows Save in the green zone.
- ✓ The bottom-center is the easiest reach zone for one-handed thumb use.
- ✓ A large target at the bottom edge is fast to hit (Fitts's law).
- ✓ A sticky bar keeps the primary action always visible during long forms.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Sticky bottom action bar** | Forms, checkout, create/edit flows | Highly reachable. Eats vertical space and must handle the keyboard and safe area. |
| **Floating action button (FAB)** | One dominant create action on a list screen | Reachable and prominent. Can cover content and is ambiguous if overused. |
| **Inline button at end of content** | Short forms that fit one screen | Natural reading order. Hidden below the fold on long forms. |

**Sources:** [Steven Hoober — How Do Users Really Hold Mobile Devices?](https://www.uxmatters.com/mt/archives/2013/02/how-do-users-really-hold-mobile-devices.php) · [Luke Wroblewski — Designing for large screen smartphones](https://www.lukew.com/ff/entry.asp?1927) · [Steven Hoober — Design for Fingers, Touch, and People](https://www.uxmatters.com/mt/archives/2017/03/design-for-fingers-touch-and-people-part-1.php)

---

## Fixed bars and the notch / home indicator (`mobile-safe-area`)
**Platform:** ios | **Principles:** `fitts-law`, `consistency-standards`, `error-prevention` | **Live demo:** `site/src/demos/mobile/mobile-safe-area.tsx`

**Problem:** An edge-to-edge web app has a fixed top header and a fixed bottom tab bar. How do you avoid the Dynamic Island and the home indicator?

### ✕ Don't — Fixed bars with no safe-area handling
With viewport-fit=cover but no insets, the header title sits under the Dynamic Island and the bottom tab icons overlap the home indicator. Tapping a tab often triggers the iOS app-switch gesture. In landscape, the sidebar's left content is clipped by the sensor housing.
- ✕ Content under the island or notch is obscured and untappable.
- ✕ Targets on the home indicator conflict with system gestures.
- ✕ Landscape insets differ, so content gets clipped on the sides.

### ✓ Do — env(safe-area-inset-*) with max() margins
The header uses padding-top: env(safe-area-inset-top). The tab bar is 56px plus padding-bottom: env(safe-area-inset-bottom), with its background extending to the edge. Side padding uses max(16px, env(safe-area-inset-left)). A 'show insets' toggle draws hatched bands over the unsafe regions in portrait and landscape.
- ✓ Backgrounds bleed edge to edge while interactive content stays in the safe area (Apple HIG).
- ✓ max() ensures normal margins when the inset is 0 (WebKit: insets are not margins).
- ✓ It works across notch, Dynamic Island, and landscape orientations.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **viewport-fit=cover + env() padding** | Edge-to-edge apps and PWAs | Full-bleed look. You must handle every edge yourself. |
| **Default viewport-fit=auto (letterboxed)** | Content sites without fixed chrome | Zero effort. White bars in landscape, less immersive. |
| **Inset-aware layout tokens (--safe-top etc.)** | Design systems with many fixed components | Consistent. One more abstraction to maintain. |

**Sources:** [WebKit — Designing Websites for iPhone X](https://webkit.org/blog/7929/designing-websites-for-iphone-x/) · [Apple HIG — Layout](https://developer.apple.com/design/human-interface-guidelines/layout)

---

## Composer vs on-screen keyboard (`mobile-keyboard-overlap`)
**Platform:** mobile-web | **Principles:** `visibility-of-system-status`, `fitts-law` | **Live demo:** `site/src/demos/mobile/mobile-keyboard-overlap.tsx`

**Problem:** A comment composer with a Send button is fixed at the bottom of a task view. What happens when the keyboard opens?

### ✕ Don't — position: fixed; bottom: 0, ignoring the keyboard
On focus, the keyboard covers the composer and Send button on iOS. The page jumps as Safari scrolls the focused input into view, and the fixed bar detaches and floats mid-screen during scroll. The user types blind and must dismiss the keyboard to press Send.
- ✕ Viewport units and fixed positioning don't account for the on-screen keyboard.
- ✕ The primary action becomes unreachable at the moment it's needed.
- ✕ Jumping layout is disorienting.

### ✓ Do — Composer pinned to the visual viewport
The composer listens to visualViewport resize and scroll events and translates up to sit directly above the keyboard. On Android, the meta viewport includes interactive-widget=resizes-content. The message list scrolls to the latest item on focus. Send is a 44px button inside the composer, and the return key shows 'send' via enterkeyhint.
- ✓ The VisualViewport API exposes the area the keyboard leaves visible.
- ✓ The action stays reachable while typing.
- ✓ enterkeyhint communicates what Return does.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **VisualViewport-driven positioning** | Chat and comment composers on iOS + Android | Precise. Needs JS and testing across browsers. |
| **interactive-widget=resizes-content** | Android Chrome layouts that should shrink | CSS-only on Chromium. No effect on iOS Safari. |
| **Inline (non-fixed) composer at end of content** | Low-frequency comment forms | No keyboard math. Not always visible. |

**Sources:** [Chrome for Developers — Viewport resize behavior](https://developer.chrome.com/blog/viewport-resize-behavior) · [MDN — VisualViewport](https://developer.mozilla.org/en-US/docs/Web/API/VisualViewport) · [web.dev — Viewport units (keyboard not included)](https://web.dev/blog/viewport-units)

---

## Right keyboard for each field (`mobile-input-keyboards`)
**Platform:** mobile-web | **Principles:** `error-prevention`, `cognitive-load`, `consistency-standards` | **Live demo:** `site/src/demos/mobile/mobile-input-keyboards.tsx`

**Problem:** A 2FA signup has email, phone, a 6-digit code, and an amount field. How do you make typing easy on a phone?

### ✕ Don't — Plain type=text everywhere; code split into 6 boxes
Every field is type=text, so the full QWERTY keyboard appears for phone and amount. The email field auto-capitalizes the first letter. The 6-digit code is six separate 1-character inputs, so paste and SMS autofill fail. The amount uses type=number and shows spinners.
- ✕ The wrong keyboard means extra key-switching taps and more errors.
- ✕ Auto-capitalized emails cause login failures.
- ✕ Split OTP boxes break paste and autofill.

### ✓ Do — type, inputmode, autocomplete, enterkeyhint
Email uses type=email autocomplete=email autocapitalize=off. Phone uses type=tel autocomplete=tel. The code is a single input with inputmode=numeric and autocomplete=one-time-code, and the SMS code appears above the keyboard. Amount uses inputmode=decimal. Each field's Return key says 'next', and the last says 'done'. The keyboard is drawn in the mock for each focused field.
- ✓ Purpose-matched keyboards cut taps and errors.
- ✓ Autocomplete tokens enable OS autofill (WCAG 1.3.5 Identify Input Purpose).
- ✓ A single OTP field supports paste and SMS autofill.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Semantic type + autocomplete** | Standard personal data fields | Free native behavior. Limited styling of native pickers. |
| **inputmode for numeric text** | Codes, card numbers, zips, amounts | Right keypad without number-input quirks. Validate the value yourself. |
| **Native pickers (type=date, select)** | Dates and short option lists | OS-optimized and accessible. Cross-browser visual differences. |

**Sources:** [MDN — inputmode](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/inputmode) · [WCAG 2.2 — Understanding 1.3.5 Identify Input Purpose](https://www.w3.org/WAI/WCAG22/Understanding/identify-input-purpose.html)

---

## Overlays on phones: centered modal vs bottom sheet (`mobile-sheet-vs-modal`)
**Platform:** mobile-web | **Principles:** `fitts-law`, `user-control-freedom`, `consistency-standards` | **Live demo:** `site/src/demos/mobile/mobile-sheet-vs-modal.tsx`

**Problem:** Tapping 'Assign' on a task opens a picker of 8 teammates. How should the overlay work on a phone?

### ✕ Don't — Desktop centered modal shrunk to phone
A 90%-wide centered modal with a 16px ✕ in its top-right corner. The list inside scrolls, but scrolling past the end scrolls the page behind. There's no swipe to dismiss, and tapping the dim backdrop does nothing. The modal height is 80vh, so its bottom is cut off by the toolbar.
- ✕ The close control is in the hardest-to-reach, least accurate corner.
- ✕ Scroll chaining to the background is disorienting.
- ✕ The content is far from the thumb, and a vh-based height clips it.

### ✓ Do — Draggable bottom sheet (Vaul-style)
A sheet slides up from the bottom (480ms, cubic-bezier(0.32,0.72,0,1)) with a 36×5px drag handle, max-height 90dvh, and overscroll-behavior: contain. Each teammate row is 56px. It dismisses on swipe-down (velocity or distance threshold), backdrop tap, Esc, or a visible Cancel button. The page behind scales to 0.95. Reduced motion uses a fade.
- ✓ Content and controls land in the thumb zone.
- ✓ Multiple dismissal paths (gesture plus button) serve every user.
- ✓ Contained scrolling and the dvh height avoid scroll bleed and clipping.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Bottom sheet with snap points** | Pickers, action lists, quick edits | Reachable and familiar. Gesture work and focus management needed. |
| **Full-screen push view** | Complex tasks (compose, long forms) | Max space with a clear back path. Loses context. |
| **Native <dialog> (responsive styling)** | Confirmations, short alerts | Built-in focus, top layer, and Esc. Center placement is less reachable. |

**Sources:** [Vaul (Emil Kowalski)](https://vaul.emilkowal.ski/) · [Chrome for Developers — overscroll-behavior](https://developer.chrome.com/blog/overscroll-behavior) · [MDN — <dialog>](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/dialog)

---

## Wide data table on a phone (`mobile-data-table`)
**Platform:** mobile-web | **Principles:** `cognitive-load`, `fitts-law`, `recognition-over-recall` | **Live demo:** `site/src/demos/mobile/mobile-data-table.tsx`

**Problem:** An invoices table has 7 columns (number, client, amount, status, issued, due, owner). How does it work at 390px?

### ✕ Don't — Shrink to fit
The desktop table is scaled to fit 390px: 9px text, 7 cramped columns, and status as tiny colored dots. Row tap targets are 20px tall. The user must pinch-zoom and pan in two dimensions to read a row.
- ✕ Text under about 12px is unreadable on phones.
- ✕ Two-dimensional panning fails WCAG 1.4.10 Reflow expectations and frustrates users.
- ✕ Tiny rows are untappable.

### ✓ Do — Reflow to cards with priority fields
Under a container width of 600px, each row becomes a 2-line card: client name (bold) and amount (right, tabular) on line 1, then a status pill (icon plus word) and 'Due Mar 3' (muted) on line 2. The full card is a 64px-tall tap target opening details. Sorting and filtering move to a sticky top control bar.
- ✓ Priority content stays readable at 15–16px.
- ✓ Only vertical scrolling is needed.
- ✓ Container queries adapt the component wherever it's placed.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Card reflow** | Lists where 2–4 fields matter most | Very readable. Loses cross-row column comparison. |
| **Horizontal scroll + sticky first column** | True comparison data (finance, analytics) | Preserves the table. Requires a visible scroll affordance (edge shadow). |
| **Priority columns + detail view** | Many columns with a clear hierarchy | Simple. Hidden columns need a toggle. |

**Sources:** [WCAG 2.2 — Understanding 1.4.10 Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) · [MDN — Container queries](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_containment/Container_queries)

---
