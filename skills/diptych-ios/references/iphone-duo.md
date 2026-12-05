# 18 — iPhone Duo vs Normal iPhone: folds, postures & adaptive chrome

Scope: Designing iOS apps that work natively on **normal single-screen iPhones** and adapt seamlessly to **iPhone Duo** across its four postures (**Closed**, **Open/Flat**, **Book**, **Table**) and Split View multitasking. Grounded in Apple's iOS 27.1+ Duo geometry and DuoKit/DuoLab reference patterns.

Companion files: [principles-ios.json](./principles-ios.json) · [scenarios/ios-duo.json](./scenarios/ios-duo.json) · [17-ios-liquid-glass.md](./17-ios-liquid-glass.md).

---

## 0. Geometry & Posture Matrix

| State | Display | Points | Size Class | Fold Axis | Fold Active? | System Bar Axis |
|---|---|---|---|---|---|---|
| **Normal iPhone** | Single 6.1–6.9″ | `393×852pt` | `Cw Rh` | None | No | Horizontal (top nav + bottom floating tabs) |
| **Duo Closed (Portrait)** | Outer 5.4″ | `466×678pt` | `Cw Rh` | None | No | **Vertical strip on trailing (right) edge** |
| **Duo Closed (Landscape)** | Outer 5.4″ | `678×466pt` | `Cw Ch` | None | No | **Vertical strip on trailing edge** |
| **Duo Open / Flat (Portrait)** | Inner 7.6″ | `669×951pt` | `Rw Rh` | Horizontal | Inactive | **Horizontal** *(the ONLY Duo state with horizontal bars)* |
| **Duo Open / Flat (Landscape)** | Inner 7.6″ | `951×669pt` | `Rw Rh` | Vertical | Inactive | **Vertical strip on trailing edge** |
| **Duo Book (Fold ↕)** | Inner 7.6″ | `951×669pt` | `Rw Rh` | **Vertical** | **Active** | **Vertical strip on trailing edge** |
| **Duo Table (Fold ↔)** | Inner 7.6″ | `669×951pt` | `Rw Rh` | **Horizontal** | **Active** | **Horizontal** |

```text
Normal iPhone (393×852)       Duo Closed (466×678)          Duo Book (951×669, vertical fold)
┌────────────────────┐        ┌─────────────────┬──┐        ┌──────────────┆────────────┬──┐
│  9:41        5G 🔋 │        │                 │9 │        │  Leading     ┆  Trailing  │9 │
│  < Back    Title   │        │    Content      │◀ │        │  (List /     ┆  (Detail / │◀ │
│                    │        │    (full h)     │✓ │        │   Sidebar)   ┆   Sheet /  │✓ │
│      Content       │        │                 │⋮ │        │              ┆   Alert)   │⋮ │
│                    │        │                 │  │        │              ┆            │  │
│  [ 🏠  🔍  ⚙ ]     │        │                 │🏠│        │              ┆  Fold = 0  │🏠│
└────────────────────┘        └─────────────────┴──┘        └──────────────┆────────────┴──┘
  Horizontal bars               Vertical trailing strip       50/50 split on fold + strip
```

---

## 1. The Vertical Strip Rule (Duo's signature chrome shift)

1. **Top + bottom bars merge into one vertical Liquid Glass strip** on the trailing (right) edge in every Duo state **except** inner portrait.
2. **Strip order (top → bottom):** Status / Dynamic Island → Back / Close → Pinned prominent action (`.topBarPinnedTrailing`, e.g. Done/Compose) → Toolbar actions → Spacer → Tabs at the bottom (right thumb zone).
3. **Never hand-roll a `UITabBar`.** Custom bottom bars stay horizontal, waste precious vertical height on the 5.4″ outer display, and fight the vertical strip.
4. **Title every item.** The vertical strip shows icons only; when items overflow into `•••` (low priority first, bottom → top), the overflow menu displays their text titles.
5. **Toolbar compression:** Use `.toolbarVerticalCompressionBehavior(.prefersToolbarItems)` when editing/creation tools matter more than keeping all tabs expanded — the tab bar collapses cleanly into a single tab switcher.

---

## 2. Fold & Seam Rules (Reserved Region `.fold`)

1. **Read geometry, never branch on `"isDuo"`.** Derive column counts, gutters, and placement from size classes and the `.fold` reserved region.
2. **Even columns even when flat.** Prefer 2 or 4 columns on the inner display even when flat — the user can fold into Book posture at any moment, and even columns place the gutter cleanly on the hinge instead of slicing cards or buttons in half.
3. **Never put tappable controls on the fold.** Sliders, segmented controls, and primary CTAs must live wholly inside one half. The system will NOT move custom controls off the fold for you.
4. **Scrolling prose flows across the fold.** Articles, feeds, and lists scroll through a horizontal fold without displacement. Don't artificially paginate everything just because a hinge exists.
5. **Hinge angle is for effects, never layout.** Use fold state/reserved regions for layout; use continuous hinge angle only for subtle visual polish.

---

## 3. Navigation & Multi-Pane Adaptation

1. **`TabView` + `.tabViewStyle(.sidebarAdaptable)`:**
   - Closed (`Cw`): tabs live in the trailing vertical strip.
   - Open (`Rw`): tabs promote to a floating Liquid Glass sidebar (or horizontal floating tab bar in inner portrait). Keep identical top-level sections across all postures.
2. **`NavigationSplitView` (2-column & 3-column):**
   - Closed: collapses to a standard push stack with the exact same hierarchy.
   - Open / Book: snaps to **50/50 columns** with the divider aligned to the fold. Only **detail-column** toolbar items move into the vertical strip; list-column headers stay horizontal above the list.
3. **`SubNavListDetail` (sub-navigation inside a hub):**
   - **Drill-down** for separate pages (Mail mailboxes, Settings sections): closed opens on pages; open shows `pages | list | detail`.
   - **Segmented control** for filters of one list (Needs you · Mine · All), falling back to a menu when narrow. Avoid custom glass scope bars or overloading the document title menu.
4. **`ArrangementView` (iOS 27.1):**
   - **Split:** arranges horizontally or vertically by aspect ratio, places divider on the fold, and shows only the declared `primary` view when space runs out (Closed + landscape). Never nest `NavigationSplitView` inside `ArrangementView`, and never put `ArrangementView` inside a `ScrollView`/`List`.
   - **Overlay:** floats a Liquid Glass panel over a canvas/map when flat, and automatically separates into side-by-side (Book) or top-canvas / bottom-touch-panel (Table) when folded.

---

## 4. Presentations & Split View Multitasking

1. **Use system sheets, alerts, menus, and popovers** so fold displacement works automatically:
   - **Closed:** near-full sheet; its toolbar moves to the side strip.
   - **Flat:** centered sheet (fold inactive).
   - **Book (vertical fold):** sheets and alerts slide off the hinge onto the **trailing half** (or `.presentationPlacement(.leading)` when content belongs left).
   - **Table (horizontal fold):** sheets confine to the **bottom (touch) half**; alerts move to the **top (viewing) half**.
2. **Table posture media & tools:** Top half is the viewing surface (video, preview, canvas); bottom half is the stable touch surface (scrubber, transport, timeline, keyboard). Never center a play button on the horizontal crease.
3. **Split View multitasking (first Split View on iPhone):**
   - Leading app's vertical strip sits on the **left edge**; trailing app's strip sits on the **right edge**.
   - Never assume your toolbar is always on the right; read asymmetric `safeAreaInsets` and support ⅓-width resizing without locking to portrait.

---

## Sources
- DuoLab / DuoKit reference implementation & Apple iOS 27.1 Duo design talks (`DeviceContext.swift`, `Guidance.swift`, `SystemBars.swift`)
- Apple HIG — Layout, Split Views, Multitasking & Adaptivity: https://developer.apple.com/design/human-interface-guidelines/layout
