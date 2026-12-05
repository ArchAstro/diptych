# Craft Details, Perceived Speed & Anti-Slop — Worked Scenarios (12)

Each scenario includes the problem, exact Don't vs Do patterns, 3 proven idioms with trade-offs, underlying principles, primary sources, and the live React/CSS demo path.

## A hero that doesn't look AI-generated (`craft-ai-slop-hero`)
**Platform:** desktop | **Principles:** `escape-the-default`, `subject-grounded-direction`, `spend-boldness-once`, `plan-before-pixels`, `accent-scarcity`, `gestalt-focal-point`, `aesthetic-usability` | **Live demo:** `site/src/demos/craft/craft-ai-slop-hero.tsx`

**Problem:** Relay is a multi-user project tracker: who is on what, as it changes. The marketing page has one job: get a visitor to start a workspace. What makes the first viewport read as this product rather than generic SaaS?

### ✕ Don't — Purple gradient, Inter, three identical cards
The background is a centered linear-gradient(135deg,#667eea,#764ba2) with two blurred orbs. A pill badge reads '✨ Powered by AI'. The H1 in Inter 700 reads 'Elevate your workflow with seamless automation', with 'seamless' in gradient text. Below are two equal CTAs ('Get started' and 'Learn more') and three identical white cards with rounded-square icon tiles: 'Fast', 'Secure', 'Scalable'. Mock toggle: 'Hide nav (brand test)'. With the nav hidden, nothing on screen names the product.
- ✕ Every element is the training-data average: indigo/violet gradient, Inter, gradient-text accent word, icon-tile card trio. Visitors recognize the template and discount the claims.
- ✕ The copy fails the swap test: any competitor could ship 'Elevate your workflow' unchanged, and it says nothing about payouts or QuickBooks.
- ✕ Two equal CTAs and three equal cards leave no focal point, so the eye has nowhere to land.

### ✓ Do — Art-directed from the subject: index cards on a planning wall
Plain off-white page. The left-aligned H1 is Instrument Serif at 80px: 'See who's on what, as it changes.' The Geist subhead is concrete and names a real moment (Tomás picking up REL-142). There is one signal-red 'Start a workspace' button and an underlined text link. The signature element is a live REL-142 index card (red margin rule, blue ruled lines) whose status stamp cycles In progress → In review → Done, with a one-line activity feed under it. Mock toggles: 'Hide nav (brand test)' and 'Show token plan', which overlays the 5 named colors, 2 type roles, the one signature element and the subject.
- ✓ Palette, type and texture come from the product's own world (planning walls, index cards, status stamps), so the page could only be Relay's.
- ✓ Boldness is spent once, on the live card. Everything else is quiet, so the eye goes headline, then card, then CTA.
- ✓ The copy is concrete and falsifiable (a named person, a real issue, a status change), and it passes both the brand test and the swap test.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Subject-world art direction** | Greenfield marketing page with no brand system | Most distinctive. Needs a token plan and a review pass before building, and is easy to overdo without the one-signature rule. |
| **Product-as-hero (live demo)** | Products whose value is visible in a few seconds of UI | Highest credibility. The demo must be real UI, not a fake screenshot, so it costs engineering time. |
| **Full-bleed real image + brand-name H1** | Places, physical products, hospitality | Strong first impression. Needs real photography, and stock-like or dark blurred imagery brings back the generic feel. |

**Sources:** [Anthropic – frontend-design skill](https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md) · [Anthropic Cookbook – Prompting for frontend aesthetics](https://platform.claude.com/cookbook/coding-prompting-for-frontend-aesthetics) · [OpenAI – Designing delightful frontends with GPT-5.4](https://developers.openai.com/blog/designing-delightful-frontends-with-gpt-5-4) · [prg.sh – Why your AI keeps building the same purple gradient website](https://prg.sh/ramblings/Why-Your-AI-Keeps-Building-the-Same-Purple-Gradient-Website)

---

## Section structure that carries information (`craft-structure-not-decoration`)
**Platform:** desktop | **Principles:** `structure-carries-meaning`, `gestalt-common-region`, `minimalist-design`, `signifier`, `occams-razor`, `gestalt-focal-point` | **Live demo:** `site/src/demos/craft/craft-structure-not-decoration.tsx`

**Problem:** A features section must explain how Ledgerline works: connect Stripe, connect QuickBooks, then review exceptions. Most payouts match automatically, and a few need a human. How should the section be structured?

### ✕ Don't — Eyebrows, fake numbering, nested cards
Each section opens with an accent eyebrow 'FEATURES' (11px, tracked caps) above 'Everything you need to ship faster'. Three equal floating cards follow, each with a 48px rounded icon tile, a big '01 / 02 / 03', an H3 and two lines. Each card holds an inner card with a stat ('99.9%'). The section itself is a rounded card with a shadow on a grey page. Mock toggle: 'Highlight decoration' outlines in red every element that carries no information (eyebrow, numbers, outer card, inner stat cards, icon tiles).
- ✕ The eyebrow repeats the heading's job, and the numbers imply an order the content doesn't have.
- ✕ Cards inside cards inside a card build three nested borders and shadows. Depth stops meaning anything.
- ✕ Equal cards say the three ideas are peers, yet 'review exceptions' is the step that matters most to buyers.

### ✓ Do — Full-width band, content-shaped layout
A full-width band (no outer card, padding-block 96px, inner max-width 1120px). The H2 states a claim: 'Most payouts match themselves. You review the rest.' On the left (7 cols) is a real exceptions queue with 3 unmatched rows and reasons ('Partial refund', 'FX fee'). On the right (5 cols) is a short ordered list, using real 1–2–3 because setup is a true sequence: 'Connect Stripe', 'Connect QuickBooks', 'Review exceptions'. Each step is one line with a plain-text time ('2 min'). The same 'Highlight decoration' toggle outlines nothing.
- ✓ Numbering appears only where order is real (setup steps), so it carries information.
- ✓ The layout follows the content's weight: the exceptions queue, which sells the product, gets the most space.
- ✓ A single surface level (the band) leaves cards and borders free to mean 'repeated item' (the queue rows).

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Asymmetric demo + list** | One idea dominates and the others support it | Clear hierarchy. Needs a real demo asset. |
| **Ordered steps (true sequence)** | Setup or a process with a real order | Numbers are earned. Only works if the order matters. |
| **Plain prose band with inline links** | Docs-like or Read-mode pages | Calmest and fastest to read. Less visual punch on marketing pages. |

**Sources:** [Impeccable – craft floor (refuse list)](https://github.com/pbakaus/impeccable) · [OpenAI – Frontend prompt instructions](https://developers.openai.com/api/docs/guides/frontend-prompt) · [Anthropic – frontend-design skill](https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md)

---

## Loading indicators that don't flash (`craft-spinner-delay`)
**Platform:** all | **Principles:** `intent-before-commit`, `perceived-performance`, `doherty-threshold`, `visibility-of-system-status`, `stable-text-metrics`, `feedback` | **Live demo:** `site/src/demos/craft/craft-spinner-delay.tsx`

**Problem:** Clicking 'Save draft' on an invoice usually takes 80–150ms but sometimes 2s. A spinner on every click flickers. No feedback leaves slow saves looking broken. When should the spinner appear, and how long should it stay?

### ✕ Don't — Instant spinner, label swapped, width jumps
On click, the 'Save draft' button's label is replaced by a 16px spinner, so the button shrinks from 104px to 40px and the 'Send invoice' button next to it slides left. On a fast 90ms save, the spinner flashes for 90ms and the label snaps back. Mock control: a latency slider (50ms / 150ms / 600ms / 2000ms) plus a 'Click 5×' auto-runner that shows the flicker.
- ✕ A sub-200ms flash reads as a glitch, and repeated flicker makes a fast app feel unstable.
- ✕ Removing the label hides what is happening, and the width change shifts neighboring controls.
- ✕ Snap-back after a tiny flash gives users no confirmation the save happened.

### ✓ Do — 200ms show-delay, 400ms minimum, label kept
The button keeps a fixed min-width of 104px. If the save takes over 200ms, the label changes to 'Saving…' with a 12px spinner before it, and that state stays at least 400ms. On completion the label reads 'Saved' with a check for 1.2s, then reverts. Fast saves (<200ms) skip the spinner and go straight to 'Saved'. The button is disabled only while the request is in flight, and requests carry an idempotency key. The same latency slider shows that 50ms and 150ms never flash, while 600ms and 2000ms show a steady 'Saving…'.
- ✓ The show-delay hides indicators for work users would never notice. The minimum duration stops a 210ms flash.
- ✓ Keeping the label (with the … glyph) and a fixed width means no layout shift and no lost meaning.
- ✓ The verb carries through: 'Save draft' → 'Saving…' → 'Saved'.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Delayed + minimum-duration indicator** | Most button actions with variable latency | Cheap and robust. Needs a small timing utility (React Suspense transitions do this natively). |
| **Optimistic update with rollback** | Success is very likely (toggles, reorder, rename) | Feels instant. Needs a rollback path and an inline error such as 'Couldn't save. Retry'. |
| **Progress with stages** | Over ~2s or multi-step work (exports, imports) | Honest about long waits. Overkill for sub-second actions. |

**Sources:** [Vercel – Web Interface Guidelines (Interactions)](https://github.com/vercel-labs/web-interface-guidelines) · [Rauno Freiberg – Web Interface Guidelines](https://interfaces.rauno.me/) · [Impeccable – polish reference](https://github.com/pbakaus/impeccable)

---

## Where keyboard focus goes after an action (`craft-focus-after-delete`)
**Platform:** desktop | **Principles:** `preserve-state`, `locus-of-attention`, `flexibility-efficiency`, `craft-floor`, `easy-reversal`, `error-recovery` | **Live demo:** `site/src/demos/craft/craft-focus-after-delete.tsx`

**Problem:** A keyboard user is clearing a list of 8 saved filters by pressing Delete on each row. Where should focus land after each deletion, and after a form submit fails?

### ✕ Don't — Focus falls to <body>
Each row has a trash icon button. After a deletion the row unmounts and focus drops to <body>. The next Tab starts at the top of the page (logo, nav: 14 stops) before reaching the list again. On the 'New filter' form, a failed submit shows red text under two fields while focus stays on the Submit button. Mock: a visible focus ring, a Tab-stop counter, and 'Delete' pressed via keyboard.
- ✕ Losing focus throws keyboard and screen-reader users back to the start of the page after every action.
- ✕ Users can't chain repeated actions (delete, delete, delete) without re-navigating each time.
- ✕ A screen reader announces nothing after the failed submit, so the errors go unnoticed.

### ✓ Do — Focus moves to the logical next target
After deleting row 3, focus moves to the new row 3, or to the previous row if the last row was deleted. When the list empties, focus goes to the 'New filter' button in the empty state. The rows support ↑/↓ to move and ⌘⌫ to delete, shown as a hint in the row's overflow menu ('Delete  ⌘⌫'). A polite live region announces 'Filter “Overdue > 30d” deleted. Undo'. On a failed submit, focus moves to the first invalid field, and its error is linked with aria-describedby. Tab-stop counter: 1 keystroke per deletion.
- ✓ Focus stays where the user's attention is, so repeated actions take one keystroke each.
- ✓ The live region and focused error make the result audible as well as visible.
- ✓ Shortcut hints in menus teach the faster path in context.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Next-item focus** | Deleting or archiving in lists and tables | Fast for repeated actions. Needs index bookkeeping when items reorder. |
| **Return to trigger** | Closing dialogs, menus and popovers | Predictable. Needs a fallback when the trigger itself was removed. |
| **First-error focus** | Form submission failures | Users land on the fix. Pair it with an error summary for long forms. |

**Sources:** [Vercel – Web Interface Guidelines (focus, forms)](https://github.com/vercel-labs/web-interface-guidelines) · [Rauno Freiberg – Web Interface Guidelines (list navigation)](https://interfaces.rauno.me/) · [W3C WAI-ARIA APG – Developing a keyboard interface](https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/)

---

## Returning to a long list on Back (`craft-scroll-restoration`)
**Platform:** mobile-web | **Principles:** `preserve-state`, `intent-before-commit`, `spatial-memory`, `user-control-freedom`, `perceived-performance` | **Live demo:** `site/src/demos/craft/craft-scroll-restoration.tsx`

**Problem:** On a phone, a user scrolls 140 items down an infinite 'Transactions' feed, taps one to see details, then hits Back. Where should they land?

### ✕ Don't — Back to the top, list refetched
The feed is client-rendered with state in memory only. On Back, the list re-mounts with a skeleton, fetches page 1 again, and lands at scrollTop 0. The 140th item is now 3 'Load more' taps away. Mock: a 375×812 phone frame with a scroll-position readout and a Back button. The toggle 'Restore scroll' is off.
- ✕ Users lose their place, and browsing becomes punishing ('pogo-sticking' costs a full re-scroll each time).
- ✕ The refetch flashes a skeleton for data the user has already seen.
- ✕ People learn to avoid opening details, or open them in new tabs, which mobile makes awkward.

### ✓ Do — Same offset, cached pages, last item marked
Loaded pages and the scroll offset are stored per history entry (history.state or a route cache keyed by URL). On Back, the feed renders from cache with no skeleton, at the exact offset, and the last-opened row gets a 1s #FFF4D6 highlight that fades. The filter ('Last 30 days · Refunds') is in the URL, so a refresh rebuilds the same view. Same mock with 'Restore scroll' on: the readout returns to 18,420px.
- ✓ Back behaves like the browser promises, so exploring details becomes cheap.
- ✓ Rendering from cache feels instant and avoids refetch flicker.
- ✓ The highlight answers 'where was I?' without a search.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Native restoration (server-rendered or framework router)** | Lists rendered on navigation with stable heights | Free when it works. Breaks with client-only fetching or variable-height virtualization. |
| **Cache + offset per history entry** | SPAs with infinite scroll | Reliable. Needs cache eviction and handling for items that changed meanwhile. |
| **Detail as overlay/sheet over the list** | Quick peeks on mobile | The list never unmounts. The overlay needs its own URL to stay shareable. |

**Sources:** [Vercel – Web Interface Guidelines (restore scroll on Back/Forward)](https://github.com/vercel-labs/web-interface-guidelines) · [MDN – History API scrollRestoration](https://developer.mozilla.org/en-US/docs/Web/API/History/scrollRestoration) · [Chrome for Developers – Preserve scroll position (bfcache)](https://web.dev/articles/bfcache)

---

## Prefetch on intent so navigation feels instant (`craft-prefetch-intent`)
**Platform:** desktop | **Principles:** `intent-before-commit`, `anticipation`, `latency-reduction`, `perceived-performance`, `doherty-threshold` | **Live demo:** `site/src/demos/craft/craft-prefetch-intent.tsx`

**Problem:** In an invoices table, opening an invoice detail fetches about 40KB of JSON and takes about 350ms. Users open many invoices in a row. How do you make each open feel instant without prefetching everything?

### ✕ Don't — Fetch starts on click
Each row is a div with onClick. The click navigates, shows a full-panel skeleton, and fetches. The skeleton is visible for 350ms on every open. Mock: a network timeline under the table shows the request starting at the 'click' marker, with a 'time to content' readout of about 380ms.
- ✕ Users wait the full round trip on every navigation, even though they signalled intent about 200–300ms earlier by hovering.
- ✕ A div with onClick also blocks ⌘-click and middle-click to open in a new tab.
- ✕ A skeleton on every open makes a fast app feel slow.

### ✓ Do — Prefetch on hover dwell, focus, or pointerdown
Each row's invoice number is a real <a href='/invoices/INV-1042'>. A prefetch fires after 65ms of hover dwell, on keyboard focus, or on pointerdown for touch, and the response is cached for 30s. Clicking renders from cache with no skeleton. The timeline shows the request starting at the 'hover' marker and finishing before the click, and 'time to content' reads about 16ms. A toggle 'Prefetch on intent' switches between the two behaviors. Only one prefetch is in flight at a time, and none runs when Save-Data is on.
- ✓ The 200–400ms between hover and click is enough to hide most of the request.
- ✓ The dwell threshold avoids firing on every row the cursor passes over.
- ✓ Real links keep new-tab, copy-link and keyboard behavior working.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Hover/focus-dwell prefetch** | Desktop lists and navigation with predictable next steps | Large perceived win. Wastes some bandwidth, so cap concurrency and respect Save-Data. |
| **Viewport prefetch (links in view)** | Small pages with few links (docs nav) | Zero-wait for likely targets. Costly on long tables. |
| **Speculation Rules (prerender)** | Multi-page sites on Chromium | Near-instant full pages. Browser support varies and prerender has side-effect risks. |

**Sources:** [Vercel – Web Interface Guidelines (performance, links)](https://github.com/vercel-labs/web-interface-guidelines) · [Next.js – Link prefetching](https://nextjs.org/docs/app/api-reference/components/link#prefetch) · [MDN – Speculation Rules API](https://developer.mozilla.org/en-US/docs/Web/API/Speculation_Rules_API)

---

## Hover styles that don't stick on touch (`craft-touch-sticky-hover`)
**Platform:** mobile-web | **Principles:** `craft-floor`, `fitts-law`, `feedback`, `consistency-standards`, `affordance` | **Live demo:** `site/src/demos/craft/craft-touch-sticky-hover.tsx`

**Problem:** A card grid lifts and highlights each card on hover. On a phone, tapping a card to open it leaves the card stuck highlighted on Back, flashes a grey box, and sometimes zooms. How do you make the same UI feel native on touch?

### ✕ Don't — Ungated :hover, default tap behavior
The CSS is .card:hover{transform:translateY(-4px);background:#EEF2FF} with no media query. On tap: a grey -webkit-tap-highlight flashes, the hover state sticks after Back, and double-tapping the small 'Save' button zooms the page. The search input is 14px, so iOS zooms on focus. Mock: a phone frame with a 'Tap' cursor; the stuck hover persists after the simulated Back.
- ✕ Touch devices emulate hover on tap, so hover styles stick until the user taps elsewhere.
- ✕ The default tap flash and double-tap zoom make the web app feel like a page, not an app.
- ✕ Inputs under 16px trigger iOS zoom, which breaks the layout mid-task.

### ✓ Do — Hover gated to fine pointers, press feedback for touch
Hover lives inside @media (hover:hover) and (pointer:fine). Touch gets :active{transform:scale(.98)} for 100ms ease-out. The CSS sets -webkit-tap-highlight-color:transparent, touch-action:manipulation on cards and buttons, font-size:16px on inputs, and user-select:none only on controls. The 'Save' button's hit area is expanded to 44×44 with a ::after inset. Same phone mock: tap gives a brief press, nothing sticks after Back, and there is no zoom.
- ✓ Feedback matches the input: hover for pointers, press for fingers.
- ✓ touch-action: manipulation removes double-tap zoom on controls while pinch-zoom still works.
- ✓ A 16px input and a 44px target remove the two most common mobile-web annoyances.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Media-query gating (hover + pointer)** | All hover effects | One-line fix. Hybrid touch laptops need testing. |
| **Press (:active) feedback for touch** | Tappable cards, buttons, rows | Feels native. Keep it subtle (scale .97–.98) and brief. |
| **Mobile-native polish pass** | Before shipping a mobile web app | Fixes tap flash, zoom, dvh and safe areas together. Must be verified on real hardware, since emulators miss sticky hover. |

**Sources:** [Emil Kowalski – mobile-native skill](https://github.com/emilkowalski/skills) · [Rauno Freiberg – Web Interface Guidelines (Touch)](https://interfaces.rauno.me/) · [Vercel – Web Interface Guidelines (touch-action, hit targets)](https://github.com/vercel-labs/web-interface-guidelines)

---

## The details polish pass (`craft-details-pass`)
**Platform:** desktop | **Principles:** `finish-browser-defaults`, `tabular-figures`, `fitts-law`, `stable-text-metrics`, `craft-floor`, `aesthetic-usability` | **Live demo:** `site/src/demos/craft/craft-details-pass.tsx`

**Problem:** A billing settings page is functionally done but feels unfinished. Which small, mechanical details separate it from a polished product, and can each be shown on its own?

### ✕ Don't — Browser defaults everywhere
The H1 'Update your billing details and payment method' breaks with one orphan word ('method'). The usage counter '1,118 → 1,121 API calls' jitters as digits change. Buttons read 'Loading...' with three periods, and the copy has straight quotes. '10 MB' wraps between the number and the unit. The 16px close icon has a 16px hit area. Opening the plan modal shifts the page 15px horizontally as the scrollbar disappears. Text selection is default blue, and the screenshot image has no edge on the white page.
- ✕ Each default is small, but together they signal an unfinished product.
- ✕ Jittering numbers and the scrollbar shift are visible motion nobody designed.
- ✕ Tiny hit areas cause misses, which users experience as 'the app ignored me'.

### ✓ Do — One toggle per technique
A plate with eight switches, each applying one fix live. (1) text-wrap: balance on headings. (2) font-variant-numeric: tabular-nums on counters. (3) the … glyph and curly quotes. (4) &nbsp; in '10 MB' and '⌘ K'. (5) hit-area expansion with ::after{inset:-8px} so the close icon is 32px. (6) scrollbar-gutter: stable on html. (7) ::selection in an accent at 25% and caret-color set to the accent. (8) an image outline of 1px rgb(0 0 0/.1) at offset −1px. A master 'All' switch compares before and after, and each switch shows its CSS line.
- ✓ Every fix is mechanical and checkable, so it belongs in a craft floor, not a taste debate.
- ✓ Toggling one at a time shows each fix's contribution, which teaches the checklist.
- ✓ Together they remove unintended motion, misclicks and default chrome.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Global base stylesheet** | New projects | Fixes most items once. Some (tabular-nums, hit areas) still need per-component use. |
| **Lint/detector rules** | Teams and agent-generated code | Catches regressions (e.g. '...' or outline-none). Can't judge visual balance. |
| **Pre-ship polish checklist** | Before release reviews | Catches the rest. Depends on discipline unless paired with lint. |

**Sources:** [Vercel – Web Interface Guidelines (content, layout, command.md)](https://github.com/vercel-labs/web-interface-guidelines) · [Jakub Krehel – Details that make interfaces feel better](https://jakub.kr/writing/details-that-make-interfaces-feel-better) · [Impeccable – craft floor (browser surfaces)](https://github.com/pbakaus/impeccable) · [Rauno Freiberg – Web Interface Guidelines](https://interfaces.rauno.me/)

---

## Navigation built from real links (`craft-real-links`)
**Platform:** desktop | **Principles:** `consistency-standards`, `jakobs-law`, `affordance`, `flexibility-efficiency`, `universal-usability` | **Live demo:** `site/src/demos/craft/craft-real-links.tsx`

**Problem:** A projects table lets users open a project by clicking its row. Power users want to open five projects in background tabs, copy a project's link, or open one with the keyboard. What markup makes that work?

### ✕ Don't — Clickable divs that call router.push
Rows are <div onClick={() => router.push('/p/' + id)}> with cursor:pointer. ⌘-click and middle-click do nothing (or navigate the current tab). Right-click has no 'Open link in new tab' or 'Copy link address'. Tab skips the rows entirely. The status bar shows no URL on hover. Mock: a right-click menu simulator, a ⌘-click counter ('tabs opened: 0'), and a Tab-order overlay.
- ✕ This breaks behaviors users learned from every other site: new tab, copy link, open in a split.
- ✕ The rows are invisible to keyboard and screen-reader users.
- ✕ Users can't tell where a click goes before committing.

### ✓ Do — An <a> per row with a stretched hit area
Each row's name cell holds <a href='/p/atlas-redesign'>Atlas redesign</a>. A ::after{position:absolute;inset:0} on the link makes the whole row clickable, while secondary row buttons (star, ⋯) sit above it with position:relative and z-index:1. ⌘-click opens background tabs ('tabs opened: 5'). The context menu offers the native link items, the status bar previews the URL, and Tab/Enter open rows. Focus shows a :focus-visible ring on the row.
- ✓ Native links get new-tab, copy, drag-to-tab, history and accessibility for free.
- ✓ The stretched-link pattern keeps a big hit area without nesting interactive elements.
- ✓ The URL preview builds trust and supports quick comparisons across tabs.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Stretched link in the primary cell** | Tables and card lists that navigate | Best semantics. Secondary actions need z-index layering. |
| **Framework Link component** | Next.js, Remix, SvelteKit apps | Adds prefetch and client transitions. It must still render an <a>. |
| **Button for actions, link for places** | Mixed rows (navigate vs mutate) | Clear rule for teams: if it changes the URL it's a link, otherwise a button. |

**Sources:** [Vercel – Web Interface Guidelines (use <a>/<Link> for navigation)](https://github.com/vercel-labs/web-interface-guidelines) · [Impeccable – audit and harden references](https://github.com/pbakaus/impeccable) · [Inclusive Components – Cards (stretched link pattern)](https://inclusive-components.design/cards/)

---

## Toolbar tooltips with warm-up (`craft-tooltip-warmup`)
**Platform:** desktop | **Principles:** `recognition-over-recall`, `flexibility-efficiency`, `discoverability`, `help-documentation`, `flow` | **Live demo:** `site/src/demos/craft/craft-tooltip-warmup.tsx`

**Problem:** An editor toolbar has 9 icon buttons (Bold, Italic, Link, Comment…). Users scan them with the mouse to find the one they want. How should tooltips time and behave?

### ✕ Don't — Same delay for every tooltip, plus traps
Every tooltip waits 700ms and fades in over 300ms. Sweeping across the toolbar shows nothing until the cursor stops, then each neighbor waits another 700ms. Disabled buttons show tooltips nobody can reach by keyboard. The 'Link' tooltip contains a clickable 'Learn more' link that vanishes when the cursor moves toward it. Mock: a delay readout and a 'sweep' auto-cursor.
- ✕ Scanning a group of icons forces a wait at every icon, which feels sluggish.
- ✕ Interactive content in hover tooltips can't be reached by pointer, keyboard or touch.
- ✕ Tooltips on disabled buttons are skipped in the tab order, so keyboard users never get the explanation.

### ✓ Do — First tooltip delayed, the rest instant
The first tooltip in the toolbar opens after 500ms with no fade-in animation. Once one is open, moving to a neighbor shows its tooltip instantly, and the 'warm' window lasts 300ms after the pointer leaves the toolbar. Each tooltip names the action plus its shortcut ('Bold  ⌘B'). Tooltips open on keyboard focus too. Disabled 'Comment' gets an inline reason in the toolbar overflow ('Comments are off for this doc') instead of a tooltip. Mock: the same sweep cursor with the readout showing 500ms, 0, 0, 0.
- ✓ The first delay avoids accidental popups. The instant follow-ups match scanning behavior.
- ✓ Shortcut hints in tooltips teach the faster path at the moment of use.
- ✓ Keeping tooltips non-interactive, and explaining disabled states elsewhere, keeps them accessible.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Delay group (warm-up / cool-down)** | Toolbars and icon rows | Best scanning feel. Needs a shared provider (Radix Tooltip.Provider skipDelayDuration). |
| **Visible labels instead of tooltips** | Fewer than ~5 actions or novice users | No discovery cost. Uses more space. |
| **Toggletip (click to open)** | Explanations or anything interactive | Works on touch and keyboard. Needs a click. |

**Sources:** [Vercel – Web Interface Guidelines (tooltip delay groups)](https://github.com/vercel-labs/web-interface-guidelines) · [Emil Kowalski – emil-design-eng skill](https://github.com/emilkowalski/skills) · [Rauno Freiberg – Web Interface Guidelines (disabled buttons, tooltips)](https://interfaces.rauno.me/)

---

## Designing against worst-case data (`craft-worst-case-content`)
**Platform:** all | **Principles:** `worst-case-content`, `recoverable-truncation`, `design-for-expansion`, `postels-law`, `graceful-degradation`, `intrinsic-layout` | **Live demo:** `site/src/demos/craft/craft-worst-case-content.tsx`

**Problem:** A team member card shows avatar, name, role, email, open tasks and last active. It looks perfect with 'Jane Doe · Designer · 3 tasks'. What happens with real data?

### ✕ Don't — Built for the demo row only
With the toggle set to 'Worst case', the card shows: 'Maximiliano Fernández-Castellanos de la Vega' overflowing past the card edge. 'devops-oncall-escalations@internal.example-corp.com' pushes the layout to 520px wide on a 375px screen. '1 tasks' is pluralized wrong. '12847 tasks' is unformatted. A broken avatar shows the alt text in a 40px circle, and 'last active: null' is printed. The 'Empty' toggle shows a blank grid with no message.
- ✕ Demo data hides every overflow, pluralization and missing-data bug until users find them.
- ✕ Unbroken strings (emails, URLs, IDs) are the most common cause of horizontal scroll on mobile.
- ✕ An unhandled empty state looks like a failure to load.

### ✓ Do — Toggle-tested: Demo, Worst, Empty, One, Huge
A dev-only segmented control switches Demo / Worst / Empty / One / Huge on the same component. With Worst: the name is clamped to 2 lines with the full name in a title attribute. The email uses overflow-wrap:anywhere and a middle-ellipsis with a Copy button. Counts read '1 task' and '12,847 tasks' (Intl.NumberFormat). A broken avatar falls back to initials on a color derived from the user id. A missing last-active date reads 'Never signed in'. Empty shows 'No teammates yet' with 'Invite teammates'. Huge (1,000 members) is virtualized. All of this is checked at 320px, 1440px and 200% zoom.
- ✓ Testing every value at its real limit turns surprises into design decisions.
- ✓ One toggle per state makes the review fast and repeatable.
- ✓ Each break is classified (Broken, Ugly or Fragile) so fixes are prioritized.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Fixture toggle in dev/Storybook** | Any data-driven component | Cheap and repeatable. Fixtures must track the real schema limits. |
| **Property-based / fuzz rendering** | Design systems with many consumers | Finds unknown unknowns. Noisy without visual diffing. |
| **Pseudo-localization** | Products shipping in several languages | Catches expansion and RTL. Doesn't cover numbers or missing data. |

**Sources:** [Emil Kowalski – break-ui skill](https://github.com/emilkowalski/skills) · [Vercel – Web Interface Guidelines (short, average, very long content)](https://github.com/vercel-labs/web-interface-guidelines) · [Impeccable – harden reference](https://github.com/pbakaus/impeccable)

---

## Self-critique: remove one accessory (`craft-remove-one-accessory`)
**Platform:** desktop | **Principles:** `subtractive-critique`, `spend-boldness-once`, `minimalist-design`, `choice-overload`, `von-restorff`, `hicks-law` | **Live demo:** `site/src/demos/craft/craft-remove-one-accessory.tsx`

**Problem:** A pricing card for the 'Team' plan is 'done', but it feels busy. How does a designer or agent decide what to take away?

### ✕ Don't — Every accessory kept
The 'Team' card has a 'MOST POPULAR' eyebrow ribbon, a glowing 2px gradient border, a sparkle emoji in the title, a '🔥 Save 20%' badge, $24 in gradient text, 9 feature bullets each with a colored check icon, a 'Compare all features →' link, plus two buttons: 'Start free trial' (filled) and 'Talk to sales' (outlined, the same size). Mock: an 'Accessory count: 9' readout and a squint-test blur toggle that shows nothing clearly winning.
- ✕ Competing ornaments cancel out, so the price and primary action no longer win the squint test.
- ✕ Gradient text, glows, emoji and ribbons are on most anti-slop refuse lists, and stacking them reads as template output.
- ✕ Two equal CTAs split the decision at the moment of commitment.

### ✓ Do — Subtract, re-squint, repeat
A step-through control removes one accessory per click, each step with a reason. 1: drop the glow border (elevation comes from the 1px ring shadow). 2: drop the emoji and the 🔥 badge, and show 'Save 20%' as plain text under the price. 3: the price goes to solid ink at 48px with tabular numerals. 4: cut the bullets to the 4 that differ from the Starter plan. 5: 'Talk to sales' becomes a text link. One signature stays: a quiet 'Most popular' label in the accent. The squint toggle now shows the price, then 'Start free trial'. Accessory count: 3.
- ✓ Subtraction gives back focus. The squint test now shows a clear first and second read.
- ✓ Each removal is justified, so the review teaches rather than imposes taste.
- ✓ Keeping one signature preserves character without the clutter.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Chanel rule (remove one before shipping)** | Every visual deliverable | Fast and repeatable. Can strip real information if applied blindly. |
| **Squint/blur test** | Checking hierarchy | Shows what wins visually. Says nothing about copy quality. |
| **Not-generic second pass (name 3 template elements, replace them)** | Marketing surfaces after a first draft | Raises distinctiveness. Takes longer and needs a clear brand direction. |

**Sources:** [Anthropic – frontend-design skill (remove one element before finishing)](https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md) · [Impeccable – distill and critique references](https://github.com/pbakaus/impeccable) · [Refactoring UI – Emphasize by de-emphasizing](https://www.refactoringui.com/)

---
