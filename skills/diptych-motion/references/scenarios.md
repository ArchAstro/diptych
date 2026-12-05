# Motion Physics, Choreography & Reduced Motion — Worked Scenarios (12)

Each scenario includes the problem, exact Don't vs Do patterns, 3 proven idioms with trade-offs, underlying principles, primary sources, and the live React/CSS demo path.

## Modal dialog enter and exit (`motion-modal-scale-from-zero`)
**Platform:** desktop | **Principles:** `origin-aware-motion`, `asymmetric-enter-exit`, `ease-out-responds`, `interruptible-motion`, `reduce-not-remove-motion`, `feedback` | **Live demo:** `site/src/demos/motion/motion-modal-scale-from-zero.tsx`

**Problem:** A 'Rename project' dialog opens a few times a day. How should it appear and disappear, including from display:none?

### ✕ Don't — Bouncy scale(0) keyframe, slow symmetric exit
Clicking 'Rename' plays a 500ms @keyframes from scale(0) to 1.1 to 1 at the dialog's centre with ease-in. Escape replays the same 500ms in reverse, and the backdrop pops to 40% black instantly. Pressing Escape mid-enter waits for the enter to finish before closing. Controls: 'Slow-mo 5×', 'Spam open/close', 'Reduced motion'.
- ✕ Nothing in the world grows from nothing; scale(0) plus overshoot reads as a toy and draws the eye to the motion, not the content.
- ✕ ease-in delays the first visible frames, so the dialog feels late; a symmetric 500ms exit keeps a dismissed thing in the way.
- ✕ Keyframes can't be interrupted, so Escape during enter is ignored for up to half a second.

### ✓ Do — scale(0.96)+opacity via @starting-style, faster exit
The native <dialog> transitions opacity 0→1 and transform scale(0.96)→1 over 200ms cubic-bezier(0.23,1,0.32,1), set up with @starting-style and display/overlay 'allow-discrete' so it animates out of display:none and stays in the top layer while closing. Exit runs 150ms to scale(0.96)/opacity 0; the ::backdrop fades 0→40% over 200ms. Escape mid-enter reverses from the current frame. With reduced motion, the scale is dropped and only the 150ms opacity fade remains.
- ✓ A 0.96 start keeps the dialog recognisable from frame one, so the motion explains instead of performs.
- ✓ Exit at 75% of enter gets out of the way; transitions retarget so the user is never blocked.
- ✓ Reduced motion keeps a fade, so the appearance is still signalled without scaling.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **@starting-style + transition-behavior: allow-discrete on <dialog>** | No-JS CSS with native dialog/popover (Chrome 117+, Safari 17.5+, Firefox recent) | Interruptible and compositor-only. @starting-style must follow the base rules; older browsers get an instant dialog (acceptable fallback). |
| **WAAPI around showModal()/close()** | Need to await the exit before close() or coordinate with other JS | Precise control and promises (animation.finished). You must keep the element open until the exit finishes and handle cancel on re-open. |
| **Motion AnimatePresence + motion.div** | React apps already using Motion | Declarative exit with key/mode. Adds JS runtime; rAF-driven values can drop frames under main-thread load. |

**Sources:** [Chrome – Entry and exit animations (@starting-style, allow-discrete, overlay)](https://developer.chrome.com/blog/entry-exit-animations) · [Emil Kowalski – 7 practical animation tips](https://emilkowal.ski/ui/7-practical-animation-tips) · [Rauno Freiberg – Web Interface Guidelines](https://interfaces.rauno.me/) · [NN/g – Animation duration](https://www.nngroup.com/articles/animation-duration/)

---

## Several toasts arriving in quick succession (`motion-toast-stacking`)
**Platform:** all | **Principles:** `interruptible-motion`, `compositor-only-motion`, `gestalt-common-fate`, `visibility-of-system-status`, `user-control-freedom` | **Live demo:** `site/src/demos/motion/motion-toast-stacking.tsx`

**Problem:** In a shared workspace, three teammates' actions fire 'X moved card' toasts within a second. How do new toasts enter and old ones make room?

### ✕ Don't — Keyframe toasts that restart and jump
Each toast plays a 300ms @keyframes slide-up from the bottom. When a new toast arrives, older toasts jump 72px up instantly because their position is set by top: index*72px, and a toast that arrives mid-animation restarts its keyframe from 0. Each toast auto-hides after 4s even while hovered or while the tab is hidden. Controls: 'Fire 5 toasts in 1s', 'Slow-mo 5×'.
- ✕ Keyframes are not interruptible, so rapid additions produce jumps and restarts.
- ✕ Animating top forces layout; the stack stutters on slow devices.
- ✕ Timers that run while hovered or hidden dismiss messages the user never read.

### ✓ Do — Sonner-style interruptible stack
Toasts are position:absolute and moved only with transform via CSS transitions ('transform 400ms ease'). The front toast is translateY(0) scale(1); each older toast sits at translateY(-14px*index) scale(1 - 0.05*index), clamped to the front toast's height, with at most 3 visible. A new toast enters from translateY(100%) through @starting-style while the others retarget mid-flight. Hovering expands the stack to full heights with a gap (an ::after fills the gaps so hover doesn't drop). Timers pause on hover and on document.hidden. Swipe-down dismisses if distance passes the threshold or velocity > 0.11px/ms. With reduced motion, toasts fade in place without translate.
- ✓ Transitions retarget from the current position, so bursts look like one continuous motion.
- ✓ Depth through scale and offset groups the burst without taking more screen space.
- ✓ Pausing on hover or hidden tab respects the user's reading time.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **CSS transitions driven by data attributes (Sonner)** | Any framework; toasts updated frequently | Interruptible and compositor-only. Needs a mounted flag or @starting-style for the enter. |
| **Motion layout + AnimatePresence mode="popLayout"** | React apps with mixed-height toasts | Automatic FLIP for reflow and exits with springs. JS cost, and scale correction needed for children. |
| **WAAPI per toast with getAnimations() retargeting** | Vanilla or web-component toasters | Promise-based control. You must cancel and restart from computed transforms to stay interruptible. |

**Sources:** [Emil Kowalski – Building a toast component](https://emilkowal.ski/ui/building-a-toast-component) · [Emil Kowalski – Great animations](https://emilkowal.ski/ui/great-animations) · [web.dev – High-performance CSS animations](https://web.dev/articles/animations-guide)

---

## Board column reorders after a remote change (`motion-list-reorder-flip`)
**Platform:** desktop | **Principles:** `object-constancy`, `interruptible-motion`, `spatial-memory`, `gestalt-common-fate`, `locus-of-attention` | **Live demo:** `site/src/demos/motion/motion-list-reorder-flip.tsx`

**Problem:** A teammate drags 'Fix login bug' from position 6 to 2 in a shared issue list while you're looking at it. What do you see?

### ✕ Don't — Rows teleport to their new order
The list re-renders in the new order instantly. Every row between positions 2 and 6 shifts by 44px in a single frame, and the row under your pointer changes from 'Update docs' to 'Fix login bug' just as you click. Controls: 'Simulate remote move', 'Hover row 3 then move'.
- ✕ The eye loses track of which item moved, so the user has to rescan the whole list.
- ✕ The target under the pointer changes without warning and causes misclicks.
- ✕ Teleporting hides another person's action, making collaboration feel unreliable.

### ✓ Do — FLIP slide with remote-change deferral
Before applying the new order, each row's rect is measured (First), the DOM is reordered (Last), each row is offset back with translate(dx,dy) (Invert), and WAAPI animates to none over 300ms cubic-bezier(0.2,0,0,1) (Play). The moved row gets a 1.5s tint in the mover's presence colour. If the pointer is over the list or a drag is in progress, the remote reorder waits until pointerleave or pointerup (max 3s). Rapid successive moves start from each row's current rect so motion continues smoothly. With reduced motion, rows swap instantly and the moved row flashes its tint. Controls: 'Slow-mo 5×', 'Reduced motion', 'Spam 5 moves'.
- ✓ Object constancy: the eye follows the moved row and its displaced neighbours.
- ✓ Deferring while hovering prevents the target from changing under the cursor.
- ✓ The presence-colour tint attributes the change to a person, not the system.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Manual FLIP with WAAPI** | Vanilla/any framework, lists up to a few hundred rows | Smallest runtime and compositor-only. You handle interrupted states, size changes (scale + counter-scale) and batched reads. |
| **Motion layout / layoutId** | React lists already using Motion | Automatic measurement, scale correction and springs. Slower with many rows on a busy main thread. |
| **View Transitions with per-row view-transition-name** | Infrequent reorders, no interruption needed | Zero measurement code. Not interruptible, freezes the page during the update, and needs a unique name per row. |

**Sources:** [Paul Lewis – FLIP your animations](https://aerotwist.com/blog/flip-your-animations/) · [Motion – Layout animations](https://motion.dev/docs/react-layout-animations) · [GSAP – Flip plugin](https://gsap.com/docs/v3/Plugins/Flip/) · [Chrome – Same-document view transitions](https://developer.chrome.com/docs/web-platform/view-transitions/same-document)

---

## Switching between sibling tabs (`motion-tabs-shared-axis`)
**Platform:** android | **Principles:** `origin-aware-motion`, `object-constancy`, `frequency-inverse-motion`, `mental-model`, `spatial-memory` | **Live demo:** `site/src/demos/motion/motion-tabs-shared-axis.tsx`

**Problem:** A project has tabs Overview, Issues, Activity. Content swaps when the user taps a tab. Should the change animate, and how?

### ✕ Don't — Hard snap, or the same fade in every direction
Variant A: tab content swaps in one frame, and the height jump shifts the page by 300px. Variant B: every tab change plays a 400ms opacity crossfade where both panels overlap semi-transparent with mismatched text. Neither tells the user whether they moved left or right. Controls: 'Swipe between tabs', 'Slow-mo 5×'.
- ✕ A snap with a layout jump breaks the spatial model of tabs as side-by-side pages.
- ✕ A long overlapping crossfade shows double text and makes the content feel slow.
- ✕ Direction is lost, so swipe gestures and tab order don't match the motion.

### ✓ Do — Direction-aware shared axis X (300ms)
Outgoing content moves 30px toward the side away from the target tab while fading out over the first 90ms. Incoming content enters from 30px on the opposite side and fades in over 210ms, with a total of 300ms at M3 standard cubic-bezier(0.2,0,0,1). Direction comes from the index delta. The indicator slides with the same curve, the container keeps the tallest-height min-height for 300ms to avoid a jump, and the swipe gesture drives the same transform 1:1. A keyboard arrow-key tab switch is instant. With reduced motion, the change is a 150ms fade with no translate.
- ✓ Shared axis communicates the spatial and sequential relationship between siblings.
- ✓ The sequenced fade avoids overlapping, half-transparent text.
- ✓ Instant keyboard switching respects high-frequency use.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **CSS transitions with data-direction on the panel** | Simple tab sets in any framework | Interruptible and cheap. Both panels must coexist briefly (absolute stacking). |
| **View Transitions with types ['forward'\|'backward']** | Route-based tabs (each tab is a URL) | Clean CSS with :active-view-transition-type. Not interruptible; rapid taps skip the transition. |
| **Motion AnimatePresence mode="popLayout" with custom direction** | React tabs with gesture support | Supports swipe velocity with springs. Extra JS and keyed panel remounts. |

**Sources:** [Material Components Android – Motion](https://github.com/material-components/material-components-android/blob/master/docs/theming/Motion.md) · [Chrome – Same-document view transitions](https://developer.chrome.com/docs/web-platform/view-transitions/same-document) · [Material Design – The motion system](https://material.io/design/motion/the-motion-system.html)

---

## Opening an item from a grid of cards (`motion-container-transform`)
**Platform:** mobile-web | **Principles:** `object-constancy`, `origin-aware-motion`, `asymmetric-enter-exit`, `spatial-memory`, `preserve-state` | **Live demo:** `site/src/demos/motion/motion-container-transform.tsx`

**Problem:** A user taps a design file thumbnail in a 2-column grid to open its detail page. How do you connect the two screens?

### ✕ Don't — Instant route change
Tapping the card navigates and the detail page appears in one frame, scrolled to top, with a different-size hero image. Back returns to the top of the grid, not the card that was opened. Controls: 'Tap card 5', 'Back', 'Slow-mo 5×'.
- ✕ The user loses the relationship between the card and the page, so the hero image reads as new content.
- ✕ Losing scroll position on back forces the user to find their place again.
- ✕ There's no spatial cue that back returns to the grid.

### ✓ Do — Container transform via View Transitions
On tap, the card's thumbnail and title get view-transition-name 'file-hero' and 'file-title' just-in-time, then document.startViewTransition swaps to the detail view. The hero morphs from the card rect to full width over 300ms cubic-bezier(0.2,0,0,1), pinned to its top edge with object-fit: cover; other page content fades in after 75ms. Back runs the inverse over 250ms and restores the grid scroll so the card lands in its slot. With reduced motion, the group transform is disabled and a 150ms crossfade remains. Unsupported browsers navigate instantly.
- ✓ The shared element keeps object constancy across screens.
- ✓ Restoring the scroll position on back preserves spatial memory.
- ✓ A shorter exit gets the user back to browsing quickly.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **View Transitions API (same-document)** | SPA routes; Chromium and Safari 18+ | Minimal code and compositor-driven. Not interruptible; fetch data before startViewTransition, since the page is frozen during the update. |
| **Cross-document View Transitions (@view-transition navigation:auto)** | Multi-page apps on the same origin | Works without a client router. Only same-origin, skipped if the navigation takes over 4s, and needs pagereveal handling for dynamic names. |
| **FLIP / Motion layoutId shared element** | Need interruptible or gesture-driven open (drag-to-close) | Interruptible and velocity-aware. Must handle aspect-ratio change (layout="position" or clipping) and scale distortion. |

**Sources:** [Chrome – Same-document view transitions](https://developer.chrome.com/docs/web-platform/view-transitions/same-document) · [Chrome – Cross-document view transitions](https://developer.chrome.com/docs/web-platform/view-transitions/cross-document) · [Material Components Android – Motion](https://github.com/material-components/material-components-android/blob/master/docs/theming/Motion.md) · [Motion – Layout animations](https://motion.dev/docs/react-layout-animations)

---

## Dismissing a bottom sheet by dragging (`motion-sheet-velocity-dismiss`)
**Platform:** ios | **Principles:** `gesture-velocity-handoff`, `direct-manipulation`, `interruptible-motion`, `compositor-only-motion`, `match-real-world` | **Live demo:** `site/src/demos/motion/motion-sheet-velocity-dismiss.tsx`

**Problem:** A comment thread opens in a bottom sheet. Users drag it down to close. How should drag and release feel?

### ✕ Don't — Distance threshold with a fixed linear close
The sheet follows the finger, but releasing only closes it if dragged past 50% of its height. A fast 60px flick snaps back. Past the top edge, it stops dead. Closing runs a fixed 300ms linear animation regardless of throw speed, and the drag is driven by a --drag CSS variable on the sheet root, which lags with 30 comments. Controls: 'Flick', 'Slow drag', 'Show velocity', 'Slow-mo 5×'.
- ✕ Ignoring velocity means a deliberate flick fails, which feels broken.
- ✕ A hard stop at the bound feels like hitting a wall; linear motion feels mechanical.
- ✕ Inherited CSS variables recalculate style on every child each frame.

### ✓ Do — Velocity-aware spring with rubber band (Vaul-style)
Pointer capture tracks the finger 1:1 by setting transform: translateY directly on the sheet. Dragging up past the top applies rubber band resistance ((1 - 1/(d*0.55/h + 1)) * h). On release it closes if dragged more than 25% of its height or if the average velocity exceeds 0.11px/ms; otherwise it springs back. The release hands the finger's px/s velocity to a spring (duration 0.4s, bounce 0); without JS springs the CSS fallback is transform 500ms cubic-bezier(0.32,0.72,0,1). Dragging only starts when the content is scrolled to top, with a 100ms block after scroll reaches top. The page behind scales to 0.96 with the drag. With reduced motion, the sheet still tracks the finger (direct manipulation) but release uses a 200ms ease-out with no overshoot. Controls show the velocity readout and a velocity threshold slider.
- ✓ Momentum-based dismissal matches the physical model of throwing the sheet away.
- ✓ Rubber banding communicates the bound without a dead stop.
- ✓ Setting the transform on one element keeps 60fps with long content.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Pointer events + CSS transition release (Vaul)** | Most web drawers; cheapest robust option | Compositor-only release on a busy main thread. Release ignores the finger's velocity (fixed 500ms curve). |
| **JS spring integrator with velocity handoff** | Throwable sheets, snap points, interruptible re-grab | Continuous velocity and re-grab mid-flight. rAF-driven, so it can jank under main-thread load. |
| **CSS scroll-snap sheet (overflow container with snap points)** | Simple sheets needing native momentum | Native momentum and no JS physics. Limited control over thresholds, rubber band and backdrop sync. |

**Sources:** [Emil Kowalski – Building a drawer component](https://emilkowal.ski/ui/building-a-drawer-component) · [Emil Kowalski – Building a toast component](https://emilkowal.ski/ui/building-a-toast-component) · [Apple WWDC23 – Animate with springs](https://developer.apple.com/videos/play/wwdc2023/10158/) · [Rauno Freiberg – Invisible details of interaction design](https://rauno.me/craft/interaction-design)

---

## Command palette open and close (`motion-command-palette-instant`)
**Platform:** desktop | **Principles:** `frequency-inverse-motion`, `flexibility-efficiency`, `doherty-threshold`, `flow`, `feedback` | **Live demo:** `site/src/demos/motion/motion-command-palette-instant.tsx`

**Problem:** Power users press ⌘K dozens to hundreds of times a day. Should the palette animate?

### ✕ Don't — Polished 300ms zoom-in palette
⌘K opens the palette with a 300ms scale 0.9→1 plus a blur(8px)→0 backdrop, results stagger in 30ms apart, and Escape plays a 200ms exit. Typing before the animation ends drops the first keystroke because focus moves at animationend. A counter shows 'time spent watching: 4m 10s' after 500 opens. Controls: 'Open 20× via keyboard', 'Type immediately'.
- ✕ High-frequency keyboard actions turn any animation into a tax on every use.
- ✕ Deferring focus until the animation ends drops input, which breaks the user's flow.
- ✕ A blur over the whole viewport is expensive and adds jank on open.

### ✓ Do — Instant open, instant focus, selection blink
⌘K shows the palette in the same frame with the input focused, and Escape hides it in one frame. No result stagger. When the pointer opens it (clicking the search button), it fades in over 100ms with no scale. When an item is chosen, the row flashes the accent colour for 80ms before the action runs (macOS-menu-style confirmation). Reduced motion is the same as the default.
- ✓ Matches Raycast and macOS menus: frequent tools feel faster with no animation.
- ✓ Focus and first keystroke are never lost.
- ✓ A brief selection blink confirms the choice without slowing the user down.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **No animation (display toggle + immediate focus())** | Keyboard-first, 100+/day surfaces | Fastest and simplest. Loses spatial origin for first-time pointer users. |
| **Input-aware motion (data-instant when opened by keyboard)** | Same component opened by both mouse and keyboard | Pointer users get a 100ms fade; keyboard users get nothing. Requires tracking input modality. |
| **Fade only (opacity 100ms), focus on open** | Teams that insist on some motion | Cheap and short, with no layout risk. Still adds 100ms of perceived latency to every keyboard use. |

**Sources:** [Emil Kowalski – Great animations](https://emilkowal.ski/ui/great-animations) · [Emil Kowalski – You don't need animations](https://emilkowal.ski/ui/you-dont-need-animations) · [Rauno Freiberg – Invisible details of interaction design](https://rauno.me/craft/interaction-design) · [Apple HIG – Motion](https://developer.apple.com/design/human-interface-guidelines/motion)

---

## Dashboard widgets loading in (`motion-stagger-entrance`)
**Platform:** all | **Principles:** `motion-needs-purpose`, `frequency-inverse-motion`, `gestalt-common-fate`, `perceived-performance`, `doherty-threshold` | **Live demo:** `site/src/demos/motion/motion-stagger-entrance.tsx`

**Problem:** A team dashboard with 12 widgets loads on first visit. Should widgets cascade in?

### ✕ Don't — 200ms-per-item blocking cascade, every time
Each widget fades and slides up 40px with a 200ms delay per item, so the 12th widget appears after 2.6s. Widgets have pointer-events: none until their animation finishes, and the full cascade replays on every filter change and tab return. Controls: 'Change filter', 'Click widget 10 immediately'.
- ✕ The total waiting time grows with item count and blocks interaction.
- ✕ Replaying on every filter change turns delight into friction (tens per day).
- ✕ A large 40px translate across the whole page is more motion than the content needs.

### ✓ Do — 40ms capped, non-blocking stagger on first load only
On the first load only, widgets fade from opacity 0 and translateY(8px) over 200ms cubic-bezier(0.23,1,0.32,1) with animation-delay min(i,8)*40ms, so the cascade finishes by 520ms. Every widget is clickable from frame one. Filter changes update in place (numbers roll, charts transition values) without re-cascading. With reduced motion, there is a 150ms simultaneous fade and no translate. Controls: 'Stagger ms' slider (0–200), 'Cap' toggle, 'Reduced motion'.
- ✓ 30–80ms offsets group the widgets as one arrival without adding real wait.
- ✓ Capping keeps the total time constant as content grows.
- ✓ Running only on first load matches the occasional frequency tier.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **CSS animation-delay from a --i custom property (or sibling-index())** | Static grids and lists | No JS runtime and compositor-only. Must cap the index and disable on revisit. |
| **WAAPI loop with delay: i*40** | Dynamic content where you know when data arrives | Per-item control and cancellation. Needs code to skip on revisit and reduced motion. |
| **Motion variants with staggerChildren: 0.04** | React apps using Motion | Declarative orchestration. JS-driven; long lists can drop frames, so cap with delayChildren. |

**Sources:** [Emil Kowalski – Great animations](https://emilkowal.ski/ui/great-animations) · [UX in Motion manifesto (UX Mag)](https://uxmag.com/articles/creating-usability-with-motion-the-ux-in-motion-manifesto) · [NN/g – The role of animation and motion in UX](https://www.nngroup.com/articles/animation-purpose-ux/)

---

## Deleting a row from a list on a phone (`motion-delete-exit-undo`)
**Platform:** mobile-web | **Principles:** `undo-over-confirm`, `object-constancy`, `asymmetric-enter-exit`, `forgiveness`, `easy-reversal` | **Live demo:** `site/src/demos/motion/motion-delete-exit-undo.tsx`

**Problem:** A user deletes a task from a list of 30. How should the row leave and the list close the gap?

### ✕ Don't — Confirm dialog, then the row vanishes and the list jumps
Tapping delete opens an 'Are you sure?' dialog. After confirming, the row disappears in one frame and the rows below jump up 56px, so the user's thumb is now over a different task. Nothing indicates where the row went or how to get it back. Controls: 'Delete row 4', 'Delete 3 rows quickly'.
- ✕ The confirm dialog adds a step to a reversible action and gets dismissed by habit.
- ✕ The instant gap collapse moves targets under the user's finger.
- ✕ There's no recovery path once the row is gone.

### ✓ Do — Fade, collapse, undo toast
Delete (button or swipe past 40% width) removes the row optimistically. It fades to opacity 0 and slides 16px in the swipe direction over 120ms, then its height collapses via grid-template-rows 1fr→0fr over 200ms cubic-bezier(0.2,0,0,1), so rows below slide up. An 'Task deleted · Undo' toast enters from the bottom edge. Undo reinserts the row with the reverse animation (height opens, then fades in). Deleting 3 quickly overlaps the collapses without restarting. With reduced motion, the row fades for 120ms and the gap closes instantly. Controls: 'Slow-mo 5×', 'Reduced motion', 'Fail server' (row animates back in with an inline error).
- ✓ Undo is cheaper and safer than confirmation for reversible actions.
- ✓ Sequencing the fade before the collapse shows what was removed and where the neighbours went.
- ✓ The optimistic update with rollback motion keeps the UI fast and honest on failure.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **grid-template-rows 0fr transition (or interpolate-size)** | Single-item removals, no height measurement | Pure CSS. Animates layout, so keep it to one or a few rows; interpolate-size is Chromium-only. |
| **Motion AnimatePresence + layout on siblings** | React lists with frequent add/remove | Exits plus FLIP for neighbours with springs. JS cost; keys must be stable ids. |
| **FLIP siblings after removal (WAAPI)** | Long lists, performance-sensitive | Compositor-only neighbour motion. More code; the removed row needs absolute positioning during its exit. |

**Sources:** [Motion – AnimatePresence](https://motion.dev/docs/react-animate-presence) · [MDN – interpolate-size](https://developer.mozilla.org/en-US/docs/Web/CSS/interpolate-size) · [Vercel – Web Interface Guidelines](https://vercel.com/design/guidelines) · [Paul Lewis – FLIP your animations](https://aerotwist.com/blog/flip-your-animations/)

---

## Live counters updating (`motion-number-ticker`)
**Platform:** all | **Principles:** `tabular-figures`, `stable-text-metrics`, `interruptible-motion`, `visibility-of-system-status`, `reduce-not-remove-motion` | **Live demo:** `site/src/demos/motion/motion-number-ticker.tsx`

**Problem:** A sprint dashboard shows 'Open issues: 1,284' updating every few seconds as teammates close issues. How should the number change?

### ✕ Don't — Proportional digits snapping and jittering
The count uses proportional figures, so '1,284'→'1,279' changes width by 3px and the label next to it shifts. Every update also triggers a 600ms count-up from 0 to the new value. With updates every 2s, the number is almost always mid-count and unreadable. Controls: 'Update rate' (0.5s–5s), 'Burst 10 updates'.
- ✕ Width changes shift neighbouring text and make it hard to read.
- ✕ Counting up from zero misrepresents the change and repeats needless motion.
- ✕ Animations longer than the update interval never settle into a readable state.

### ✓ Do — Tabular digits rolling only the changed places
Digits use font-variant-numeric: tabular-nums. Only digits that change roll vertically (translateY in 1lh steps) over 400ms cubic-bezier(0.2,0,0,1), with a mask fading the top and bottom 25%. Direction follows the trend: decreases roll down, increases roll up. If updates arrive faster than every 1s, the number updates instantly and a small '−5' delta chip fades in for 1.5s. With reduced motion, digits swap with a 120ms opacity crossfade. Screen readers get the final value via aria-live=polite, throttled to every 5s.
- ✓ Tabular figures keep width stable, so nothing around the number moves.
- ✓ Rolling only changed digits shows magnitude and direction of change (value change).
- ✓ Throttling to the update rate keeps the number readable.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **NumberFlow (web component / React)** | Prices, KPIs, counters | Handles digit spin, masking, trend and reduced motion. Adds a dependency, and the default 750ms example timing may need shortening. |
| **Hand-built digit strips with CSS transitions** | Few counters, no dependency | Interruptible and compositor-only. Must handle locale separators and digit count changes. |
| **Instant swap + delta chip** | Very high update rates or dense tables | No motion cost and always readable. Loses the sense of continuity. |

**Sources:** [NumberFlow](https://number-flow.barvian.me/) · [UX in Motion manifesto (UX Mag)](https://uxmag.com/articles/creating-usability-with-motion-the-ux-in-motion-manifesto) · [Josh Comeau – Springs and bounces in native CSS](https://www.joshwcomeau.com/animation/linear-timing-function/)

---

## Showing collaborators' cursors on a canvas (`motion-remote-cursors`)
**Platform:** desktop | **Principles:** `object-constancy`, `compositor-only-motion`, `gestalt-continuity`, `visibility-of-system-status`, `perceived-performance` | **Live demo:** `site/src/demos/motion/motion-remote-cursors.tsx`

**Problem:** A whiteboard shows four collaborators' cursors. Positions arrive over the network at a throttled rate. How do you render them?

### ✕ Don't — Teleporting cursors at 1Hz
Remote cursor positions arrive once per second and are applied directly with style.left/top, so each cursor jumps up to 400px at a time and then freezes. A second variant adds 'transition: left 1s ease-in-out', which makes cursors stop and start at every update and lag a second behind. Controls: 'Update rate' (1Hz, 8Hz, 12Hz, 20Hz), 'Packet jitter ±20ms'.
- ✕ Jumps make it impossible to follow what a teammate is pointing at.
- ✕ Easing at every packet creates a stop-start rhythm that reads as lag.
- ✕ Animating left/top triggers layout for each cursor on every frame.

### ✓ Do — Throttled ~80–120ms updates, interpolated with transform
Positions are sent every 80ms (12.5Hz). Each cursor is moved with transform: translate(), using one of three modes the mock can toggle: (1) 'transition: transform 80ms linear', (2) two springs for x/y (duration 0.15s, bounce 0), (3) spline interpolation through the last 3 points with perfect-cursors (adds about 1 interval of delay). Cursors idle over 3s fade to 40% opacity, and a name label sits 4px right of the tip. With reduced motion, cursors move with linear interpolation only (no spring overshoot).
- ✓ Interpolation turns discrete packets into motion the eye can follow.
- ✓ Linear timing (not ease) avoids the stop-start effect at each packet.
- ✓ Transform-only updates keep dozens of cursors at 60fps.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **CSS transition: transform <interval>ms linear** | Simplest, good at ≥10Hz | No dependency. Straight segments between points; a jittery interval causes small pauses. |
| **Springs per axis (Motion / custom integrator)** | Responsiveness matters more than exact path | Most fluid and carries momentum. Path is approximate; JS per frame. |
| **Spline interpolation (perfect-cursors)** | Low update rates or drawing tools where path matters | Most accurate path. Adds roughly one interval of latency and overshoots on sharp turns. |

**Sources:** [Liveblocks – How to animate multiplayer cursors](https://liveblocks.io/blog/how-to-animate-multiplayer-cursors) · [Steve Ruiz – perfect-cursors](https://github.com/steveruizok/perfect-cursors) · [web.dev – High-performance CSS animations](https://web.dev/articles/animations-guide)

---

## Collapsing a sidebar next to a heavy table (`motion-layout-jank-sidebar`)
**Platform:** mobile-web | **Principles:** `compositor-only-motion`, `perceived-performance`, `doherty-threshold`, `latency-reduction`, `motion-needs-purpose` | **Live demo:** `site/src/demos/motion/motion-layout-jank-sidebar.tsx`

**Problem:** On a mid-range Android phone in landscape, a 280px sidebar collapses to a 64px rail next to a 200-row table. How should it animate?

### ✕ Don't — Animating width and reflowing the table each frame
The sidebar animates 'transition: width 300ms ease' from 280px to 64px, so the 200-row table re-lays-out every frame. On a throttled 4× CPU it runs at about 18fps, the text in the table rewraps mid-animation, and the label text squashes. Controls: 'CPU throttle 4×', 'Paint flashing', 'FPS meter', 'Slow-mo 5×'.
- ✕ Animating width triggers layout and paint for the whole table every frame.
- ✕ Rewrapping text mid-animation is visually noisy.
- ✕ Dropped frames make the app feel slow regardless of the duration.

### ✓ Do — Transform-only collapse, then a single reflow
The sidebar contents fade labels out over 100ms, then the panel slides with transform: translateX(-216px) over 200ms cubic-bezier(0.2,0,0,1) while the table stays put. At transitionend the layout switches to the 64px grid column in one frame, and the table cross-fades from opacity 0.6 to 1 over 120ms to mask its single reflow. will-change: transform is added on pointerdown and removed at transitionend. Paint flashing shows only the sidebar repainting. With reduced motion, the layout changes instantly with a 100ms label fade.
- ✓ Transform and opacity run on the compositor, so it stays at 60fps on throttled CPUs.
- ✓ A single layout change at the end avoids per-frame text rewrapping.
- ✓ Scoped will-change avoids permanent GPU memory cost.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Transform slide + one-shot layout switch** | Sidebars, panels, drawers next to heavy content | Smoothest on low-end devices. Content beside it snaps once at the end (mask with FLIP or a fade). |
| **FLIP the content area (scale with counter-scale)** | Need the main content to appear to grow | Continuous feel. Scale distorts text unless children are counter-scaled or hidden during the move. |
| **clip-path: inset() reveal on a fixed-width panel** | Overlay sidebars that don't push content | Cheap paint-only reveal, no layout. The panel must overlay rather than push content. |

**Sources:** [web.dev – High-performance CSS animations](https://web.dev/articles/animations-guide) · [Paul Lewis – FLIP your animations](https://aerotwist.com/blog/flip-your-animations/) · [Josh Comeau – An interactive guide to CSS transitions](https://www.joshwcomeau.com/animation/css-transitions/) · [Vercel – Web Interface Guidelines](https://vercel.com/design/guidelines)

---
