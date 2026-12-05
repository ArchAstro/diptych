# iOS Liquid Glass & iPhone Duo — Principles (17)

- **Adapt by geometry, not device checks** (`posture-driven-adaptation`): Adapt layout using size classes, aspect ratio, and the .fold reserved region (NavigationSplitView, ArrangementView, sidebarAdaptable) rather than branching on 'isDuo' or raw hinge angle.
  *Source:* [Apple HIG – Adaptivity and Layout](https://developer.apple.com/design/human-interface-guidelines/layout)
- **Asymmetric Split View safe areas** (`asymmetric-split-view-insets`): In Duo side-by-side Split View, the leading app's vertical strip sits on the left edge and the trailing app's strip sits on the right edge. Always read asymmetric safe-area insets and never hardcode bar side.
  *Source:* [Apple HIG – Multitasking](https://developer.apple.com/design/human-interface-guidelines/multitasking)
- **Concentric floating chrome** (`concentric-chrome-geometry`): Floating glass bars, sheets, and capsules nest concentrically inside device corner radii (inner = outer − inset) rather than sitting flush as sharp rectangles.
  *Source:* [Apple HIG – Layout](https://developer.apple.com/design/human-interface-guidelines/layout)
- **Duo vertical trailing strip** (`duo-vertical-strip-axis`): On iPhone Duo, top and bottom bars merge into a single vertical Liquid Glass strip on the trailing edge in every posture except inner portrait. Never fight it with a custom horizontal tab bar.
  *Source:* [iPhone Duo System Bars (iOS 27.1)](https://developer.apple.com/design/human-interface-guidelines/layout)
- **Fitts's law** (`fitts-law`): Time to acquire a target grows with distance and shrinks with size (MT = a + b·log2(D/W + 1)). Make frequent targets big and close; keep destructive ones away from frequent ones.
  *Source:* [Laws of UX – Fitts's Law](https://lawsofux.com/fittss-law/)
- **Gestalt: common region** (`gestalt-common-region`): Elements inside a shared, clearly defined boundary are perceived as a group; this overrides proximity. Cards and panels define relationships.
  *Source:* [Laws of UX – Law of Common Region](https://lawsofux.com/law-of-common-region/)
- **Glass for controls, opaque for content** (`glass-for-controls-not-content`): Liquid Glass belongs exclusively to the floating navigation and control layer (bars, toolbars, popovers, primary pills). Content surfaces stay opaque so text and media keep crisp figure-ground separation.
  *Source:* [Apple HIG – Materials](https://developer.apple.com/design/human-interface-guidelines/materials)
- **Hick's law (Hick–Hyman)** (`hicks-law`): Decision time increases logarithmically with the number and complexity of choices. Reduce and group choices at decision points and highlight a recommended option.
  *Source:* [Laws of UX – Hick's Law](https://lawsofux.com/hicks-law/)
- **Let system presentations displace off the fold** (`system-fold-displacement`): Native sheets, alerts, popovers, and context menus automatically move off an active hinge (trailing half in Book; bottom touch half for sheets and top view half for alerts in Table). Custom centered modals straddle the crease.
  *Source:* [Apple HIG – Sheets & Alerts](https://developer.apple.com/design/human-interface-guidelines/sheets)
- **Never stack glass on glass** (`no-glass-on-glass`): Stacking translucent glass panels blurs depth cues and destroys text contrast. Group sibling controls inside a single GlassEffectContainer instead of nesting glass inside glass.
  *Source:* [Apple HIG – Materials](https://developer.apple.com/design/human-interface-guidelines/materials)
- **Recognition rather than recall** (`recognition-over-recall`): Minimize memory load by making elements, actions and options visible; recognizing with cues is far easier than recalling without them. Nielsen #6, Shneiderman #8.
  *Source:* [NN/g – Memory Recognition and Recall in User Interfaces](https://www.nngroup.com/articles/recognition-and-recall/)
- **Reduce Transparency parity** (`reduce-transparency-parity`): Every translucent glass surface must degrade cleanly to a high-contrast opaque surface with a crisp 1px border when Reduce Transparency or Increase Contrast is enabled.
  *Source:* [Apple HIG – Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility)
- **Respect the fold reserved region** (`fold-reserved-region`): Never place interactive controls, buttons, or split text across an active fold. Use even column counts even when flat so the gutter naturally lands on the hinge.
  *Source:* [iPhone Duo Layout & Reserved Regions](https://developer.apple.com/design/human-interface-guidelines/layout)
- **Table posture: view on top, touch on bottom** (`table-posture-view-touch-split`): When folded horizontally into Table posture, dedicate the angled top half to viewing (video, map, preview) and the flat bottom half to stable touch controls (scrubber, tools, keyboard).
  *Source:* [iPhone Duo Table Posture Guidance](https://developer.apple.com/design/human-interface-guidelines/layout)
- **Tint restraint on Liquid Glass** (`glass-tint-scarcity`): Leave routine navigation and toolbar glass neutral so underlying content breathes; reserve tinted .glassProminent strictly for the single primary action.
  *Source:* [Apple HIG – Buttons](https://developer.apple.com/design/human-interface-guidelines/buttons)
- **Title every icon-only strip item** (`title-every-strip-item`): Vertical strips render icons only, and lower-priority actions overflow into an ellipsis menu bottom-to-top. Every item needs a concise text title and explicit visibility priority.
  *Source:* [Apple HIG – Toolbars](https://developer.apple.com/design/human-interface-guidelines/toolbars)
- **Von Restorff (isolation) effect** (`von-restorff`): When several similar objects are present, the one that differs is most likely noticed and remembered. Make the primary action distinct, and use emphasis sparingly.
  *Source:* [Laws of UX – Von Restorff Effect](https://lawsofux.com/von-restorff-effect/)
