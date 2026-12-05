# 17 — iOS Liquid Glass: materials, floating chrome & legibility

Scope: Apple's **Liquid Glass** design language (iOS 26 / iOS 27+), covering the separation of floating control chrome from opaque content surfaces, concentric geometry, scroll-edge adaptation, tint restraint, and accessibility fallbacks.

Companion files: [principles-ios.json](./principles-ios.json) · [scenarios/ios-liquid-glass.json](./scenarios/ios-liquid-glass.json) · [18-iphone-duo.md](./18-iphone-duo.md).

---

## 0. TL;DR (the 6 non-negotiable rules)

1. **Glass is for navigation and controls, never content.** Apply `.glassEffect()` / `.buttonStyle(.glass)` to floating bars, toolbars, popovers, and floating action pills. Keep cards, lists, articles, and media on opaque or solid tinted surfaces.
2. **Never stack glass on glass on glass.** Two translucent layers muddy legibility and break depth cues. Group adjacent controls inside one `GlassEffectContainer` instead of nesting glass sheets inside glass cards.
3. **Reserve `.glassProminent` + tint for one primary action.** Un-tinted clear/regular glass lets underlying content breathe; tinting every pill turns Liquid Glass into neon clutter.
4. **Float chrome with concentric radii.** Floating tab bars, toolbars, and detached search pills sit inset from screen edges with capsule/concentric corner radii (`inner = outer - inset`), never jammed flush as sharp rectangles.
5. **Adapt to scroll and busy imagery.** Use scroll-edge dimming/feathering and `.tabBarMinimizeBehavior(.onScrollDown)` so content stays unobstructed and glass labels remain ≥ 4.5:1 legible over photos.
6. **Always honor Reduce Transparency & Increase Contrast.** Provide solid surface fallbacks and crisp 1px hairline borders when `UIAccessibility.isReduceTransparencyEnabled` or `prefers-reduced-transparency` is active.

---

## 1. The Two-Layer Model

```text
┌───────────────────────────────────────────────────────────┐
│  CONTROL LAYER (Liquid Glass)                             │
│  • Floating tab bar + detached search pill                │
│  • Floating navigation / toolbar capsules                 │
│  • Sidebars (regular width), popovers, context menus      │
│  • Prominent primary action (.buttonStyle(.glassProminent))│
├───────────────────────────────────────────────────────────┤
│  CONTENT LAYER (Opaque / Solid Surfaces)                  │
│  • Lists, cards, documents, media, maps, editors          │
│  • Flows cleanly UNDER the floating control layer         │
└───────────────────────────────────────────────────────────┘
```

- **SwiftUI APIs:** `.glassEffect(.regular | .clear, in: Capsule())`, `GlassEffectContainer`, `.buttonStyle(.glass)`, `.buttonStyle(.glassProminent)`, `.tabBarMinimizeBehavior(.onScrollDown)`.
- **UIKit APIs:** `UIGlassEffect`, `UIVisualEffectView`, `UIScrollEdgeElementContainerInteraction`.

---

## 2. Floating Tab Bars & Detached Search

- On iOS 26+, `TabView` floats as a translucent Liquid Glass capsule above the bottom safe area rather than spanning edge-to-edge as an opaque bar.
- **Detached Search (`Tab(role: .search)`):** Search separates into its own circular glass pill on the trailing edge of the tab bar, expanding into a keyboard-ready search field when tapped.
- **Minimize on scroll:** Long feeds and readers collapse the tab bar into a compact floating pill on downward scroll (`.tabBarMinimizeBehavior(.onScrollDown)`), restoring full tabs when scrolling up or tapping the compact pill.

---

## 3. Concentric Geometry & Edge Insets

- Modern iPhone displays have generous corner radii (`~55pt` outer bezel). Floating sheets, cards, and glass bars must nest concentrically (`innerRadius = outerRadius - padding`).
- Never place sharp `0–4px` rectangles inside rounded device corners or jam floating glass pills flush against the display bezel without margin.

---

## 4. Legibility, Tinting & Accessibility

- **Adaptive ink:** Regular Liquid Glass shifts dynamically between light and dark ink based on the luminance of scrolling content underneath. Clear glass (`.clear`) should only sit over rich media with a subtle dimming scrim (`rgba(0,0,0,0.28)`–`0.42`) so icons/labels never disappear over white highlights.
- **Tint scarcity:** Tinting every glass control destroys figure-ground hierarchy. Keep standard navigation/toolbar items neutral glass and reserve a single accent tint for the primary confirmation/create action (`.glassProminent`).
- **Accessibility:** When Reduce Transparency is enabled, Liquid Glass automatically degrades to an opaque, high-contrast surface. Custom web/hybrid or SwiftUI overlays must mirror this via `@media (prefers-reduced-transparency: reduce)` / `@Environment(\.accessibilityReduceTransparency)`.

---

## 5. Triple-Deep Navigation (Domains → Sub-Pages → Main Content)

Complex multi-product apps (like Stripe: `Payments → Disputes → Dispute #418`, `Billing → Invoices → INV-204`, `Developers → Webhooks`) have **three levels**: top-level domains (L1), sub-sections within a domain (L2), and the main content/detail canvas (L3).

- **Regular width (iPhone Duo Open / iPad):** Use `TabView` with `.tabViewStyle(.sidebarAdaptable)` and `TabSection` groups. A **single floating Liquid Glass sidebar** hosts collapsible L1 section headers with L2 items nested inside, while the **opaque main content canvas** (L3 list + detail) fills the remaining space cleanly. Never stack a horizontal glass sub-tab bar on top of a glass sidebar.
- **Compact width (Normal iPhone / Duo Closed):** The same `TabView` + `NavigationStack` collapses cleanly: the floating glass tab bar (or Duo trailing strip) holds the 3–4 primary domains (plus detached `Tab(role: .search)` to jump straight to any L2/L3 page), and tapping a domain opens its L2 sub-pages as a clean drill-down list before pushing L3 content.
- **Keep navigation in one glass layer:** Never stack a glass tab bar + glass sub-nav pill strip + glass filter bar over scrolling content.

---

## Sources
- Apple Human Interface Guidelines — Materials & Liquid Glass: https://developer.apple.com/design/human-interface-guidelines/materials
- Apple Human Interface Guidelines — Tab Bars & Toolbars: https://developer.apple.com/design/human-interface-guidelines/tab-bars
- WWDC — Meet Liquid Glass & Adopting Liquid Glass in SwiftUI: https://developer.apple.com/documentation/swiftui/
