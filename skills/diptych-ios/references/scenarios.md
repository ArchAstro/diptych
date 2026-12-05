# iOS Liquid Glass & iPhone Duo — Worked Scenarios (17)

## Liquid Glass on controls, never on content cards (`ios-lg-control-not-content`)
**Category:** ios-liquid-glass | **Platform:** ios | **Principles:** `glass-for-controls-not-content`, `no-glass-on-glass`, `figure-ground`, `reduce-transparency-parity` | **Live demo:** `site/src/demos/ios-liquid-glass/ios-lg-control-not-content.tsx`

**Problem:** You are updating an iOS workspace app to Liquid Glass. Where should glass surfaces be applied so the screen feels modern without turning into unreadable frosted soup?

### ✕ Don't — Glass stacked on glass on glass
Every list card, status badge, header, and tab bar uses translucent blurred glass over a colorful gradient wallpaper. Text inside cards loses contrast as content scrolls behind it, and controls blend into the cards.
- ✕ Stacking glass on glass destroys figure-ground separation: users cannot tell navigation chrome from scrollable content.
- ✕ Translucent cards over busy backgrounds drop body text contrast below 4.5:1.
- ✕ Every surface competes for attention, making the floating toolbar feel heavy instead of weightless.

### ✓ Do — Opaque content layer under a floating Liquid Glass control layer
Cards and list rows sit on crisp opaque surfaces with clean spacing. Only the floating top toolbar capsules, primary compose pill, and floating bottom tab bar use Liquid Glass, letting content glide cleanly underneath.
- ✓ Clear two-layer hierarchy: opaque content stays 100% legible while floating glass controls hover unmistakably above it.
- ✓ Matches Apple's .glassEffect() / .buttonStyle(.glass) architecture and saves GPU overdraw.
- ✓ Controls stand out immediately without heavy drop shadows or opaque chrome bars.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Two-layer Liquid Glass (standard)** | Any content-first iOS app (feeds, mail, docs, tasks) | Best legibility and native feel; requires keeping card surfaces solid. |
| **Clear glass over full-bleed media** | Photos, maps, and video players with rich imagery behind controls | Needs a subtle edge dimming scrim so icons stay legible over bright highlights. |
| **Reduced-transparency opaque fallback** | Accessibility Reduce Transparency or Increase Contrast is active | Drops refraction in favor of solid surfaces + 1px hairline borders; must be tested. |

**Sources:** [Apple HIG – Materials](https://developer.apple.com/design/human-interface-guidelines/materials)

---

## Floating Liquid Glass tab bar with detached search (`ios-lg-floating-tab-search`)
**Category:** ios-liquid-glass | **Platform:** ios | **Principles:** `concentric-chrome-geometry`, `glass-for-controls-not-content`, `fitts-law` | **Live demo:** `site/src/demos/ios-liquid-glass/ios-lg-floating-tab-search.tsx`

**Problem:** An iOS app has 4 primary sections plus search, and users scroll long feeds. How should the bottom tab bar and search entry behave in Liquid Glass?

### ✕ Don't — Edge-to-edge opaque tab bar blocking the feed
A heavy full-width opaque bottom bar pins 5 crowded tabs including Search, never minimizes on scroll, and eats 84pt of vertical reading space at all times.
- ✕ Wastes vertical viewport height during long reading or browsing sessions.
- ✕ Cramming Search into an ordinary tab hides the system's dedicated floating search pattern.
- ✕ Feels like an older iOS 16 bar bolted onto an iOS 26/27 app.

### ✓ Do — Floating glass tab capsule + detached search pill that minimizes on scroll
The 4 primary destinations sit in a floating Liquid Glass capsule inset from the screen edges, paired with a separate circular glass Search pill on the trailing side. Scrolling down smoothly minimizes the bar into a compact pill.
- ✓ Detached Search (Tab(role: .search)) is immediately reachable by the right thumb without crowding primary tabs.
- ✓ Minimizing on scroll (.tabBarMinimizeBehavior(.onScrollDown)) reclaims screen height while keeping navigation 1 tap away.
- ✓ Content flows visibly beneath the inset capsule, reinforcing spatial depth.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Floating capsule + detached search pill** | 3–4 peer destinations plus frequent search | Native iOS 26+ idiom; keep tab labels short so the capsule stays balanced. |
| **Sidebar-adaptable TabView** | Apps that also run on iPad or iPhone Duo inner display | Promotes cleanly to a floating sidebar on regular width with zero extra code. |
| **Fixed compact bar (no minimize)** | Short non-scrolling utility screens or live toolbars | Avoids motion on screens that barely scroll. |

**Sources:** [Apple HIG – Tab Bars](https://developer.apple.com/design/human-interface-guidelines/tab-bars)

---

## Glass tint restraint & legibility over busy media (`ios-lg-legibility-tint`)
**Category:** ios-liquid-glass | **Platform:** ios | **Principles:** `glass-tint-scarcity`, `reduce-transparency-parity`, `von-restorff` | **Live demo:** `site/src/demos/ios-liquid-glass/ios-lg-legibility-tint.tsx`

**Problem:** Floating glass buttons sit over scrolling photos and colored banners. How do you keep icons legible and highlight the primary action without turning the toolbar into a rainbow?

### ✕ Don't — Tinted rainbow pills and low-contrast clear glass
Every toolbar button is tinted a different saturated color (blue Back, purple Filter, green Share, orange More), while a clear glass caption sits directly over a bright white photo highlight with no scrim.
- ✕ When every glass button is tinted, the primary action loses prominence (Von Restorff failure).
- ✕ Clear glass over bright photography drops icon/text contrast below 3:1.
- ✕ Saturated tint fills fight the underlying media instead of adapting to it.

### ✓ Do — Neutral glass for navigation, one prominent tint, subtle edge scrim
Back, Share, and More use neutral adaptive Liquid Glass over a soft top edge feathering scrim. Only the single primary action ('Save') uses .buttonStyle(.glassProminent) with the brand accent tint.
- ✓ One prominent tinted pill gives the eye an unmistakable primary target.
- ✓ Neutral glass + soft edge scrim guarantees ≥ 4.5:1 contrast over both bright and dark imagery.
- ✓ Matches Apple's tint restraint rules and survives Reduce Transparency cleanly.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Neutral glass + 1 prominent accent pill** | Toolbars and sheets with one clear commit action | Clear hierarchy; resists feature teams adding 'just one more' colored button. |
| **Adaptive scroll-edge dimming scrim** | Full-bleed photos, maps, or hero headers scrolling behind glass | Preserves edge-to-edge feel while guaranteeing contrast on bright frames. |
| **High-contrast opaque fallback** | Reduce Transparency / Increase Contrast is enabled | Switches glass to solid surface + 1px border automatically. |

**Sources:** [Apple HIG – Materials](https://developer.apple.com/design/human-interface-guidelines/materials)

---

## Concentric corner radii on floating sheets and pills (`ios-lg-concentric-chrome`)
**Category:** ios-liquid-glass | **Platform:** ios | **Principles:** `concentric-chrome-geometry`, `concentric-radii` | **Live demo:** `site/src/demos/ios-liquid-glass/ios-lg-concentric-chrome.tsx`

**Problem:** A floating bottom card and its inner buttons sit inside a modern rounded iPhone screen. How should radii and edge margins relate to the display corners?

### ✕ Don't — Mismatched sharp corners jammed against the bezel
A floating sheet uses an 8px border-radius with 4px outer margin against the 41px screen corner, and its inner button repeats the same 8px radius, creating awkward visual pinching at every corner.
- ✕ Non-concentric radii create uneven wedge-shaped gaps between the display bezel, sheet, and inner controls.
- ✕ Tight 4px outer margins collide with the curved display corners on modern iPhones.
- ✕ Breaks the organic, machined geometry that defines Liquid Glass.

### ✓ Do — Concentric nesting: inner radius = outer radius − padding
The floating glass sheet sits 10px inside the 41px display corner with a 31px concentric radius, and its inner action capsule sits 10px inside that with a 21px (or full capsule) radius.
- ✓ Parallel curves keep an even ribbon of breathing room from bezel → sheet → control.
- ✓ Feels native to iOS 26/27 hardware geometry without needing extra borders.
- ✓ Eliminates corner clipping near the home indicator and curved screen edges.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Strict concentric math (inner = outer − pad)** | Floating sheets, grouped cards, and inset containers | Requires knowing container padding; CSS/SwiftUI ContainerRelativeShape automates it. |
| **Capsule pills inside rounded containers** | Buttons, search bars, and floating toolbars | Capsules harmonize naturally with any large outer radius. |
| **Full-bleed attached sheet** | Standard bottom sheets anchored to the bottom edge | Top corners use large sheet radius while bottom corners match the device screen. |

**Sources:** [Apple HIG – Layout](https://developer.apple.com/design/human-interface-guidelines/layout)

---

## Grouping sibling controls in a GlassEffectContainer (`ios-lg-morphing-container`)
**Category:** ios-liquid-glass | **Platform:** ios | **Principles:** `no-glass-on-glass`, `gestalt-common-region`, `glass-for-controls-not-content` | **Live demo:** `site/src/demos/ios-liquid-glass/ios-lg-morphing-container.tsx`

**Problem:** A toolbar has related actions (Bold, Italic, Link) plus an expandable contextual menu. Should each button be an isolated glass bubble or share a unified glass container?

### ✕ Don't — Disconnected glass bubbles with competing shadows
Five separate circular glass buttons float with uneven gaps, each casting its own blur and shadow, and tapping More spawns a jarring detached rectangle.
- ✕ Isolated bubbles visually fragment related actions (violates Gestalt Proximity / Common Region).
- ✕ Separate blur passes cost more GPU work and create harsh overlapping edges.
- ✕ No spatial continuity when expanding or toggling secondary tools.

### ✓ Do — Unified GlassEffectContainer with fluid capsule grouping
Related formatting tools live inside one shared Liquid Glass capsule (GlassEffectContainer) with a single coherent refraction surface; tapping More smoothly expands the capsule to reveal secondary tools.
- ✓ One shared glass capsule communicates functional grouping immediately.
- ✓ Expanding in-place preserves spatial origin and feels fluid and physical.
- ✓ Reduces visual noise from 5 competing chrome shapes to 1 calm pill.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Shared GlassEffectContainer capsule** | 2–5 related toolbar actions or toggle groups | Cleanest visual rhythm; keep group under 5 items before overflowing. |
| **Split primary + secondary capsules** | One primary commit action sits beside 2–3 utility actions | Separates primary CTA from utilities without scattering individual buttons. |
| **Morphing FAB → action sheet** | Single create button expands into 3–4 creation types | High delight; ensure instant fallback under Reduce Motion. |

**Sources:** [Apple SwiftUI – GlassEffectContainer](https://developer.apple.com/documentation/swiftui/)

---

## Reduce Transparency & Increase Contrast fallback (`ios-lg-reduce-transparency`)
**Category:** ios-liquid-glass | **Platform:** ios | **Principles:** `reduce-transparency-parity`, `wcag-contrast`, `glass-for-controls-not-content` | **Live demo:** `site/src/demos/ios-liquid-glass/ios-lg-reduce-transparency.tsx`

**Problem:** A user enables Reduce Transparency or Increase Contrast in iOS Accessibility settings. What happens to your Liquid Glass bars and floating pills?

### ✕ Don't — Hardcoded opacity blur that ignores accessibility settings
Custom frosted bars keep `backdrop-filter: blur(18px)` at 55% opacity even when Reduce Transparency is on, leaving busy text bleeding through behind toolbar icons.
- ✕ Users enable Reduce Transparency specifically because translucent blur triggers visual fatigue or makes text unreadable.
- ✕ Ignoring the OS preference breaks trust and fails iOS accessibility review.
- ✕ Without a fallback border, opaque bars can merge invisibly into the page background.

### ✓ Do — Crisp opaque surface + 1px hairline border under Reduce Transparency
Toggle Reduce Transparency: every Liquid Glass capsule switches cleanly to a solid high-contrast surface with a 1px `--line-strong` border and crisp ink, maintaining exact layout geometry and zero bleed-through.
- ✓ Guarantees 7:1+ contrast with zero background visual noise.
- ✓ Preserves identical hit targets, radii, and layout — nothing jumps.
- ✓ Respects both `@Environment(\.accessibilityReduceTransparency)` in SwiftUI and `@media (prefers-reduced-transparency: reduce)` on the web.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **System .glassEffect() automatic fallback** | Native SwiftUI / UIKit apps using Apple's glass APIs | Free automatic compliance; still test in Simulator with Reduce Transparency on. |
| **Token-swapped opaque surface + 1px border** | Custom chrome or web/hybrid Liquid Glass components | Requires an explicit media query or environment check, but gives exact contrast control. |
| **Opaque-first with progressive glass enhancement** | Content-heavy reading apps where legibility is paramount | Safest baseline; glass is layered only when supported and permitted. |

**Sources:** [Apple HIG – Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility)

---

## Triple-deep menus in Liquid Glass (Domains → Sub-pages → Content) (`ios-lg-triple-deep-nav`)
**Category:** ios-liquid-glass | **Platform:** ios | **Principles:** `glass-for-controls-not-content`, `no-glass-on-glass`, `posture-driven-adaptation`, `recognition-over-recall` | **Live demo:** `site/src/demos/ios-liquid-glass/ios-lg-triple-deep-nav.tsx`

**Problem:** A complex multi-product app (like Stripe: Payments → Disputes, Billing → Invoices, Developers → Webhooks) has 3 levels: top-level domains, sub-sections, and main content. How do you model this cleanly in Liquid Glass without stacking glass bars?

### ✕ Don't — Stacked glass bars + nested accordion drawer
A floating glass bottom tab bar holds top-level domains, a second floating glass pill strip at the top scrolls sub-sections horizontally, and a third glass filter bar floats below that — burying the main content under three competing translucent layers.
- ✕ Stacking three floating glass chrome layers steals ~40% of the screen and violates 'never stack glass on glass'.
- ✕ Horizontal scrolling sub-nav pills hide sibling destinations off-screen and fail to adapt when unfolded.
- ✕ Users lose spatial orientation between domain (L1), sub-section (L2), and content (L3).

### ✓ Do — Single Liquid Glass TabSection sidebar (open) → clean drill-down stack (compact)
Toggle Open (Duo/iPad) vs Compact (iPhone): on regular width, one floating Liquid Glass sidebar uses collapsible TabSection headers (Payments, Billing, Developers) with sub-pages nested inside, beside an opaque L3 main content canvas. On compact width, the floating glass tab bar (plus detached Search) opens a clean drill-down list → detail stack with zero stacked glass bars.
- ✓ All navigation lives in ONE Liquid Glass layer while L3 main content stays crisp and opaque.
- ✓ Collapsible TabSections expose L1 domains and L2 sub-pages simultaneously in 1 tap on wide screens.
- ✓ Identical SwiftUI TabView(.sidebarAdaptable) + TabSection hierarchy adapts automatically from iPhone to iPhone Duo and iPad.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **TabView(.sidebarAdaptable) + TabSection (recommended)** | Multi-product SaaS apps (Stripe, Linear, GitHub) with 3–6 domains and 2–5 sub-pages each | Single native glass sidebar when wide; clean tab + drill-down when compact. Keep section depth to 2 levels inside the sidebar. |
| **3-column NavigationSplitView (Domains \| List \| Detail)** | Email, docs, or settings where users constantly scan lists alongside details | Great for rapid list triage; collapses to a 3-deep push stack when compact. |
| **Top-level tabs + detached Search jump** | Compact phones where power users jump directly to deep sub-pages (e.g. 'Webhooks') | Tab(role: .search) bypasses 2 taps of drill-down without adding chrome. |

**Sources:** [Apple HIG – Sidebars & Tab Bars](https://developer.apple.com/design/human-interface-guidelines/sidebars) · [SwiftUI – TabSection & sidebarAdaptable](https://developer.apple.com/documentation/swiftui/tabsection)

---

## Duo vertical trailing strip vs custom horizontal tab bar (`ios-duo-vertical-strip`)
**Category:** ios-duo | **Platform:** ios | **Principles:** `duo-vertical-strip-axis`, `fitts-law`, `posture-driven-adaptation` | **Live demo:** `site/src/demos/ios-duo/ios-duo-vertical-strip.tsx`

**Problem:** On a normal iPhone, navigation sits at the top and tabs sit at the bottom. On iPhone Duo (Closed 5.4″ outer display or Open landscape), how should system bars be arranged?

### ✕ Don't — Custom horizontal top + bottom bars fighting the Duo
A hand-rolled UITabBar stays horizontal at the bottom while a custom header sits at the top on the 466×678pt outer display, squeezing content into a tiny horizontal letterbox and clashing with the Duo's vertical strip.
- ✕ Custom horizontal bars consume ~150pt of the shorter 678pt outer display height.
- ✕ Fights muscle memory: every native Duo app merges top + bottom chrome into the right-edge vertical strip.
- ✕ Leaves primary actions out of the right thumb's natural arc.

### ✓ Do — System vertical Liquid Glass strip on the trailing edge
Top and bottom chrome merge into a single 56pt vertical Liquid Glass strip on the right edge: Status/Dynamic Island, Back, pinned primary action, toolbar icons, spacer, and tabs at the bottom in the right thumb zone. Toggle Normal iPhone ↔ Duo Closed to feel the adaptation.
- ✓ Reclaims 100% of vertical reading height on the outer 5.4″ screen.
- ✓ Places Back, primary action, and tabs along one ergonomic right-thumb column.
- ✓ Happens automatically when you use native TabView + NavigationStack instead of custom bars.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Native TabView + Toolbar (automatic strip)** | All standard iOS apps targeting both iPhone and iPhone Duo | Zero custom layout code; requires titling every item for overflow menus. |
| **Horizontal bars in inner portrait only** | Duo Open in portrait (669×951pt) — the only Duo state with horizontal bars | System switches axis automatically; never hardcode bar orientation. |
| **Immersive full-bleed mode** | Full-screen video or photo viewer with no interactive controls under the bar | OK only when nothing tappable sits under the strip area; keep a floating Close pill. |

**Sources:** [iPhone Duo System Bars (iOS 27.1)](https://developer.apple.com/design/human-interface-guidelines/layout)

---

## Tab bar adapting to floating Liquid Glass sidebar when unfolded (`ios-duo-tabs-to-sidebar`)
**Category:** ios-duo | **Platform:** ios | **Principles:** `posture-driven-adaptation`, `duo-vertical-strip-axis`, `glass-for-controls-not-content` | **Live demo:** `site/src/demos/ios-duo/ios-duo-tabs-to-sidebar.tsx`

**Problem:** A user unfolds iPhone Duo from the compact outer display (466pt) to the regular-width inner display (951pt). How should top-level tab navigation adapt?

### ✕ Don't — Stretched iPhone bottom tab bar across a 7.6″ screen
Unfolding the Duo simply stretches the 4-tab bottom bar across 951pt of width with huge empty gaps between icons, leaving the wide canvas underused and forcing thumbs to reach across the fold.
- ✕ Stretching a phone layout wastes regular-width space and makes tab targets awkwardly spread out.
- ✕ Breaks consistency with native iPadOS / iOS 27 regular-width apps.
- ✕ Middle tabs land dangerously close to the center vertical fold.

### ✓ Do — TabView(.sidebarAdaptable): trailing strip closed → floating glass sidebar open
Closed, tabs sit in the trailing vertical strip. Unfolded to regular width, the same Tab hierarchy automatically promotes to a floating Liquid Glass sidebar on the leading edge while content grids split evenly across the fold.
- ✓ Identical top-level sections in every posture — zero relearning when opening or closing the device.
- ✓ Floating glass sidebar keeps navigation scannable with icons + full titles while leaving the fold clean.
- ✓ One modifier (.tabViewStyle(.sidebarAdaptable)) handles Normal iPhone, Duo Closed, and Duo Open.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **TabView + .tabViewStyle(.sidebarAdaptable)** | Apps with 4–7 top-level sections or secondary subsections | Best open-state ergonomics; requires clear section titles. |
| **Vertical strip (landscape) / floating bottom bar (portrait)** | Focused 3–4 tab consumer apps that don't need a sidebar | Maximizes canvas width; keep tab count ≤ 4. |
| **Collapsible sidebar behind toggle** | Inner portrait (669×951pt) where width is tighter than landscape | Preserves two-column content room without losing sidebar access. |

**Sources:** [Apple HIG – Tab Bars & Sidebars](https://developer.apple.com/design/human-interface-guidelines/tab-bars)

---

## List + Detail snapping 50/50 across the Book fold (`ios-duo-list-detail-fold`)
**Category:** ios-duo | **Platform:** ios | **Principles:** `fold-reserved-region`, `posture-driven-adaptation`, `duo-vertical-strip-axis` | **Live demo:** `site/src/demos/ios-duo/ios-duo-list-detail-fold.tsx`

**Problem:** An inbox or issue tracker shows a list and a detail view. How should it transition between Normal iPhone / Duo Closed and Duo Book posture (vertical fold)?

### ✕ Don't — Giant full-width list or column divider misaligned off the fold
Unfolded in Book posture, either the list stretches across the entire 951pt screen (forcing a push transition to read one message) OR a fixed 320pt sidebar leaves the detail column straddling the center fold.
- ✕ A 320pt fixed list puts the detail view's headline and buttons directly across the physical crease.
- ✕ Stretching a single-column list wastes the dual-pane advantage of opening the Duo.
- ✕ Detail toolbar actions end up stranded far from the trailing vertical strip.

### ✓ Do — NavigationSplitView: push stack closed → 50/50 fold-aligned columns in Book
Closed, NavigationSplitView collapses to a standard push stack. In Book posture, it snaps to two 50/50 columns with the divider directly on the fold: the list keeps its own horizontal header on the left half, while detail content owns the right half and contributes its actions to the trailing strip.
- ✓ Zero text or controls cross the physical hinge.
- ✓ Same navigation hierarchy open and closed — state is preserved across folding.
- ✓ Search stays anchored over the list column it actually filters.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **2-column NavigationSplitView (fold-snapped)** | Inbox, messages, notes, issues, settings | Ideal 50/50 balance in Book; collapses cleanly to push stack when closed. |
| **3-column NavigationSplitView** | Deep hierarchies (Accounts → Folders → Message) | In Book, sidebar + list share the leading half while detail owns the trailing half. |
| **System sidebar toggle for full-width detail** | Code diffs or long documents needing full 7.6″ width | Uses the system sidebar button (like Mail) rather than a custom collapse control. |

**Sources:** [Apple HIG – Split Views](https://developer.apple.com/design/human-interface-guidelines/split-views)

---

## Sheets and alerts displacing cleanly off an active fold (`ios-duo-sheet-displacement`)
**Category:** ios-duo | **Platform:** ios | **Principles:** `system-fold-displacement`, `fold-reserved-region`, `table-posture-view-touch-split` | **Live demo:** `site/src/demos/ios-duo/ios-duo-sheet-displacement.tsx`

**Problem:** A user taps Share, Edit, or Delete while holding iPhone Duo in Book (vertical fold) or Table (horizontal fold) posture. Where should sheets and alerts appear?

### ✕ Don't — Custom centered modal straddling the physical hinge
A hand-rolled overlay centers a 460pt modal and a Confirm/Delete alert dead-center across the screen, slicing the title, form inputs, and Delete button directly in half across the crease.
- ✕ Buttons sitting on the crease are awkward to tap and visually distorted when folded.
- ✕ Custom overlays bypass iOS 27's automatic fold displacement.
- ✕ In Table posture, putting a confirmation sheet on the angled top half makes typing and tapping painful.

### ✓ Do — System sheet/alert with automatic fold displacement
Toggle Closed / Flat / Book / Table: in Flat, the sheet centers calmly; in Book, the sheet and alert slide off the fold onto the trailing half (or leading via .presentationPlacement); in Table, the sheet anchors to the bottom touch half while alerts move to the top viewing half.
- ✓ Zero controls ever land on the fold.
- ✓ Table posture puts interactive sheets under the user's hands (bottom) and glanceable alerts in the eyeline (top).
- ✓ Free when using native .sheet, .alert, .popover, and .contextMenu.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Default system presentation displacement** | 90% of sheets, alerts, popovers, and context menus | Automatic across all 4 postures; zero custom coordinate math. |
| **.presentationPlacement(.leading / .trailing)** | A sheet has a semantic side (e.g. inspector next to a canvas) | Respects the user's spatial context while still avoiding the fold. |
| **Coupled preview + context menu displacement** | Long-pressing an item near the hinge | Move preview and menu together onto the same half so they stay visually linked. |

**Sources:** [Apple HIG – Sheets](https://developer.apple.com/design/human-interface-guidelines/sheets)

---

## Even-column grids with a fold gutter (even when flat) (`ios-duo-grid-even-columns`)
**Category:** ios-duo | **Platform:** ios | **Principles:** `fold-reserved-region`, `posture-driven-adaptation` | **Live demo:** `site/src/demos/ios-duo/ios-duo-grid-even-columns.tsx`

**Problem:** A photo library, dashboard, or template gallery renders a card grid on iPhone Duo's inner display. How many columns should it use?

### ✕ Don't — Odd 3-column grid slicing the middle column across the hinge
A 3-column grid looks fine on a flat tablet, but on iPhone Duo the entire middle column of photos, titles, and action buttons sits squarely over the vertical fold.
- ✕ Every row has a card bent in half when the user folds into Book posture.
- ✕ Even when flat, the user can partially fold the device at any moment — reflowing from 3 to 2 columns mid-gesture causes jarring layout jumps.
- ✕ Tap targets centered on the middle column land directly in the fold reserved region.

### ✓ Do — Even 2- or 4-column grid with the hinge gutter on center
The grid uses 2 columns per half (4 total) with outer margins preserved and the center gutter widened to match the fold frame — even when flat. Folding into Book posture requires zero column reflow.
- ✓ Zero tiles ever cross the fold in either Flat or Book posture.
- ✓ Folding feels continuous and rock-solid because no cards jump between rows.
- ✓ Horizontal folds (Table/Portrait) let rows scroll smoothly through the crease without artificial gaps.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Even columns (2 or 4) + widened center gutter** | Card grids, photo galleries, dashboards on inner landscape/Book | Eliminates fold crossing and posture-change reflow. |
| **Single-column or 2-column compact grid** | Duo Closed (466pt) or Normal iPhone (393pt) | Maintains comfortable card width and tap targets. |
| **Two-page book spread** | Long-form books or slide decks in Book posture | Each half acts as a page with the fold as the gutter; don't force pagination on continuous feeds. |

**Sources:** [iPhone Duo Grid & Fold Guidance](https://developer.apple.com/design/human-interface-guidelines/layout)

---

## Table posture: viewing surface on top, touch controls on bottom (`ios-duo-table-posture`)
**Category:** ios-duo | **Platform:** ios | **Principles:** `table-posture-view-touch-split`, `fold-reserved-region`, `posture-driven-adaptation` | **Live demo:** `site/src/demos/ios-duo/ios-duo-table-posture.tsx`

**Problem:** A user folds iPhone Duo horizontally into Table posture (like a mini laptop) to watch a video, review a prototype, or edit audio. Where do the media and controls go?

### ✕ Don't — Full-bleed video with play/scrubber centered on the horizontal crease
The video spans both halves and places the play/pause button and timeline scrubber right across the horizontal fold, bending the subject and making scrubbing clumsy.
- ✕ The horizontal crease cuts straight through the video frame and play button.
- ✕ Reaching up to tap controls on an angled top screen wobbles the device.
- ✕ Ignores the ergonomic gift of Table posture: a built-in stand plus a flat touch deck.

### ✓ Do — Top half = unobstructed view, bottom half = stable glass touch deck
In Table posture, the video/canvas moves cleanly into the angled top half while the scrubber, transport buttons, and queue move into the flat bottom half as a dedicated Liquid Glass touch surface. Move only the controls; keep the video steady.
- ✓ Top half stays 100% unobstructed and angled toward the user's eyes.
- ✓ Bottom half acts as a rock-solid resting touch deck for scrubbing and playback controls.
- ✓ Zero interactive controls cross the horizontal fold.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Top view / bottom touch deck (Table posture)** | Video players, camera preview, audio/video editors, presentations | Highest ergonomic comfort; keep transitions smooth when folding from Flat. |
| **Leading video / trailing controls (Book posture)** | Vertical fold held like a book with right-thumb playback | Keeps controls in the right thumb zone while media fills the left half. |
| **Full-bleed + floating bottom glass controls (Flat)** | Unfolded flat or normal iPhone landscape | Maximizes canvas when no fold is active. |

**Sources:** [iPhone Duo Table Posture Guidance](https://developer.apple.com/design/human-interface-guidelines/layout)

---

## ArrangementView(.overlay): floating card → side-by-side on fold (`ios-duo-arrangement-overlay`)
**Category:** ios-duo | **Platform:** ios | **Principles:** `posture-driven-adaptation`, `fold-reserved-region`, `glass-for-controls-not-content` | **Live demo:** `site/src/demos/ios-duo/ios-duo-arrangement-overlay.tsx`

**Problem:** A map, canvas, or design tool pairs a full-bleed background canvas with a foreground inspector/search card. How should it adapt from Normal iPhone / Flat to Book and Table postures?

### ✕ Don't — Floating inspector card stuck centered over the hinge
A fixed floating card hovers in the center-bottom of the map across every posture, landing straight across the vertical fold in Book posture and obscuring the map's center pin.
- ✕ Leaves interactive search/filter controls straddling the vertical hinge.
- ✕ Wastes the second half of the display instead of letting the map breathe.
- ✕ Requires fragile manual coordinate hacks if not built on ArrangementView.

### ✓ Do — ArrangementView(.overlay) separating cleanly on active fold
When Flat or Closed, the Liquid Glass panel floats over the map at the leading/bottom edge. Folded into Book, ArrangementView separates them side-by-side (panel leading, map trailing). Folded into Table, the map takes the top half and the panel takes the bottom touch half.
- ✓ One declarative container handles Closed, Flat, Book, and Table automatically.
- ✓ Neither the map's focal point nor the inspector's controls ever sit on the crease.
- ✓ Keeps the foreground panel in Liquid Glass as true control-layer chrome.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **ArrangementView(.overlay)** | Foreground control panel over a map, canvas, or 3D viewport | Automatic fold separation; never nest inside a ScrollView or wrap a NavigationSplitView. |
| **ArrangementView(.split)** | Two peer views that must stay visible together (e.g. editor + preview) | Declare the primary view so it survives Closed + landscape. |
| **Standard .inspector() modifier** | Optional metadata sidebar that can be dismissed completely | Best for document editors where the inspector isn't always open. |

**Sources:** [iOS 27.1 ArrangementView Guidance](https://developer.apple.com/design/human-interface-guidelines/layout)

---

## Vertical strip priority, pinned primary action & overflow (`ios-duo-toolbar-overflow`)
**Category:** ios-duo | **Platform:** ios | **Principles:** `title-every-strip-item`, `duo-vertical-strip-axis`, `hicks-law` | **Live demo:** `site/src/demos/ios-duo/ios-duo-toolbar-overflow.tsx`

**Problem:** An editor has 6 toolbar actions plus 4 tabs. On iPhone Duo's 56pt vertical strip, vertical space is limited — how do you prevent clipped icons and mystery overflow?

### ✕ Don't — Unlabeled icon soup clipped at the bottom of the strip
All 6 toolbar buttons and 4 tabs are crammed into the vertical strip with equal priority and no titles. On the 678pt outer display, Done gets pushed off-screen and the overflow menu shows blank or cryptic icons.
- ✕ Users lose their primary commit action (Done/Save) when height shrinks.
- ✕ Without explicit visibilityPriority, critical actions like Undo disappear before rare actions like Export.
- ✕ Missing item titles leave the ••• overflow menu unusable.

### ✓ Do — Pinned primary action, visibilityPriority, titled overflow & tab compression
Done is pinned at the top (.topBarPinnedTrailing), frequent tools (Undo, Markup) carry high priority, low-priority items overflow cleanly bottom-to-top into ••• with full text titles, and editing mode can collapse tabs into a single switcher (.prefersToolbarItems).
- ✓ Primary and high-frequency actions never disappear regardless of posture.
- ✓ Overflow menu is scannable because every ToolbarItem has a clear text title.
- ✓ Wide controls (like segmented controls) stay in the content header instead of squeezing into a 56pt strip.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Pinned primary + visibilityPriority overflow** | Any screen with > 3 toolbar actions on Duo | Predictable graceful degradation; requires assigning priorities thoughtfully. |
| **.toolbarVerticalCompressionBehavior(.prefersToolbarItems)** | Creation/editing screens where tools matter more than tab switching | Collapses tabs to a 1-tap switcher so more tools stay visible. |
| **Content-header segmented control** | Wide controls (view switcher, filter segments) | Keeps wide controls horizontal inside content rather than breaking the 56pt strip. |

**Sources:** [Apple HIG – Toolbars](https://developer.apple.com/design/human-interface-guidelines/toolbars)

---

## Split View multitasking: asymmetric left/right vertical strips (`ios-duo-split-apps`)
**Category:** ios-duo | **Platform:** ios | **Principles:** `asymmetric-split-view-insets`, `duo-vertical-strip-axis`, `posture-driven-adaptation` | **Live demo:** `site/src/demos/ios-duo/ios-duo-split-apps.tsx`

**Problem:** iPhone Duo brings side-by-side Split View to iPhone for the first time. Your app can run as either the leading (left) or trailing (right) app. What breaks if you hardcode right-edge padding?

### ✕ Don't — Hardcoded right-edge padding overlapping the left app's strip
The app assumes the vertical strip is always on the right edge (padding-right: 64pt). When placed on the left half of Split View, iOS puts the leading app's strip on the LEFT edge — covering the app's leading text and leaving a 64pt dead gap on the right.
- ✕ Leading Split View apps place their vertical strip on the left outer edge; trailing apps place it on the right outer edge.
- ✕ Hardcoded right-side offsets cause text overlap on the left and wasted space on the center divider.
- ✕ Locking orientation or assuming fixed screen widths breaks ⅓ and ½ Split View resizing.

### ✓ Do — Asymmetric safeAreaInsets adapting to leading or trailing Split View
Toggle Leading vs Trailing Split View: the app reads asymmetric safeAreaInsets automatically, insetting content away from whichever outer edge holds its vertical strip, and reflows cleanly down to ⅓ width with drag-and-drop support.
- ✓ Content never collides with the vertical strip on either side.
- ✓ Works seamlessly across full-screen, 50/50 Split View, and ⅓/⅔ splits.
- ✓ Respects user multitasking without portrait locks.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Read asymmetric safeAreaInsets** | Every iOS app supporting Duo / iPad multitasking | Zero hardcoded edge assumptions; test both leading and trailing slots. |
| **Responsive ⅓-width compact layout** | App is resized to a narrow Split View column | Collapses multi-column interiors smoothly without horizontal clipping. |
| **Drag & drop between split apps** | Tasks, notes, files, images, and links | Turns Split View into a real workflow multiplier. |

**Sources:** [Apple HIG – Multitasking](https://developer.apple.com/design/human-interface-guidelines/multitasking)

---

## Sub-navigation inside a hub: drill-down vs segmented filters (`ios-duo-subnav-adaptation`)
**Category:** ios-duo | **Platform:** ios | **Principles:** `posture-driven-adaptation`, `recognition-over-recall`, `consistency-and-standards` | **Live demo:** `site/src/demos/ios-duo/ios-duo-subnav-adaptation.tsx`

**Problem:** Inside a single tab (like Work, Settings, or Pull Requests), users switch between sub-views and open a detail item. When should you use drill-down vs segmented controls vs custom glass scope bars?

### ✕ Don't — Custom floating glass scope bar & overloaded title menu
Separate settings sections are crammed into a non-standard floating glass scope bar above the list, or hidden inside the navigation title menu (which HIG reserves for document actions like Rename/Export).
- ✕ Custom glass scope bars don't adapt cleanly to Duo's narrow Closed display or 3-column Open layout.
- ✕ Overloading the title menu for navigation breaks Apple HIG semantics and hides destinations.
- ✕ Forces users to hunt for sub-pages instead of using familiar iOS Mail/Settings idioms.

### ✓ Do — Drill-down for separate pages; segmented control for filters of one list
Switch between Settings (separate pages → drill-down: pages list when closed, 3-column pages | list | detail when open) and Pull Requests (filters of one list → segmented control 'Needs you · Mine · All' collapsing to a menu when narrow).
- ✓ Matches Apple's exact semantic split: peer pages use NavigationSplitView drill-down; list filters use segmented controls.
- ✓ Every posture (Normal iPhone, Duo Closed, Duo Open) gets an idiomatic, zero-custom-chrome layout.
- ✓ System sidebar toggle lets detail expand full-width when reading code diffs or long threads.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Drill-down (NavigationSplitView)** | Separate pages or distinct collections (Mailboxes, Settings, Workspaces) | Best for 4+ distinct destinations; opens to 3 columns when unfolded. |
| **Segmented control → menu fallback** | 2–4 filters of one shared list (Needs you · Mine · All) | Fast 1-tap switching; gracefully falls back to a menu when narrow. |
| **Searchable scope bar** | Filtering only inside an active search session | Use only within .searchable(), never as persistent top-level nav. |

**Sources:** [DuoKit SubNavListDetail & Apple HIG](https://developer.apple.com/design/human-interface-guidelines/segmented-controls)

---
