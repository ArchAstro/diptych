# 08 — Mobile Web (iOS Safari, Android Chrome, touch)

How a complex multi-user web app should behave in a phone browser. These are web-specific quirks, not native-app guidance. Sources are inline, with the full list at the end.

---

## 0. TL;DR

1. **Touch targets:** 44×44pt (iOS HIG), 48×48dp (Material, about 9mm), 24×24 CSS px as the WCAG 2.2 AA floor (2.5.8). **Design to 44–48 and treat 24 as the legal floor** ([WCAG 2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html), [HIG Layout](https://developer.apple.com/design/human-interface-guidelines/layout), [M3 accessibility](https://m3.material.io/foundations/designing/structure)).
2. **Viewport height:** `100vh` is the *large* viewport on mobile, so the bottom gets cut off under the toolbar. Use `100dvh` (dynamic) or `100svh` (always fits), with `100vh` declared first as a fallback ([web.dev viewport units](https://web.dev/blog/viewport-units)).
3. **Inputs ≥ 16px font-size**, or iOS Safari zooms the page on focus. Never "fix" it with `user-scalable=no`.
4. **No hover-only functionality.** Gate hover styles with `@media (hover: hover) and (pointer: fine)`. Every hover reveal needs a tap-visible equivalent.
5. **Primary actions in the thumb zone:** bottom of the screen and center-right for right-handers. 49% of users hold the phone one-handed and 75% of interactions are thumb-driven ([Hoober](https://www.uxmatters.com/mt/archives/2013/02/how-do-users-really-hold-mobile-devices.php)).
6. **Safe areas:** `viewport-fit=cover` plus `padding: max(16px, env(safe-area-inset-*))` on anything fixed to an edge ([WebKit](https://webkit.org/blog/7929/designing-websites-for-iphone-x/)).
7. **The keyboard eats half the screen.** Fixed bottom bars and modals must react (`interactive-widget=resizes-content`, VisualViewport API).
8. **Right keyboard per field:** `type`, `inputmode`, `autocomplete`, `enterkeyhint`.

---

## 1. Touch targets

### 1.1 The numbers
| Source | Minimum | Notes |
|---|---|---|
| Apple HIG | **44×44 pt** | Hit area can exceed the visible glyph ([Layout](https://developer.apple.com/design/human-interface-guidelines/layout), [Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility)) |
| Material 3 | **48×48 dp** (~9mm), 8dp between targets | Visual icon can be 24dp inside a 48dp target ([M3 accessibility basics](https://m3.material.io/foundations/designing/structure)) |
| WCAG 2.2 **2.5.8 (AA)** | **24×24 CSS px**, or enough spacing that a 24px-diameter circle centered on each target doesn't overlap another target or circle | Exceptions: inline text links, equivalent control elsewhere, UA-default controls, essential (map pins) ([Understanding 2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)) |
| WCAG 2.5.5 (AAA) | **44×44 CSS px** | [2.5.5](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html) |
| MIT Touch Lab (fingertip pad) | 10–14mm finger pad, 8–10mm fingertip | Basis of the 44–48 figures ([Smashing](https://www.smashingmagazine.com/2012/02/finger-friendly-design-ideal-mobile-touchscreen-target-sizes/)) |

- On a 3× iPhone, 1 CSS px ≈ 1pt, so **44 CSS px ≈ 44pt ≈ 7mm**.
- **Steven Hoober's accuracy research:** touch accuracy is best at the screen center (about 7mm targets OK) and worst at the edges and corners (about 11–12mm needed). Make top-corner and bottom-edge targets *bigger*, not smaller ([UXmatters, Hoober 2013](https://www.uxmatters.com/mt/archives/2013/02/how-do-users-really-hold-mobile-devices.php); [Hoober "Design for fingers, touch and people"](https://www.uxmatters.com/mt/archives/2017/03/design-for-fingers-touch-and-people-part-1.php)).
- **Expand hit areas without changing the visuals:** `padding` plus negative `margin`, or `::before { content:""; position:absolute; inset:-10px }`. Keep expanded areas from overlapping neighbors.
- **Dense lists:** make whole rows the target (row height ≥ 48–56px), not the 16px chevron.
- **Inline text links are exempt from 2.5.8** but should still have line-height ≥ 1.5 and not be stacked tightly (e.g. footer link lists need ≥ 8px vertical spacing).

### 1.2 Anti-patterns
- 16px ✕ close icons in the top-right corner (the hardest-to-reach and least accurate region).
- Adjacent destructive and benign targets with no gap (Edit | Delete links 4px apart).
- Checkboxes and radios at the native 13px with no clickable `<label>`.
- Table cell icon actions on phones.

---

## 2. Thumb zone and reachability
- **Hoober (1,333 observations):** 49% one-handed, 36% cradled (one hand holds, the other's thumb or finger taps), 15% two-handed. About 75% of interactions are by thumb. People shift grips constantly ([UXmatters](https://www.uxmatters.com/mt/archives/2013/02/how-do-users-really-hold-mobile-devices.php), [LukeW](https://www.lukew.com/ff/entry.asp?1927)).
- **Zones on a 6"+ phone, one-handed right:**
  - **Easy:** the bottom third, center-left to center-right.
  - **Stretch:** the middle and the bottom corners.
  - **Hard:** the top third, especially top-left.
- **Implications for web apps:**
  1. Primary CTA: put a sticky bottom action bar (full-width or right-aligned) on forms and checkout. Don't put "Save" top-right on mobile.
  2. Navigation: a bottom tab bar (3–5 items) beats a top hamburger. Facebook reported engagement and perceived-speed gains when it moved to a bottom tab bar (LukeW).
  3. Destructive actions go *outside* the easy zone or behind confirmation, because accidental-tap risk is highest where taps are easiest.
  4. Sheets (bottom drawers) instead of centered modals or top dropdowns. Content sits near the thumb ([Vaul](https://vaul.emilkowal.ski/)).
  5. Search at the bottom: iOS 15+ Safari moved its own address bar to the bottom for the same reason.
- **Caveat (Hoober 2017+):** people *also* scroll and tap at the center most often. The center is prime real estate for content, and the extremes are for chrome.

---

## 3. Viewport units and the 100vh bug
- **Problem:** on mobile, `vh` equals the *large* viewport (toolbars retracted). On load the toolbars are expanded, so `height: 100vh` overflows, and bottom-pinned CTAs inside a "full-screen" hero get hidden behind Safari's bottom bar or Chrome's URL bar ([web.dev](https://web.dev/blog/viewport-units)).
- **New units (Safari 15.4+, Firefox 101+, Chrome 108+):**
  - `svh`: small viewport (toolbars shown). Always fits.
  - `lvh`: large viewport (toolbars hidden). Stable, but can be overlaid.
  - `dvh`: dynamic. Tracks toolbar show and hide, with **throttled** updates (not 60fps), so it can cause jank and reflow when used on big layouts.
  - Same for width and inline/block: `svw`, `dvi`, `lvb`, …
- **Recommendations:**
  - Full-screen hero or splash: `min-height: 100svh`.
  - App shell (header + scrolling main + bottom bar): `height: 100dvh`, with `100vh` declared first as a fallback.
  - Backgrounds: `lvh`.
- **None of these units account for the on-screen keyboard** (web.dev). For that, use the VisualViewport API or `interactive-widget`.
- **Older trick:** the `-webkit-fill-available` / JS `--vh` hack is now obsolete.

---

## 4. On-screen keyboard
- **iOS Safari:** the keyboard *overlays* the layout viewport. `position: fixed; bottom: 0` elements stay under the keyboard or jump strangely when scrolling. The visual viewport shrinks but the layout viewport doesn't.
- **Android Chrome 108+:** default `resizes-visual`, matching iOS. Opt in to layout resizing via `<meta name="viewport" content="width=device-width, initial-scale=1, interactive-widget=resizes-content">` ([Chrome blog](https://developer.chrome.com/blog/viewport-resize-behavior)). The values are `resizes-visual`, `resizes-content`, and `overlays-content`.
- **VisualViewport API:** `window.visualViewport.height` / `offsetTop` plus `resize` and `scroll` events. Use them to lift a sticky composer or action bar above the keyboard (chat composers, comment boxes).
- **VirtualKeyboard API (Chromium):** `navigator.virtualKeyboard.overlaysContent = true` plus CSS `env(keyboard-inset-height)`.
- **Patterns:**
  - Chat or comment composer: pin it to the visual viewport bottom, and scroll the message list to the end on focus.
  - Long forms: let fields scroll into view (`scroll-margin-block: 80px` so they don't land under sticky headers or footers).
  - Don't auto-focus inputs on page load on mobile, because the keyboard covers half the screen before the user has seen the context.

---

## 5. iOS input zoom (the 16px rule)
- **Behavior:** iOS Safari zooms the page when a focused input's computed font-size is **< 16px** and doesn't zoom back out on blur. The layout ends up off-screen and horizontally scrollable ([Rick Strahl](https://weblog.west-wind.com/posts/2023/Apr/17/Preventing-iOS-Textbox-Auto-Zooming-and-ViewPort-Sizing), [CSS-Tricks](https://css-tricks.com/16px-or-larger-text-prevents-ios-form-zoom/)).
- **Fix:** `input, select, textarea { font-size: max(16px, 1rem); }`. If the design needs visually smaller text in a dense desktop UI, use 16px only under `@media (pointer: coarse)`.
- **Bad fixes:**
  - `maximum-scale=1` / `user-scalable=no` blocks pinch zoom. That fails WCAG 1.4.4 and annoys low-vision users. iOS 10+ ignores `user-scalable=no` for pinch, but Android honors `maximum-scale`, so it breaks zoom there.
  - `transform: scale(.875)` on a 16px input works, but it's fragile (hit areas, labels).
- **Same rule for `contenteditable`** rich-text editors (comment boxes in collaboration apps).

---

## 6. Hover on touch devices
- Touch has no hover. iOS Safari emulates `mouseover` on first tap *if* the page changes content on hover, so links need **two taps** (the "sticky hover" problem). A hover style can also remain stuck after the tap.
- **Media queries** ([MDN hover](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/hover), [pointer](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/pointer)):
  - `(hover: hover) and (pointer: fine)` for a mouse or trackpad.
  - `(hover: none) and (pointer: coarse)` for a phone.
  - `any-hover` / `any-pointer` for hybrids (an iPad with a trackpad, a touchscreen laptop).
- **Rules:**
  1. Wrap `:hover` *styles* in `@media (hover:hover)`.
  2. **Never put functionality only on hover:** row actions, tooltips with essential info, mega-menus that open only on hover, preview cards.
  3. Touch alternatives:
     - Always-visible actions (a ⋯ button per row).
     - Swipe actions with a visible menu fallback (swipe alone is undiscoverable).
     - Long-press context menu as an accelerator, never as the only path.
     - Tap to select, then a bottom action bar.
  4. Tooltips on touch: make them tap-toggle popovers, or (better) put the text inline.
- **Tap delay:** the 300ms delay is gone once `<meta name="viewport" content="width=device-width">` is set ([Chrome dev blog](https://developer.chrome.com/blog/300ms-tap-delay-gone-away)). `touch-action: manipulation` also removes double-tap-to-zoom on specific controls.
- **`-webkit-tap-highlight-color: transparent`** *only* if you supply your own `:active` style, because otherwise there is no press feedback at all.

---

## 7. Safe areas (notch, Dynamic Island, home indicator, rounded corners)
- **Opt in:** `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">`. Without it Safari letterboxes the page in landscape with white bars ([WebKit: Designing websites for iPhone X](https://webkit.org/blog/7929/designing-websites-for-iphone-x/)).
- **Insets:** `env(safe-area-inset-top|right|bottom|left)`. In portrait, top is about 47–59px (Dynamic Island) and bottom is about 34px (home indicator). In landscape, left and right are about 47–59px.
- **"Safe area insets are not a replacement for margins"** (WebKit). Use `padding-inline: max(16px, env(safe-area-inset-left))`.
- **Bottom bars:** `padding-bottom: calc(8px + env(safe-area-inset-bottom))`. The bar background extends to the edge, but the buttons sit above the home indicator. Swiping up from the home indicator conflicts with taps placed there.
- **Backgrounds bleed edge to edge, interactive content stays inside** (HIG Layout).
- **PWAs (`display: standalone`):** the top inset matters because there is no Safari chrome. Use `apple-mobile-web-app-status-bar-style` and `theme-color`.
- **Android:** gesture-nav and display cutouts also expose `env()` insets in Chrome when `viewport-fit=cover`.

---

## 8. Forms on mobile
| Attribute | Use |
|---|---|
| `type="email"` / `tel` / `url` / `number` / `date` / `search` | Brings up the right keyboard and native pickers |
| `inputmode="numeric"` | Digits-only keypad without number-input spinners (OTP, card, zip). Prefer this over `type=number` for codes ([MDN inputmode](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/inputmode)) |
| `inputmode="decimal"` | Money amounts |
| `autocomplete="one-time-code"` | iOS/Android SMS code autofill |
| `autocomplete="email"`, `"name"`, `"street-address"`, `"cc-number"`, `"new-password"` | Autofill (WCAG 1.3.5 Identify Input Purpose) |
| `enterkeyhint="send"` / `next` / `search` / `done` | Return key label |
| `autocapitalize="off"`, `spellcheck="false"` | Usernames, emails, codes |

- **One column, labels above fields,** full-width inputs about 44–48px tall, and 16px+ text.
- **Don't split** phone or card numbers into multiple boxes (it breaks paste and autofill). Use a single field with formatting.
- **Native `<select>` on mobile beats custom dropdowns.** You get the OS wheel or sheet with accessibility built in.
- **Validate on blur, not on every keystroke.** Errors go inline below the field and scroll into view.

---

## 9. Modals, sheets, overlays on mobile
- **Centered modals on phones** waste width and put the close ✕ in the hardest-to-reach corner. Use **bottom sheets**:
  - Drag handle 36×5px.
  - Max height about 90dvh.
  - Snap points.
  - Swipe-down dismiss plus an explicit Close/Cancel button.
  - Background scale 0.94–0.96 with a dimmed backdrop ([Vaul](https://vaul.emilkowal.ski/)).
- **Full-screen takeovers** for complex tasks (compose, edit an item): top bar with Cancel (left) and Save (right), *or* a bottom action bar.
- **Scroll locking:**
  - Use `overscroll-behavior: contain` on the scrollable sheet so it doesn't scroll-chain to the page behind ([Chrome overscroll-behavior](https://developer.chrome.com/blog/overscroll-behavior)).
  - `body { overflow: hidden }` alone doesn't stop iOS scroll. Use `<dialog>` with `showModal()` (makes the outside inert), or a `position: fixed` body with a restored scroll position.
- **Native `<dialog>`** handles the top layer, `::backdrop`, Escape, and inert. Use `dialog::backdrop { background: oklch(0 0 0 / .4) }`.
- **`touch-action`:** use `touch-action: pan-y` on horizontal carousels and swipe rows so vertical scroll still works, and `touch-action: none` only on canvases, drag handles, and signature pads ([MDN touch-action](https://developer.mozilla.org/en-US/docs/Web/CSS/touch-action)).

---

## 10. Responsive layout strategy for complex apps
- **Breakpoints that matter:** under about 600px (phone: single column, bottom tab bar), 600–1024 (tablet: collapsible sidebar or rail), and over 1024 (desktop: sidebar plus content plus optional inspector). Material window classes: 600 / 840 / 1200 / 1600 ([M3](https://m3.material.io/foundations/layout/applying-layout/window-size-classes)).
- **Container queries** for components (cards, tables, inspectors) so they adapt to the panel they're in. Viewport queries are for the shell only.
- **Data tables on phones:**
  1. Priority columns plus "view details".
  2. Reflow to stacked cards (label: value).
  3. Horizontal scroll with a sticky first column and a visible scroll shadow.
  Never shrink to a 9px font.
- **Multi-pane → stack:** master-detail becomes push navigation (list → detail with back). Keep the URL per pane so back works.
- **WCAG 1.4.10 Reflow:** content works at 320 CSS px wide (= 1280px at 400% zoom) with no 2D scrolling, except data tables, maps, and editors.
- **Hybrid inputs:** an iPad plus keyboard needs hover, keyboard shortcuts, *and* touch targets. Test with `any-pointer: coarse`.

---

## 11. Gestures
- **Pull-to-refresh:** browser-native on mobile. Set `overscroll-behavior-y: contain` if the app implements its own.
- **Swipe-back (iOS edge swipe)** conflicts with horizontal carousels that start at the left edge. Keep about 20px from the edge free.
- **Swipe-to-delete:** reveal the action on a partial swipe and commit on a full swipe. Always offer undo (toast, about 5s) and a visible alternative (WCAG 2.5.7 Dragging Movements requires a single-pointer non-drag alternative for drag operations; [2.5.7](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html)).
- **Long-press:** browser default is text selection and callout. `-webkit-touch-callout: none` only on custom long-press targets.
- **Pinch-zoom:** never disable it globally. For maps and canvases, use `touch-action: none` on that element only.

---

## 12. Mobile performance
- Mobile CPUs run about 4–6× slower than a developer laptop. **INP ≤ 200ms at p75** is the bar and is harder on mobile ([web.dev INP](https://web.dev/articles/inp)).
- Throttle in DevTools (4× CPU, slow 4G) when designing loading states.
- Images: `srcset` and `sizes`, AVIF/WebP, `loading="lazy"` below the fold, and an explicit `width`/`height`.
- Fonts: 1–2 families, variable, subset, `font-display: swap` plus metric-matched fallbacks to limit CLS.
- **Skeletons that match the final layout.** Optimistic updates for taps (like, check, reorder).

---

## 13. Anti-pattern catalog (mobile web)
| Anti-pattern | Symptom | Fix |
|---|---|---|
| 24px icon buttons crammed together | Mis-taps, rage taps | 44–48px hit area, 8px gap |
| `height:100vh` app shell | Bottom CTA under the Safari toolbar | `100dvh` (+ `100vh` fallback), `svh` for heroes |
| 14px inputs | Page zooms on focus and stays zoomed | ≥ 16px inputs |
| `user-scalable=no` | Low-vision users can't zoom | remove it. Fix the input size |
| Hover-revealed row actions | Actions invisible on touch | visible ⋯, swipe + menu, long-press |
| Save button top-right | Thumb stretch, missed | sticky bottom action bar |
| Fixed bottom bar with no safe-area padding | Overlaps the home indicator, taps trigger app switch | `calc(Npx + env(safe-area-inset-bottom))` |
| Fixed footer under the keyboard | Submit invisible while typing | VisualViewport / `interactive-widget` |
| Centered modal with a 16px ✕ | Hard to reach, hard to hit | bottom sheet, swipe + Cancel |
| Wide table shrunk to fit | Unreadable 8px text | cards / priority columns / h-scroll + sticky column |
| `type="number"` for OTP | Spinners, scroll changes value, leading zeros lost | `inputmode="numeric" autocomplete="one-time-code"` |
| Auto-focus on load | Keyboard hides the context | focus on explicit tap |

---

## Sources
- WCAG 2.2 Understanding 2.5.8 Target Size (Minimum) — https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html
- WCAG 2.2 Understanding 2.5.5 Target Size (Enhanced) — https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html
- WCAG 2.2 Understanding 2.5.7 Dragging Movements — https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html
- Apple HIG — Layout https://developer.apple.com/design/human-interface-guidelines/layout ; Accessibility https://developer.apple.com/design/human-interface-guidelines/accessibility
- Material 3 — Structure/accessibility (48dp) https://m3.material.io/foundations/designing/structure ; Window size classes https://m3.material.io/foundations/layout/applying-layout/window-size-classes
- Smashing Magazine, Finger-friendly design: ideal touch target sizes — https://www.smashingmagazine.com/2012/02/finger-friendly-design-ideal-mobile-touchscreen-target-sizes/
- Steven Hoober, How Do Users Really Hold Mobile Devices? (UXmatters) — https://www.uxmatters.com/mt/archives/2013/02/how-do-users-really-hold-mobile-devices.php
- Steven Hoober, Design for Fingers, Touch, and People (UXmatters) — https://www.uxmatters.com/mt/archives/2017/03/design-for-fingers-touch-and-people-part-1.php
- Luke Wroblewski, Designing for large screen smartphones — https://www.lukew.com/ff/entry.asp?1927
- web.dev, The large, small, and dynamic viewport units — https://web.dev/blog/viewport-units
- web.dev, INP — https://web.dev/articles/inp
- Chrome for Developers, Viewport resize behavior (interactive-widget) — https://developer.chrome.com/blog/viewport-resize-behavior
- Chrome for Developers, 300ms tap delay, gone away — https://developer.chrome.com/blog/300ms-tap-delay-gone-away
- Chrome for Developers, overscroll-behavior — https://developer.chrome.com/blog/overscroll-behavior
- WebKit, Designing Websites for iPhone X — https://webkit.org/blog/7929/designing-websites-for-iphone-x/
- Rick Strahl, Preventing iOS Textbox Auto Zooming and ViewPort Sizing — https://weblog.west-wind.com/posts/2023/Apr/17/Preventing-iOS-Textbox-Auto-Zooming-and-ViewPort-Sizing
- CSS-Tricks, 16px or larger text prevents iOS form zoom — https://css-tricks.com/16px-or-larger-text-prevents-ios-form-zoom/
- MDN — @media hover https://developer.mozilla.org/en-US/docs/Web/CSS/@media/hover ; @media pointer https://developer.mozilla.org/en-US/docs/Web/CSS/@media/pointer ; touch-action https://developer.mozilla.org/en-US/docs/Web/CSS/touch-action ; inputmode https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/inputmode ; VisualViewport https://developer.mozilla.org/en-US/docs/Web/API/VisualViewport
- Vaul (Emil Kowalski) — https://vaul.emilkowal.ski/
