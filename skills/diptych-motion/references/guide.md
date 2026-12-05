# 15 — Motion & Animation for complex multi-user web apps

> Scope: desktop + mobile web product UI (dashboards, editors, collaborative tools), **and how to build it**.
> Goes deeper than [07-visual-design.md §7](07-visual-design.md) (basic timing, curves, press scale). Existing scenarios not repeated here: `visual-motion-timing` (dropdown timing/origin), `visual-press-feedback`, `a11y-reduced-motion`.
> "Local skill" = the user's own rules in `~/.claude/skills/interaction-design`, `review-interactions`, `find-interaction-opportunities`.

---

## 0. TL;DR (the 15 rules)

1. **Every animation needs a named purpose**: feedback, spatial continuity, state change, attention, or (rarely) delight. "Looks cool" fails ([NN/g](https://www.nngroup.com/articles/animation-purpose-ux/), local skill).
2. **Frequency gates motion.** 100+/day or keyboard-initiated → **no animation**. Tens/day → near-imperceptible. Occasional → standard. Rare/first-run → delight allowed ([Emil, "You don't need animations"](https://emilkowal.ski/ui/you-dont-need-animations), [Rauno](https://rauno.me/craft/interaction-design)).
3. **Fast**: most UI 100–300ms; ≤200ms for interaction responses ([Rauno, Web Interface Guidelines](https://interfaces.rauno.me/)); never ≥500ms except large, rare transitions ([NN/g](https://www.nngroup.com/articles/animation-duration/)).
4. **Ease-out for anything entering or responding.** Never `ease-in` on UI the user is watching. Use custom curves, not CSS keyword easings.
5. **Duration scales with distance/size** (Carbon, M3); small things move faster.
6. **Asymmetric**: exits ~20–40% faster than enters ([NN/g](https://www.nngroup.com/articles/animation-duration/): 300ms in / 200–250ms out; [M3 Fade](https://github.com/material-components/material-components-android/blob/master/docs/theming/Motion.md): 150 in / 75 out).
7. **Origin-aware**: things grow from where they came from (trigger, thumbnail, cursor).
8. **Never from `scale(0)`**; start at 0.9–0.97 + opacity 0 ([Emil 7 tips](https://emilkowal.ski/ui/7-practical-animation-tips); Rauno: "fade opacity and scale from ~0.8" for dialogs).
9. **Interruptible**: CSS transitions/springs retarget; keyframes restart. Gesture-driven → springs that inherit velocity ([WWDC23 "Animate with springs"](https://developer.apple.com/videos/play/wwdc2023/10158/)).
10. **Compositor-only**: animate `transform`, `opacity` (and carefully `filter`, `clip-path`). Never `width/height/top/left/margin` ([web.dev](https://web.dev/articles/animations-guide)).
11. **Identity is preserved**: when an object moves in the layout, it should travel (FLIP / layout animation / View Transitions), not teleport.
12. **Reduce, don't remove**: under `prefers-reduced-motion`, swap movement for opacity/colour; keep feedback ([Val Head, ALA](https://alistapart.com/article/designing-safer-web-animation-for-motion-sensitivity/), [WCAG 2.3.3](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html)).
13. **Never block input on motion**: stagger and exits run while the UI stays clickable ([Apple HIG](https://developer.apple.com/design/human-interface-guidelines/motion): "don't make people wait for an animation to complete").
14. **Motion is a token system**: named durations, easings, springs; components consume tokens, not literals.
15. **Honest progress**: loaders appear after ~150–300ms, stay ≥300–500ms, and percent-done only when you actually know progress ([Vercel guidelines](https://vercel.com/design/guidelines), [NN/g](https://www.nngroup.com/articles/progress-indicators/)).

---

## 1. Purpose taxonomy

```
Should it animate?
│
├─ Frequency ≥ 100/day or keyboard-triggered? ──► NO (instant; maybe a 1-frame highlight)
│
├─ Purpose?
│   ├─ Feedback ............ press, hold-to-confirm, success tick, error shake
│   ├─ Spatial continuity .. popover from trigger, container transform, list reorder
│   ├─ State change ........ toggle, expand/collapse, edit→save morph, skeleton→content
│   ├─ Attention ........... new remote edit pulse, badge bump (ONE at a time)
│   └─ Delight ............. onboarding, first success, empty-state ✓ (rare only)
│
└─ Can it be interrupted / skipped and never blocks input? ──► if not, redesign
```

| Purpose | Example in a multi-user app | Budget | Source |
|---|---|---|---|
| Feedback | `:active` scale 0.97; toggle knob | 70–160ms | Carbon `fast-01` 70ms; [Emil](https://emilkowal.ski/ui/7-practical-animation-tips) |
| Spatial continuity | issue card → detail page; menu from trigger | 150–400ms | [M3 container transform 300/250ms](https://github.com/material-components/material-components-android/blob/master/docs/theming/Motion.md) |
| State change | accordion; save → saved | 150–250ms | Carbon `moderate-01/02` |
| Attention | teammate's edit highlight fade | 1–2s colour fade (no movement) | [NN/g](https://www.nngroup.com/articles/animation-purpose-ux/): attention is strong, use sparingly |
| Delight | first project created | ≤600ms, once | local skill: "rare / first-time only" |

**UX in Motion's 12 principles** ([Willenskomer manifesto](https://uxmag.com/articles/creating-usability-with-motion-the-ux-in-motion-manifesto)) map to web techniques:

| # | Principle | What it does | Web technique |
|---|---|---|---|
| 1 | Easing | matches expectation | custom `cubic-bezier`, springs |
| 2 | Offset & delay | groups vs separates | stagger 30–80ms |
| 3 | Parenting | linked properties | Motion `layout` on parent + children; CSS vars on ONE element |
| 4 | Transformation | object becomes another | morphing button, `layoutId` |
| 5 | Value change | live data | number roll (NumberFlow) |
| 6 | Masking | reveal/conceal | `clip-path: inset()` |
| 7 | Overlay | layer order | sheet over scaled-back page (Vaul) |
| 8 | Cloning | new from existing | duplicate card scales out of source |
| 9 | Obscuration | secondary context | backdrop blur/dim |
| 10 | Parallax | depth/priority | scroll-driven animations (careful: vestibular) |
| 11 | Dimensionality | where things come/go | z-axis shared axis |
| 12 | Dolly & zoom | travel into content | container transform, `scale` zoom |

Four usability jobs from the same manifesto: **expectation, continuity, narrative, relationship**.

---

## 2. Frequency rule (the most important rule in product UI)

| Frequency | Examples | Verdict |
|---|---|---|
| 100+/day | ⌘K palette, keyboard nav in lists, context menu, switching issues with J/K, tab switching by shortcut | **No animation.** Raycast ships none ([Emil](https://emilkowal.ski/ui/great-animations)). macOS context menus don't animate; the picked item "blinks" ([Rauno](https://rauno.me/craft/interaction-design)). |
| Tens/day | hover on rows, tooltips after the first, adding/deleting list items | ≤100ms or none. Subsequent tooltips: `transition-duration: 0` (`data-instant`) ([Emil 7 tips](https://emilkowal.ski/ui/7-practical-animation-tips)). Rauno lists "adding or deleting list items" as low-novelty. |
| Occasional | modals, drawers, toasts, page transitions | standard motion 150–400ms |
| Rare | onboarding, celebration | delight OK |

Implementation detail: **the same component can be both**. Open a menu with the mouse → animate; open it with the keyboard → instant. Detect via `event.detail === 0` on click (keyboard-activated) or a `data-input="keyboard"` flag set on `keydown`.

Apple HIG: "In apps, generally avoid adding motion to UI interactions that occur frequently… Let people cancel motion… don't make people wait for an animation to complete" ([HIG Motion](https://developer.apple.com/design/human-interface-guidelines/motion)).

---

## 3. Easing

### 3.1 Which curve when

```
Entering / appearing / responding to input → ease-out (decelerate)
Moving on-screen A→B (stays visible)      → ease-in-out (standard)
Leaving to off-screen and NOT watched      → ease-in (accelerate) — exits only, short
Opacity loops, spinners, progress, remote cursors → linear
Gesture release / interruptible            → spring (velocity-aware)
```

- Local skill: "**Never use `ease-in` for UI** — it delays the first movement the user watches most closely."
- Josh Comeau allows `ease-in` only for "animations that end with the element offscreen or invisible" ([CSS transitions guide](https://www.joshwcomeau.com/animation/css-transitions/)). Carbon nuance: if the element can be recalled easily (side panel), use **standard**, not exit easing ([Carbon](https://carbondesignsystem.com/elements/motion/overview/)).
- Fluent: "Fast Out, Slow In… Even if it's preceded by a moment of unresponsiveness, the velocity of the incoming object has the effect of feeling fast and responsive" ([Fluent timing](https://learn.microsoft.com/en-us/windows/apps/design/motion/timing-and-easing)). This is why ease-out masks latency.
- Sonner deliberately uses `ease` at 400ms for a more "elegant" feel: easing is also brand voice ([Emil, Great animations](https://emilkowal.ski/ui/great-animations)).

### 3.2 Curve catalogue (copy-paste values)

| Name | `cubic-bezier` | Use | Source |
|---|---|---|---|
| CSS `ease-out` (weak) | `0, 0, 0.58, 1` | avoid: too soft | spec |
| Strong ease-out (quint-ish) | `0.23, 1, 0.32, 1` | default UI enter | local skill |
| Ease-out expo | `0.16, 1, 0.3, 1` | big panels, page enter | 07-visual-design |
| Ease-in-out quart | `0.77, 0, 0.175, 1` | on-screen moves, clip reveals | local skill; [Emil clip-path](https://emilkowal.ski/ui/the-magic-of-clip-path) |
| iOS sheet (Ionic) | `0.32, 0.72, 0, 1` @ 500ms | drawers/sheets | [Emil, Vaul](https://emilkowal.ski/ui/building-a-drawer-component) |
| M3 standard | `0.2, 0, 0, 1` | on-screen | [MDC Motion](https://github.com/material-components/material-components-android/blob/master/docs/theming/Motion.md) |
| M3 standard decelerate | `0, 0, 0, 1` | enter | MDC |
| M3 standard accelerate | `0.3, 0, 1, 1` | exit | MDC |
| M3 emphasized decelerate | `0.05, 0.7, 0.1, 1` | expressive enter | MDC |
| M3 emphasized accelerate | `0.3, 0, 0.8, 0.15` | expressive exit | MDC |
| M3 emphasized (path) | `M0,0 C0.05,0 0.1333,0.06 0.1667,0.4 C0.2083,0.82 0.25,1 1,1` | hero transitions; needs `linear()` on web | MDC |
| Carbon productive standard / entrance / exit | `0.2,0,0.38,0.9` / `0,0,0.38,0.9` / `0.2,0,1,0.9` | task UI | [Carbon](https://carbondesignsystem.com/elements/motion/overview/) |
| Carbon expressive standard / entrance / exit | `0.4,0.14,0.3,1` / `0,0,0.3,1` / `0.4,0.14,1,1` | moments | Carbon |
| Fluent fast-out-slow-in / slow-out-fast-in | `0,0,0,1` / `1,0,1,1` | enter / exit | [Fluent](https://learn.microsoft.com/en-us/windows/apps/design/motion/timing-and-easing) |

### 3.3 `linear()` — springs and bounces in pure CSS

`linear()` connects many points with straight segments; enough points look like a spring, values >1 overshoot ([Chrome](https://developer.chrome.com/docs/css-ui/css-linear-easing-function)). Supported Chrome/Edge 113, Firefox 112, Safari 17.2. Generate, don't hand-write: [Linear Easing Generator](https://linear-easing-generator.netlify.app/) (Archibald & Argyle). ~50 points look convincing; 11 look robotic ([Josh Comeau](https://www.joshwcomeau.com/animation/linear-timing-function/)).

**Limits**: fixed duration; on interruption CSS reverses with a shortened duration and **does not carry momentum** ([Josh Comeau](https://www.joshwcomeau.com/animation/linear-timing-function/)). So: `linear()` springs for *fire-and-forget* enters; JS springs for *gestures*.

---

## 4. Duration budgets

### 4.1 By element / distance

| Interaction | Duration | Curve | Sources |
|---|---|---|---|
| Button/toggle press | 70–160ms (release can be slower) | ease-out | Carbon fast-01 70ms; local skill 100–160 |
| Checkbox/switch | ~100ms ("feels immediate") | ease-out | [NN/g](https://www.nngroup.com/articles/animation-duration/) |
| Hover colour | 0–100ms in, 150–200ms out | ease | Comeau: quick enter, relaxed exit |
| Tooltip | 125ms; next tooltips 0ms | ease-out | [Emil](https://emilkowal.ski/ui/7-practical-animation-tips) |
| Dropdown / popover | 150–200ms | strong ease-out | Emil ("180ms beats 400ms") |
| Fade (simple) | 150 in / 75 out | linear | M3 `MaterialFade` |
| Small expansion / short move | 150ms | productive standard | Carbon moderate-01 |
| Toast / system message | 240–400ms | ease / ease-out | Carbon moderate-02 240; Sonner 400 |
| Modal | 200–300 in / 150–250 out | ease-out / ease-in-ish | NN/g, Emil |
| Tabs / shared axis / fade through | 300ms | M3 standard | MDC |
| Container transform (card → page) | 300 in / 250 out | M3 standard | MDC |
| Bottom sheet / drawer | 500ms or spring | `0.32,0.72,0,1` | Vaul |
| Large expansion | 400ms | | Carbon slow-01 |
| Backdrop dim | up to 700ms | | Carbon slow-02 |
| Anything ≥500ms | "a real drag" | — | NN/g |

### 4.2 Token scales (pick one, don't invent)

| System | Tokens |
|---|---|
| Material 3 | short1–4 = 50/100/150/200 · medium1–4 = 250/300/350/400 · long1–4 = 450/500/550/600 · extraLong1–4 = 700/800/900/1000 ms |
| Carbon | fast-01 70 · fast-02 110 · moderate-01 150 · moderate-02 240 · slow-01 400 · slow-02 700 ms |
| Fluent (WinUI) | Faster 83 · Fast 167 · Normal 250 ms |
| M3 springs (damping / stiffness) | spatial fast 0.9/1400 · default 0.9/700 · slow 0.9/300; effects fast 1/3800 · default 1/1600 · slow 1/800 |

Rules:
1. **Bigger distance or scale → longer**, but non-linearly (Carbon uses a non-linear scale so perceived speed stays constant).
2. **Spatial vs effects split** (M3 springs): position/size get slight bounce (damping 0.9); colour/opacity never bounce (damping 1).
3. **Mobile shorter than tablet** (Material: ~20–30%), see [07-visual-design](07-visual-design.md).
4. Change in small steps; 250→300ms feels different; "choose the shortest duration that isn't jarring" ([NN/g](https://www.nngroup.com/articles/animation-duration/)).

---

## 5. Asymmetry, origin, scale

- **Asymmetric enter/exit**: enter longer than exit (user is waiting to *see* what arrives; departures should get out of the way). Deliberate user action → slower; system response → snap (local skill). Hold-to-confirm is the extreme case: press `clip-path` fill **2s linear**, release reverse **200ms ease-out** (local skill).
- **Origin-aware**: `transform-origin` = trigger. Radix exposes `--radix-*-content-transform-origin`, Base UI `--transform-origin` ([Emil](https://emilkowal.ski/ui/7-practical-animation-tips)). Modals stay centred. Toasts enter and leave by the **same edge** (spatial consistency).
- **Proportional values**: "Animation values should be proportional to the trigger size… don't scale buttons on press from 1 → 0.8, but ~0.96" ([Rauno WIG](https://interfaces.rauno.me/)).
- **Never `scale(0)`**: real objects don't grow from nothing; start ≥0.9 (Emil demo 0.93; tooltips 0.97).
- **Physics match weight**: lighter objects bounce less (Rauno, card example); M3 gives effects zero bounce.
- **Lightweight actions trigger mid-gesture; destructive ones only on gesture end** (Rauno).

---

## 6. Interruptibility

| Mechanism | Retargets mid-flight? | Keeps velocity? | Use |
|---|---|---|---|
| CSS `@keyframes` animation | ✗ restarts / jumps | ✗ | loops, one-shot decor |
| CSS `transition` | ✓ reverses from current value | ✗ (shortened reversal) | hover, toggles, menus, toasts |
| WAAPI `el.animate()` | manual: read current, start new from it | ✗ unless you compute it | programmatic FLIP |
| JS spring (Motion, react-spring, custom) | ✓ | ✓ | gestures, drag, reorder |
| View Transitions | ✗ (a new one skips the old) | ✗ | page/route-level, infrequent |

- Sonner moved from keyframes to transitions because "when toasts are added quickly, older toasts jump to their new positions instead of animating smoothly" ([Emil, toast](https://emilkowal.ski/ui/building-a-toast-component)).
- Springs: "a spring animation uses the velocity it had when it was retargeted as the initial velocity towards its new destination" ([WWDC23](https://developer.apple.com/videos/play/wwdc2023/10158/)). "Springs are the only type of animation that maintains continuity both for static cases and cases with an initial velocity."
- Rauno: "Great interactions are modeled after properties from the real world, like interruptability" — page-turn vs an animation you must wait through.

---

## 7. Springs

### 7.1 Two parameterisations

| Physical (react-spring, Motion physics) | Perceptual (Apple, Motion `visualDuration`) |
|---|---|
| `stiffness` (tension): pull toward target | `duration`: perceived length |
| `damping` (friction): energy loss | `bounce`: −1…1 (0 = critically damped, smooth) |
| `mass`: inertia | |

Conversion (mass = 1, bounce ≥ 0), from WWDC23: `stiffness = (2π / duration)²`, `damping = 4π (1 − bounce) / duration` (bounce 0 ⇒ critical damping `2√k`).

| Preset | Values | Source |
|---|---|---|
| react-spring default | tension 170, friction 26, mass 1 | [react-spring config](https://www.react-spring.dev/docs/advanced/config) |
| gentle / wobbly / stiff / slow / molasses | 120/14 · 180/12 · 210/20 · 280/60 · 280/120 | same |
| Apple guidance | "when not sure, use bounce 0"; be cautious above ~0.4; 0.15 = brisk, 0.3 = noticeable | WWDC23 |
| Motion duration spring | `{ type:"spring", visualDuration:0.5, bounce:0.25 }` | [Motion transitions](https://motion.dev/docs/react-transitions) |
| Product UI default (ours) | `duration 0.35, bounce 0` ≈ stiffness 322, damping 36 | derived |
| M3 spatial default | damping ratio 0.9, stiffness 700 | MDC |

**Settling vs perceptual duration**: never wait for a spring to *fully* settle before UI changes; use perceptual completion (WWDC23). In web code: trigger "done" when `|x−target| < 0.5px && |v| < 0.01`.

### 7.2 When springs, when curves

- Springs: drag/throw release, reorder, anything retargeted often, cursors following. Motion, not colour/opacity (Comeau).
- Curves/`linear()`: enters, fades, compositor-only CSS that must survive a busy main thread. JS springs run on rAF and "Framer Motion uses requestAnimationFrame, which is not hardware-accelerated" — Vercel's dashboard dropped frames during page loads until moved to CSS ([Emil](https://emilkowal.ski/ui/great-animations)).

---

## 8. Choreography & stagger

- Stagger **30–80ms** per item (local skill); cap the total (e.g. first 8 items staggered, rest at once) so a 50-row list doesn't take 2.5s.
- **Never block input** during stagger; list is clickable from frame 1.
- Stagger only on **occasional** surfaces (first dashboard load), never on every filter change (that's tens/day).
- Offset & delay signals grouping: items that move together read as one group (Gestalt common fate).
- One orchestrated moment beats scattered micro-wiggles (local skill). NN/g warns "the number of simultaneous animations is overwhelming."
- M3 fade-through sequencing: outgoing fades out first, then incoming fades in while scaling 92%→100% ([Material motion system](https://material.io/design/motion/the-motion-system.html)).

---

## 9. Continuity patterns (Material vocabulary → web)

| Pattern | When | Web build |
|---|---|---|
| **Container transform** | element becomes a bigger thing (card → detail, FAB → sheet, search → full search) | View Transitions with shared `view-transition-name`; Motion `layoutId`; manual FLIP |
| **Shared axis X** | lateral peers with order (tabs, stepper, onboarding) | slide ±30px + fade, direction from index delta; VT `types: ['forward']` |
| **Shared axis Y** | vertical hierarchy (scroll-paging, nested list) | translateY |
| **Shared axis Z** | parent ↔ child (settings → subsetting) | scale 0.8↔1 + fade |
| **Fade through** | unrelated destinations (bottom-nav top level) | out fade, then in fade + scale 0.92→1 |
| **Fade** | in-place appear (dialog, menu, snackbar) | 150 in / 75 out |

Container transform detail: "contents of the container are pinned to the container's top edge and scale to match the container's width" ([MDC](https://github.com/material-components/material-components-android/blob/master/docs/theming/Motion.md)); a fade-through variant "might expose overlapping and partially transparent frames" → mask with a light `blur(2px)` (Emil tip 7).

---

## 10. Multi-user specifics

1. **Remote cursors**: services throttle to ~50–80ms (perfect-cursors) or ~120ms (Liveblocks demos). Never `transform` directly per packet (teleport). Options ([Liveblocks](https://liveblocks.io/blog/how-to-animate-multiplayer-cursors), [perfect-cursors](https://github.com/steveruizok/perfect-cursors)):
   - CSS `transition: transform <interval>ms linear` (not ease: easing stops the cursor every packet)
   - spring (momentum, most fluid; less exact path)
   - spline through buffered points (most accurate; adds ~1 interval delay)
2. **Remote edits**: no movement in your locus of attention. Colour-tint the changed region in the author's presence colour and fade to transparent over 1–2s. Never shift the line you're editing (scroll anchoring).
3. **Remote reorders/inserts**: FLIP the list so items *slide*, otherwise a row under your cursor teleports and you click the wrong thing. If the user is mid-drag or hovering the list, **defer** remote layout changes until pointerup.
4. **Presence**: avatar enter = fade+scale 0.9→1 at 150ms; leave = 2s grace before fade (people flicker on reconnect).
5. **Optimistic updates**: apply immediately with motion, reconcile silently; on failure, animate back + explain ([Vercel](https://vercel.com/design/guidelines)).
6. **Global events (toasts from others)**: stack, don't queue; pause timers when hovering or `document.hidden` ([Sonner](https://emilkowal.ski/ui/building-a-toast-component)).
7. **Theme switch**: disable transitions during theme change ([Rauno WIG](https://interfaces.rauno.me/)) or every element animates its colour at once.

---

## 11. Loading, skeletons, progress honesty

| Wait | Show | Source |
|---|---|---|
| < ~150–300ms | nothing new (button pressed state only) | Vercel "show delay" |
| > 1s | indicator | NN/g |
| 2–10s | looped indicator + text | NN/g |
| ≥ 10s | percent-done + estimate (pad it) | NN/g ("always allow for extra time") |
| Once shown | keep ≥ 300–500ms (no flash) | Vercel; React Suspense does this |

- Skeleton **dimensions must match final content** (no CLS) (Vercel). Crossfade skeleton → content in the same grid cell (opacity only, 150–200ms), don't pop.
- Never fake determinate progress; a bar that jumps to 90% and stalls is a lie. Use indeterminate until real progress exists; for batches say "Updating 3 of 50".
- A faster spinner makes the same wait feel shorter ([Emil](https://emilkowal.ski/ui/you-dont-need-animations)): perceived performance is real, but it's no excuse for fake numbers.

---

## 12. Performance

### 12.1 Property cost

| Property | Pipeline stage triggered | Animate? |
|---|---|---|
| `transform` (translate/scale/rotate), `opacity` | composite only | ✓ default |
| `filter: blur()` | composite-ish; expensive on large areas | small, short (≤20px blur) |
| `clip-path` | paint (cheap for small areas) | ✓ reveals, hold-to-confirm |
| `background-color`, `color`, `box-shadow`, `border-radius` | paint | colour: OK small; shadow → animate opacity of a pseudo-element |
| `width`, `height`, `top`, `left`, `margin`, `padding`, `grid-template-rows`, `font-size` | layout + paint | ✗ (except `grid-rows 0fr→1fr` / `interpolate-size` for one-off expand, small subtrees) |
| CSS variables on a parent driving children | style recalc on all descendants | ✗ — Vaul lagged at 20+ items until it set `transform` directly ([Emil](https://emilkowal.ski/ui/building-a-drawer-component)) |
| `transition: all` | whatever changes | ✗ never ([Vercel](https://vercel.com/design/guidelines), Comeau) |

### 12.2 Rules
1. Order of preference: **CSS → WAAPI → JS library** (Vercel). CSS/WAAPI on transform/opacity survive a busy main thread.
2. `will-change: transform` only right before and during an animation; remove after (web.dev, Rauno). It costs GPU memory.
3. FLIP: measure in the ~100ms after input when nobody notices ([Paul Lewis](https://aerotwist.com/blog/flip-your-animations/)); batch all reads before writes (GSAP `Flip.batch`).
4. Pause looping animations off-screen (`IntersectionObserver`, `animation-play-state: paused`) (Rauno).
5. Debug: DevTools **Rendering → Paint flashing, FPS meter**; Performance panel "Rendering" >0 during an animation = layout work ([web.dev](https://web.dev/articles/animations-guide)). Test on the lowest-end device (Comeau).
6. Prefer `translate()` over `top`; sub-pixel rendering avoids stepping (Comeau).
7. Framer Motion: pass a full `transform` string rather than `x/y` shorthands under load (local skill).

---

## 13. Reduced motion done right

- **Who**: vestibular disorders → "dizziness, nausea and headaches" ([WCAG 2.3.3](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html)); ~8M US adults report chronic balance problems ([ALA/vestibular.org](https://alistapart.com/article/designing-safer-web-animation-for-motion-sensitivity/)).
- **Triggers**: large motion relative to the screen (full-screen wipes), zooming across large virtual distance, parallax/scrolljacking, motion mismatched with scroll direction (Val Head). Apple: sustained oscillation near 0.2Hz is especially bad.
- **Safe**: opacity, colour, blur ("unlikely to cause problems").
- **Reduce, don't remove**: "none of the people interviewed wanted all interface animation eliminated" (ALA). Keep press colour change, focus rings, crossfades, progress.
- WCAG 2.3.3 (AAA): motion triggered by interaction can be disabled unless essential. Technique C39 = `prefers-reduced-motion`. Auto-playing >5s needs pause/stop/hide (2.2.2). No >3 flashes/s (2.3.1).
- Offer an in-app override (System / Reduced / Full) for shared machines and users who haven't found the OS setting.
- JS animations must listen to `matchMedia(...).addEventListener('change')` ([web.dev](https://web.dev/articles/prefers-reduced-motion)).
- View Transitions: replace the group movement with a plain crossfade, not `animation: none` everywhere (Chrome: "reduced motion doesn't mean no motion").

---

## 14. Techniques (code)

All snippets assume these tokens:

```css
:root {
  --ease-out: cubic-bezier(0.23, 1, 0.32, 1);
  --ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);
  --ease-exit: cubic-bezier(0.3, 0, 1, 1);         /* M3 standard accelerate */
  --ease-sheet: cubic-bezier(0.32, 0.72, 0, 1);
  --dur-press: 120ms; --dur-fast: 150ms; --dur-base: 200ms;
  --dur-move: 300ms;  --dur-sheet: 500ms;
  --stagger: 40ms;
}
@media (prefers-reduced-motion: reduce) {
  :root { --motion-distance: 0; }   /* translate distances multiply by this */
}
```

### 14.1 Interruptible enter/exit with CSS transitions (menus, toasts)

```css
.menu {
  transform-origin: var(--transform-origin, top left);
  transition: opacity var(--dur-fast) var(--ease-out),
              transform var(--dur-fast) var(--ease-out);   /* never `all` */
}
.menu[data-state="closed"] {
  opacity: 0; transform: scale(0.96); pointer-events: none;
  transition-duration: 100ms;                            /* faster exit */
}
.menu[data-instant] { transition-duration: 0ms; }        /* keyboard-opened */
```
Flipping `data-state` mid-transition reverses from the current value. A keyframe version would restart.

### 14.2 `@starting-style` + `allow-discrete` (animate from/to `display:none`, `<dialog>`, popover)

```css
dialog {
  opacity: 1; transform: scale(1);
  transition:
    opacity 200ms var(--ease-out),
    transform 200ms var(--ease-out),
    display 200ms allow-discrete,
    overlay 200ms allow-discrete;   /* keep in top layer while exiting */
}
dialog:not([open]) {                 /* exit state */
  opacity: 0; transform: scale(0.96);
  transition-duration: 150ms;
}
@starting-style {                    /* must come AFTER the rules above (Chrome 130+) */
  dialog[open] { opacity: 0; transform: scale(0.96); }
}
dialog::backdrop { background: rgb(0 0 0 / .4); transition: background 200ms, display 200ms allow-discrete, overlay 200ms allow-discrete; }
@starting-style { dialog[open]::backdrop { background: rgb(0 0 0 / 0); } }
```
Source: [Chrome, entry/exit animations](https://developer.chrome.com/blog/entry-exit-animations) (Chrome 117+: `@starting-style`, `transition-behavior`, `overlay`). Popovers use `:popover-open`. Without `overlay`, a closing popover drops behind others before it fades.

### 14.3 FLIP with WAAPI (list reorder, insert, remove)

```ts
// Reorder a list so items travel instead of teleporting.
export function flip(container: HTMLElement, mutate: () => void, opts = { duration: 300 }) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const items = [...container.children] as HTMLElement[];
  const first = new Map(items.map(el => [el.dataset.id!, el.getBoundingClientRect()])); // F
  mutate();                                                                             // DOM change
  for (const el of container.children as HTMLCollectionOf<HTMLElement>) {
    const f = first.get(el.dataset.id!);
    const l = el.getBoundingClientRect();                                               // L
    if (!f) {                                                                           // inserted
      el.animate({ opacity: [0, 1], transform: ['scale(0.96)', 'none'] },
                 { duration: 200, easing: 'cubic-bezier(0.23,1,0.32,1)' });
      continue;
    }
    const dx = f.left - l.left, dy = f.top - l.top;                                     // I
    if (!dx && !dy) continue;
    el.getAnimations().forEach(a => a.cancel());                                        // retarget
    el.animate(                                                                         // P
      reduce ? { opacity: [0.4, 1] }
             : { transform: [`translate(${dx}px, ${dy}px)`, 'none'] },
      { duration: opts.duration, easing: 'cubic-bezier(0.2, 0, 0, 1)' });
  }
}
```
Notes: measure all before writing anything (no read/write interleaving); size changes need `scale` + counter-scale on children or content distorts ([Paul Lewis](https://aerotwist.com/blog/flip-your-animations/); Motion does this "scale correction" automatically with `layout` on children, [Motion layout](https://motion.dev/docs/react-layout-animations)). For interrupted FLIPs, read the *current* rect (mid-animation) as First — it includes the transform, so motion continues from where the eye is. GSAP equivalent: `const s = Flip.getState(items); mutate(); Flip.from(s, { duration: .3, ease: "power1.inOut", absolute: true, onEnter, onLeave })` ([GSAP Flip](https://gsap.com/docs/v3/Plugins/Flip/)).

React (Motion):
```tsx
<AnimatePresence mode="popLayout" initial={false}>
  {items.map(i => (
    <motion.li key={i.id} layout
      initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.15 } }}
      transition={{ type: 'spring', visualDuration: 0.3, bounce: 0 }} />
  ))}
</AnimatePresence>
```
`popLayout` takes exiting items out of flow so siblings reflow immediately; keys must be stable ids, not indexes ([AnimatePresence](https://motion.dev/docs/react-animate-presence)).

### 14.4 View Transitions (same-document): container transform + direction-aware tabs

```ts
function openIssue(card: HTMLElement, id: string) {
  const go = () => renderDetail(id);                     // sync DOM update
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return go();
  card.style.viewTransitionName = 'issue';               // name the source just-in-time
  const t = document.startViewTransition({ update: () => {
    card.style.viewTransitionName = '';
    go();                                                // detail header has view-transition-name: issue
  }, types: ['forward'] });
  t.ready.catch(() => {});                               // skipped transition must not throw
}
```
```css
::view-transition-group(issue) { animation-duration: 300ms; animation-timing-function: cubic-bezier(0.2,0,0,1); }
::view-transition-old(issue), ::view-transition-new(issue) { height: 100%; object-fit: cover; } /* pinned crop */
::view-transition-old(root) { animation: 75ms var(--ease-exit) both fade-out; }
html:active-view-transition-type(forward)  ::view-transition-new(content) { animation: 300ms var(--ease-out) both slide-from-right; }
html:active-view-transition-type(backward) ::view-transition-new(content) { animation: 300ms var(--ease-out) both slide-from-left; }
@keyframes slide-from-right { from { opacity: 0; transform: translateX(30px); } }
@keyframes slide-from-left  { from { opacity: 0; transform: translateX(-30px); } }
@media (prefers-reduced-motion: reduce) {
  ::view-transition-group(*) { animation-duration: 0s; }        /* no travel */
  ::view-transition-new(*), ::view-transition-old(*) { animation-duration: 150ms; } /* keep crossfade */
}
```
Key facts ([Chrome same-doc](https://developer.chrome.com/docs/web-platform/view-transitions/same-document)): names must be unique among rendered elements (duplicates skip the transition); `view-transition-class` styles many named items at once; old = screenshot, new = live; page is frozen during an async update → fetch data **before** calling `startViewTransition`; promises `updateCallbackDone`/`ready`/`finished`. Cross-document (MPA): `@view-transition { navigation: auto; }` on both same-origin pages, `pageswap`/`pagereveal` events, skipped if navigation >4s, `<link rel="expect" blocking="render">` sparingly ([Chrome cross-doc](https://developer.chrome.com/docs/web-platform/view-transitions/cross-document)). VTs are not interruptible: keep them for route-level/occasional changes.

### 14.5 A tiny spring integrator (velocity-aware, retargetable)

```ts
type SpringCfg = { stiffness: number; damping: number; mass?: number };
// Apple-style perceptual params → physics (mass 1, bounce ≥ 0)
export const fromDuration = (duration = 0.35, bounce = 0): SpringCfg => ({
  stiffness: (2 * Math.PI / duration) ** 2,
  damping: (4 * Math.PI * (1 - bounce)) / duration,
});

export class Spring {
  x: number; v = 0; target: number; raf = 0;
  constructor(x: number, private cfg: SpringCfg, private onUpdate: (x: number) => void) { this.x = this.target = x; }
  to(target: number, velocity?: number) {               // retarget anytime; keeps current v
    this.target = target; if (velocity !== undefined) this.v = velocity;
    if (!this.raf) { let last = performance.now();
      const tick = (now: number) => {
        let dt = Math.min((now - last) / 1000, 1 / 30); last = now;   // clamp tab-switch gaps
        const { stiffness: k, damping: c, mass: m = 1 } = this.cfg;
        for (const h = 1 / 240; dt > 0; dt -= h) {                    // fixed substeps = stable
          const step = Math.min(h, dt);
          const a = (-k * (this.x - this.target) - c * this.v) / m;   // Hooke + damping
          this.v += a * step; this.x += this.v * step;                // semi-implicit Euler
        }
        this.onUpdate(this.x);
        if (Math.abs(this.v) < 0.01 && Math.abs(this.x - this.target) < 0.5) {
          this.x = this.target; this.onUpdate(this.x); this.raf = 0;  // perceptual "done"
        } else this.raf = requestAnimationFrame(tick);
      };
      this.raf = requestAnimationFrame(tick);
    }
  }
}
// usage: const s = new Spring(0, fromDuration(0.4, 0.1), y => sheet.style.transform = `translateY(${y}px)`);
```
Velocity units must match position units (px/s here). Set `transform` directly on the element, never via an inherited CSS variable (Vaul lesson).

### 14.6 Velocity dismiss + rubber band (sheet, toast swipe)

```ts
let startY = 0, startT = 0, lastY = 0, lastT = 0, vy = 0, dragging = false;
const sheetH = () => sheet.getBoundingClientRect().height;
const rubber = (d: number, dim: number, c = 0.55) => (1 - 1 / ((d * c) / dim + 1)) * dim; // diminishing pull

sheet.addEventListener('pointerdown', e => {
  if (content.scrollTop > 0) return;                    // only drag when scrolled to top (Vaul)
  dragging = true; sheet.setPointerCapture(e.pointerId); // keep events if finger leaves
  startY = lastY = e.clientY; startT = lastT = e.timeStamp;
  spring.stop?.(); sheet.style.transition = 'none';
});
sheet.addEventListener('pointermove', e => {
  if (!dragging) return;
  const d = e.clientY - startY;
  const y = d >= 0 ? d : -rubber(-d, sheetH());          // 1:1 down, resistance up
  vy = ((e.clientY - lastY) / Math.max(1, e.timeStamp - lastT)) * 1000; // px/s, instantaneous
  lastY = e.clientY; lastT = e.timeStamp;
  sheet.style.transform = `translateY(${y}px)`;
});
sheet.addEventListener('pointerup', e => {
  if (!dragging) return; dragging = false;
  const d = e.clientY - startY;
  const avgV = Math.abs(d) / Math.max(1, e.timeStamp - startT); // px/ms, Sonner-style
  const dismiss = d > sheetH() * 0.25 || (d > 0 && avgV > 0.11) || vy > 800;
  spring.x = Math.max(d, -rubber(-d, sheetH()));
  spring.to(dismiss ? sheetH() : 0, vy);                   // hand finger velocity to the spring
  if (dismiss) onClose();                                  // destructive → only at gesture end
});
```
Values: Sonner `velocity > 0.11` px/ms (trial and error) ([Emil, toast](https://emilkowal.ski/ui/building-a-toast-component)); Vaul only drags at `scrollTop === 0` and blocks dragging for 100ms after scroll reaches top; snaps to nearest snap point, momentum can skip points ([Emil, drawer](https://emilkowal.ski/ui/building-a-drawer-component)). Rubber-band formula `(1 − 1/(d·c/dim + 1))·dim`, c≈0.55, is the commonly cited iOS approximation (attributed to Grant Paul; *not verified from a primary Apple source*). CSS-only release alternative: `transition: transform 500ms var(--ease-sheet)` (Vaul), which loses velocity.

### 14.7 Stagger (non-blocking, capped)

```css
.row { animation: row-in 200ms var(--ease-out) both;
       animation-delay: calc(min(var(--i), 8) * var(--stagger)); }   /* cap at 8 → ≤320ms total */
@keyframes row-in { from { opacity: 0; transform: translateY(calc(8px * var(--motion-distance, 1))); } }
.list[data-loaded-before] .row { animation: none; }                   /* only on first visit */
```
```ts
rows.forEach((r, i) => r.style.setProperty('--i', String(i)));   // or CSS sibling-index() where supported
```
Rows are interactive immediately (no `pointer-events:none`, no awaiting `animationend`).

### 14.8 Exit + collapse without measuring height

```css
.item { display: grid; grid-template-rows: 1fr;
        transition: grid-template-rows 200ms var(--ease-out) 100ms, opacity 100ms linear; }
.item > .inner { overflow: hidden; min-height: 0; }
.item[data-removing] { grid-template-rows: 0fr; opacity: 0; }
/* Or with interpolate-size (Chromium): :root { interpolate-size: allow-keywords } then height: auto ↔ 0 */
```
Fade first (100ms), then close the gap (200ms) so neighbours slide up instead of jumping. This animates layout, so keep it to one item at a time; for many, use FLIP on siblings instead. `interpolate-size` is experimental, not Baseline ([MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/interpolate-size)).

### 14.9 Scroll-driven animations (compositor, no JS)

```css
@supports (animation-timeline: scroll()) {
  #read-progress { transform-origin: 0 50%; animation: grow linear both; animation-timeline: scroll(root); }
  @keyframes grow { from { transform: scaleX(0); } }                 /* scaleX, not width */

  @media (prefers-reduced-motion: no-preference) {
    .reveal { animation: reveal linear both; animation-timeline: view(); animation-range: entry 0% entry 60%; }
    @keyframes reveal { from { opacity: 0; transform: translateY(12px); } }
  }
}
```
Runs off the main thread ([Chrome](https://developer.chrome.com/docs/css-ui/scroll-driven-animations)); `animation-duration` must be `auto`. Ranges: `cover | entry | exit | entry-crossing | exit-crossing | contain`. Product apps: progress indicators, sticky-header shrink, shadow-on-scroll. Avoid parallax (vestibular).

### 14.10 Reduced-motion pattern (CSS + JS + in-app override)

```css
/* Movement is opt-in; feedback is not. */
.toast { transition: opacity 200ms ease; }
@media (prefers-reduced-motion: no-preference) {
  html:not([data-motion="reduced"]) .toast { transition: opacity 200ms ease, transform 400ms ease; }
}
```
```ts
const mq = matchMedia('(prefers-reduced-motion: reduce)');
export const reducedMotion = () =>
  document.documentElement.dataset.motion === 'reduced' ||
  (document.documentElement.dataset.motion !== 'full' && mq.matches);
mq.addEventListener('change', () => { if (reducedMotion()) stopJsAnimations(); });
// WAAPI: element.animate(reducedMotion() ? { opacity: [0, 1] } : { transform: [...], opacity: [0, 1] }, opts)
```

### 14.11 Hold-to-confirm (destructive, no dialog)

```css
.hold { position: relative; }
.hold::after { content: ""; position: absolute; inset: 0; background: var(--danger);
               clip-path: inset(0 100% 0 0); transition: clip-path 200ms var(--ease-out); }
.hold:active::after { clip-path: inset(0 0 0 0); transition: clip-path 2s linear; }  /* asymmetric */
```
Fire on `animationend`/timer of the press (2s), not on click; announce progress via `aria-live`; provide keyboard equivalent (hold Space or a regular confirm). (local skill)

### 14.12 Number ticker (stable width, rolling digits)

```css
.num { font-variant-numeric: tabular-nums; display: inline-flex; }
.digit { height: 1lh; overflow: hidden; mask-image: linear-gradient(transparent, #000 25%, #000 75%, transparent); }
.digit > .strip { transition: transform 600ms cubic-bezier(0.2,0,0,1); } /* translateY(-N * 1lh) */
@media (prefers-reduced-motion: reduce) { .digit > .strip { transition: none; } }
```
Library: NumberFlow (digit spin, edge mask .25em/.5em, `respectMotionPreference` default true, `trend`, `NumberFlowGroup`, example 750ms `linear()` spin) ([NumberFlow](https://number-flow.barvian.me/)). Throttle: for values updating >2×/s, don't roll — update instantly or roll at most once per second.

### 14.13 Remote cursor interpolation

```ts
// Packets arrive ~every 80–120ms. Option A: linear transition matched to the interval.
cursorEl.style.transition = `transform ${INTERVAL}ms linear`;     // linear, not ease
onPresence(p => cursorEl.style.transform = `translate(${p.x}px, ${p.y}px)`);
// Option B: spline (perfect-cursors)
const pc = new PerfectCursor(([x, y]) => cursorEl.style.transform = `translate(${x}px, ${y}px)`);
onPresence(p => pc.addPoint([p.x, p.y]));
// Option C: two Springs (x,y) from §14.5 with fromDuration(0.15, 0)
```

---

## 15. Motion tokens in a design system

```json
{
  "motion": {
    "duration": { "instant": "0ms", "press": "120ms", "fast": "150ms", "base": "200ms", "move": "300ms", "sheet": "500ms" },
    "easing":   { "enter": "cubic-bezier(0.23,1,0.32,1)", "move": "cubic-bezier(0.2,0,0,1)",
                  "exit": "cubic-bezier(0.3,0,1,1)", "sheet": "cubic-bezier(0.32,0.72,0,1)" },
    "spring":   { "spatial": { "duration": 0.35, "bounce": 0 }, "playful": { "duration": 0.5, "bounce": 0.2 } },
    "stagger":  { "step": "40ms", "max-items": 8 },
    "distance": { "nudge": "4px", "enter": "8px", "axis": "30px" }
  }
}
```
1. Name by **role** (enter/exit/move), not by curve name.
2. Two personalities like Carbon: **productive** (default) and **expressive** (marketing/onboarding only).
3. Separate **spatial** (may bounce) and **effects** (never bounce) like M3 springs.
4. Ship `reduced` variants of every token set (`distance.* = 0`, durations kept for fades).
5. Lint: ban `transition: all`, raw `ms` literals, `ease-in` on enter, `scale(0)`.

---

## 16. Anti-patterns

| Anti-pattern | Why it fails | Fix |
|---|---|---|
| Animating ⌘K / context menu / J-K navigation | 100+/day; adds latency to every use | instant; selection blink at most |
| `ease-in` on entering UI | slow start = feels laggy exactly when watched | ease-out / custom curve |
| `scale(0)` → 1 modal | nothing grows from nothing; overshoot feels toy-like | `scale(0.96)` + opacity, 200ms |
| Keyframe toasts/toggles | restart on rapid triggers; older toasts jump | transitions or springs |
| Same duration for enter and exit | exits linger in the way | exit 20–40% faster |
| Animating `width`/`top`/`height` on big subtrees | layout per frame → jank, worse on low-end phones | transform / FLIP / clip-path |
| `transition: all` | animates surprise properties (colour on theme switch) | list properties |
| CSS variable on parent driving drag | style recalc on every child | set `transform` on the element |
| 200ms × N stagger that blocks clicks | 20 rows = 4s of waiting | 30–80ms, cap total, never block |
| Spinner flashes for 80ms | flicker reads as error | show-delay 150–300ms, min 300–500ms |
| Fake determinate bar stalling at 90% | dishonest; erodes trust | indeterminate or real progress |
| Remote cursors set per packet | teleporting, unreadable | linear transition / spring / spline |
| Remote reorder teleports row under my pointer | misclick on wrong item | FLIP; defer while hovering/dragging |
| Reduced motion = `* { animation: none !important; transition: none !important }` | removes feedback and state cues | swap movement for opacity; keep focus/press |
| Parallax/scrolljacking in product UI | vestibular trigger, fights the user | scroll-driven progress only |
| View Transition for high-frequency changes | not interruptible; freezes page during update | CSS transitions / FLIP |
| Linear-timed sheet close at a distance threshold | ignores flick velocity; feels dead | velocity-aware spring, rubber band |
| `will-change` on everything | GPU memory blowup | toggle around the animation |
| Looping animation off-screen | wastes CPU/GPU, battery | pause via IntersectionObserver |

---

## 17. Review checklist (for live mocks)

1. Named purpose? Frequency tier?
2. Keyboard path instant?
3. Duration within budget; exit faster?
4. Curve: ease-out enter, no ease-in on watched UI?
5. Origin = trigger/source; no `scale(0)`?
6. Spam-click/toggle test: retargets smoothly?
7. Only transform/opacity (Paint flashing clean)?
8. Reduced motion: still shows state change via fade?
9. Input never blocked by motion?
10. Slow-mo 5× (DevTools Animations panel → 10%/25%) reveals no jumps, double images, or origin errors.

---

## Sources

- Emil Kowalski — Great animations https://emilkowal.ski/ui/great-animations
- Emil Kowalski — You don't need animations https://emilkowal.ski/ui/you-dont-need-animations
- Emil Kowalski — 7 practical animation tips https://emilkowal.ski/ui/7-practical-animation-tips
- Emil Kowalski — Building a toast component (Sonner) https://emilkowal.ski/ui/building-a-toast-component
- Emil Kowalski — Building a drawer component (Vaul) https://emilkowal.ski/ui/building-a-drawer-component
- Emil Kowalski — The magic of clip-path https://emilkowal.ski/ui/the-magic-of-clip-path
- Rauno Freiberg — Invisible details of interaction design https://rauno.me/craft/interaction-design
- Rauno Freiberg — Web Interface Guidelines https://interfaces.rauno.me/
- Vercel — Web Interface Guidelines https://vercel.com/design/guidelines
- Paul Lewis — FLIP your animations https://aerotwist.com/blog/flip-your-animations/
- Josh W. Comeau — A friendly introduction to spring physics https://www.joshwcomeau.com/animation/a-friendly-introduction-to-spring-physics/
- Josh W. Comeau — An interactive guide to CSS transitions https://www.joshwcomeau.com/animation/css-transitions/
- Josh W. Comeau — Springs and bounces in native CSS (linear()) https://www.joshwcomeau.com/animation/linear-timing-function/
- Chrome for Developers — Same-document view transitions https://developer.chrome.com/docs/web-platform/view-transitions/same-document
- Chrome for Developers — Cross-document view transitions https://developer.chrome.com/docs/web-platform/view-transitions/cross-document
- Chrome for Developers — Four new CSS features for smooth entry and exit animations https://developer.chrome.com/blog/entry-exit-animations
- Chrome for Developers — linear() easing https://developer.chrome.com/docs/css-ui/css-linear-easing-function
- Chrome for Developers — Scroll-driven animations https://developer.chrome.com/docs/css-ui/scroll-driven-animations
- Linear Easing Generator https://linear-easing-generator.netlify.app/
- MDN — interpolate-size https://developer.mozilla.org/en-US/docs/Web/CSS/interpolate-size
- web.dev — How to create high-performance CSS animations https://web.dev/articles/animations-guide
- web.dev — prefers-reduced-motion https://web.dev/articles/prefers-reduced-motion
- Material Components Android — Motion (easing, duration, spring tokens, transition patterns) https://github.com/material-components/material-components-android/blob/master/docs/theming/Motion.md
- Material Design — The motion system https://material.io/design/motion/the-motion-system.html
- Apple HIG — Motion https://developer.apple.com/design/human-interface-guidelines/motion
- Apple WWDC23 — Animate with springs https://developer.apple.com/videos/play/wwdc2023/10158/
- IBM Carbon — Motion overview https://carbondesignsystem.com/elements/motion/overview/
- Microsoft Fluent — Timing and easing https://learn.microsoft.com/en-us/windows/apps/design/motion/timing-and-easing
- Issara Willenskomer — UX in Motion manifesto (UX Mag mirror) https://uxmag.com/articles/creating-usability-with-motion-the-ux-in-motion-manifesto
- NN/g — Executing UX animations: duration and motion characteristics https://www.nngroup.com/articles/animation-duration/
- NN/g — The role of animation and motion in UX https://www.nngroup.com/articles/animation-purpose-ux/
- NN/g — Progress indicators https://www.nngroup.com/articles/progress-indicators/
- Val Head (A List Apart) — Designing safer web animation for motion sensitivity https://alistapart.com/article/designing-safer-web-animation-for-motion-sensitivity/
- W3C — Understanding WCAG 2.3.3 Animation from Interactions https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html
- Motion — Layout animations https://motion.dev/docs/react-layout-animations ; AnimatePresence https://motion.dev/docs/react-animate-presence ; Transitions https://motion.dev/docs/react-transitions
- react-spring — Config https://www.react-spring.dev/docs/advanced/config
- GSAP — Flip plugin https://gsap.com/docs/v3/Plugins/Flip/
- Steve Ruiz — perfect-cursors https://github.com/steveruizok/perfect-cursors
- Liveblocks — How to animate multiplayer cursors https://liveblocks.io/blog/how-to-animate-multiplayer-cursors
- NumberFlow https://number-flow.barvian.me/
- Local skills — ~/.claude/skills/interaction-design/SKILL.md (+ references/animation-vocabulary.md), ~/.claude/skills/review-interactions/SKILL.md, ~/.claude/skills/find-interaction-opportunities/SKILL.md
