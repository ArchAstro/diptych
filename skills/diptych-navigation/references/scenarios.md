# Navigation, Menus & Information Architecture — Worked Scenarios (14)

Each scenario includes the problem, exact Don't vs Do patterns, 3 proven idioms with trade-offs, underlying principles, primary sources, and the live React/CSS demo path.

## Primary navigation on a phone (`nav-primary-mobile`)
**Platform:** ios | **Principles:** `fitts-law`, `recognition-over-recall`, `jakobs-law`, `information-scent`, `visibility-of-system-status` | **Live demo:** `site/src/demos/navigation/nav-primary-mobile.tsx`

**Problem:** How do you expose 4–5 top-level destinations (Inbox, My Issues, Projects, Search, Profile) of a team app on a phone?

### ✕ Don't — Everything behind a hamburger
A 56px top bar holds the logo and a small, low-contrast ☰ icon in the top-left corner; tapping it slides a full-height drawer in from the left listing Inbox, My Issues, Projects, Search, Settings. Nothing indicates which section you are in, and the drawer must be reopened (2 taps minimum) for every section switch. The top-left icon is the hardest spot to reach one-handed.
- ✕ Hidden nav is used less and found later: NN/g measured 57% nav use for hidden vs 86% for combo navigation on mobile, and tasks took 15% longer.
- ✕ Out of sight, out of mind: no visible labels means no information scent and no 'you are here' indicator.
- ✕ Top-left corner is outside the thumb zone (49% of users hold the phone one-handed — Hoober).
- ✕ Every switch costs ≥2 taps; LukeW documents engagement falling when apps moved sections into drawers (Zeebox, Polar) and rising when they moved back to tab bars (Facebook, Redbooth).

### ✓ Do — Labeled bottom tab bar
A persistent 49pt bottom tab bar with 5 labeled icons (Inbox · My Issues · Projects · Search · Profile), the active tab filled and tinted with its label bold; an unread badge (red, '3') sits on Inbox. Each tab keeps its own navigation stack, so returning to Projects restores where you were. The bar stays visible on every screen except full-screen modals, and respects the home-indicator safe area.
- ✓ All destinations visible at once: recognition over recall and strong information scent.
- ✓ Current location is always shown (active tab state).
- ✓ Targets sit in the thumb zone and are large (≥44pt).
- ✓ Matches iOS/Android convention (Jakob's law): Apple HIG says tab bars must stay visible and be labeled; Material says 3–5 destinations.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Bottom tab bar / navigation bar** | 3–5 peer destinations used frequently (most apps) | Hard cap at 5; costs ~50–80px of vertical space; extras need a different home (Profile tab, Settings inside). |
| **Combo: visible top items + labeled 'Menu'** | 6–12 destinations where 3–4 dominate usage (mobile web, content-heavy apps) | Best of both per NN/g (combo outperformed hidden), but the 'Menu' remainder still has low discoverability; requires usage data to choose what's visible. |
| **Navigation hub (home screen of tiles)** | Task-based apps where a session stays in one branch (check-in, admin consoles) | Very clear first screen, but every switch goes back through home; wastes prime space on chrome; poor for frequent cross-section hopping. |

**Sources:** [NN/g – Hamburger Menus and Hidden Navigation Hurt UX Metrics](https://www.nngroup.com/articles/hamburger-menus/) · [NN/g – Mobile Navigation Patterns](https://www.nngroup.com/articles/mobile-navigation-patterns/) · [LukeW – Obvious Always Wins](https://www.lukew.com/ff/entry.asp?1945) · [Apple HIG – Tab bars](https://developer.apple.com/design/human-interface-guidelines/tab-bars) · [UXmatters – How Do Users Really Hold Mobile Devices (Hoober)](https://www.uxmatters.com/mt/archives/2013/02/how-do-users-really-hold-mobile-devices.php)

---

## Global navigation in a desktop web app (`nav-sidebar-desktop`)
**Platform:** desktop | **Principles:** `jakobs-law`, `information-scent`, `visibility-of-system-status`, `gestalt-proximity`, `flexibility-efficiency` | **Live demo:** `site/src/demos/navigation/nav-sidebar-desktop.tsx`

**Problem:** How do you lay out the global navigation of a complex app with 8–15 destinations (Inbox, My work, Projects, Teams, Docs, Reports, Settings…) that keeps growing?

### ✕ Don't — Hamburger on desktop + icon-only mystery rail
A 1440px-wide screen shows only a ☰ icon in the top-left; opening it overlays a drawer that covers the content. When closed, a 48px rail of unlabeled icons (bolt, layers, grid, pulse) remains, with no tooltip and no highlight on the current section. The sidebar collapsed state resets on every page load.
- ✕ NN/g: on desktop hidden nav was used in only 27% of cases vs 48% visible, and tasks took ≥39% longer.
- ✕ Icon-only labels have no information scent for occasional users; branded icons (pulse, bolt) are guesses.
- ✕ No current-location indicator — 'probably the most common menu mistake' (NN/g).
- ✕ Forgetting collapse state breaks user control and consistency.

### ✓ Do — Labeled left sidebar that collapses to a rail
A 240px left sidebar: workspace switcher at the top, then Inbox (with count), My issues, then a 'Favorites' group and a 'Teams' group with disclosure chevrons, and Settings/Help near (not pinned at) the bottom. The active item has a filled background + bold text. A visible '«' button (and the '[' shortcut) collapses it to a 56px icon rail with tooltips and the active indicator preserved; the choice persists per user. Top bar holds only global search/⌘K and Create.
- ✓ Users look at the left half of the screen ~80% of the time; vertical lists scan faster and scale to many items (NN/g vertical nav).
- ✓ Matches the dominant app convention (Slack, Linear, Notion, Atlassian 2025) — Jakob's law.
- ✓ Grouping with headers (gestalt proximity) chunks 15 items into scannable sets.
- ✓ Collapse gives power users space without hiding nav by default (Apple: 'Avoid hiding the sidebar by default').

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Left sidebar (collapsible to rail)** | Apps with many or growing destinations, user-created items (projects, channels), daily use | Costs 200–280px width (content-to-chrome ~5:1 vs ~12:1 for top bar); must design the collapsed state and keyboard toggle. |
| **Horizontal top bar** | ≤7 stable top-level sections; content needs full width (dashboards, marketing-ish apps) | Doesn't scale — forces truncation or a 'More' dropdown; poor for user-generated lists. |
| **Top bar + contextual left sidebar (two-tier)** | Suite of products or deep hierarchy (GitHub repo tabs, Atlassian product switcher + project sidebar) | Clear global vs local split, but two nav systems to learn; must keep them visually distinct. |

**Sources:** [NN/g – Vertical Navigation](https://www.nngroup.com/articles/vertical-nav/) · [NN/g – Hamburger Menus and Hidden Navigation Hurt UX Metrics](https://www.nngroup.com/articles/hamburger-menus/) · [Apple HIG – Sidebars](https://developer.apple.com/design/human-interface-guidelines/sidebars) · [Atlassian – Designing Atlassian's new navigation](https://www.atlassian.com/blog/how-we-build/designing-atlassians-new-navigation) · [Linear – How we redesigned the Linear UI](https://linear.app/now/how-we-redesigned-the-linear-ui)

---

## Dropdown menu with submenus on desktop (`nav-dropdown-desktop`)
**Platform:** desktop | **Principles:** `fitts-law`, `consistency-standards`, `recognition-over-recall`, `visibility-of-system-status` | **Live demo:** `site/src/demos/navigation/nav-dropdown-desktop.tsx`

**Problem:** How do you build a menu with flyout submenus (e.g. 'Move to ▸ Project A/B/C', 'Set status ▸') that doesn't fight the mouse?

### ✕ Don't — Instant hover menu that collapses on diagonal moves
Hovering 'Products' instantly opens a dropdown (no delay) and it vanishes the moment the cursor leaves the trigger. Inside, hovering 'Move to' opens a submenu to the right; moving the cursor diagonally toward 'Project C' crosses 'Set status', which instantly swaps the submenu, so the user must trace an upside-down L. Merely sweeping across the nav bar on the way to the search box flashes three menus.
- ✕ Flicker: Baymard found 60% of sites lack a 300–500ms hover delay; users said 'This really annoys me. I would just probably leave the website now.'
- ✕ Diagonal problem: the natural path to a submenu crosses sibling items (Kamens / Amazon).
- ✕ Hover-only excludes touch and keyboard users (NN/g: 'Hover is not universally available').
- ✕ Fitts's law: forcing an L-shaped path lengthens movement and narrows the effective target.

### ✓ Do — Click-to-open menu with safe-triangle submenus
Clicking 'Products ▾' opens the menu (caret signals it); items marked with '▸' open submenus on hover with an invisible safe triangle from the cursor to the submenu's top and bottom corners, so diagonal moves keep the submenu open; leaving the triangle switches instantly. The menu closes on outside click or Esc (focus returns to the trigger); arrow keys, Enter, → / ← work, and shortcuts are right-aligned in gray.
- ✓ Safe triangle removes the diagonal problem without adding sluggish delays (Amazon, Linear, React Aria with 15° tolerance).
- ✓ Click activation works for mouse, touch and keyboard and avoids accidental flicker.
- ✓ Caret/chevron signifiers and visible shortcuts aid recognition over recall.
- ✓ Keyboard model follows WAI-ARIA menu button pattern.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Click-to-open + safe-triangle submenus** | App menus, context menus, any nested command menu | Needs pointer-trajectory logic (Floating UI safePolygon, React Aria); one extra click vs hover. |
| **Hover with intent delays (300–500ms in, ~500ms out)** | Marketing/e-commerce top nav where browsing by hover is expected | Simple, reduces flicker, but adds perceived lag; still needs a click/keyboard path. |
| **Flatten: mega menu or drill-in panel instead of cascades** | Large IA (many categories) or touch-first; >1 submenu level | Shows everything at once (no cascades), but needs layout space and careful grouping; drill-in hides siblings. |

**Sources:** [Ben Kamens – Breaking down Amazon's mega dropdown](https://bjk5.com/post/44698559168/breaking-down-amazons-mega-dropdown) · [Baymard – Drop-down menu flickering](https://baymard.com/blog/dropdown-menu-flickering-issue) · [React Aria – Creating a pointer-friendly submenu experience](https://react-aria.adobe.com/blog/creating-a-pointer-friendly-submenu-experience) · [Smashing – Better Context Menus With Safe Triangles](https://www.smashingmagazine.com/2023/08/better-context-menus-safe-triangles/) · [NN/g – Menu Design Checklist](https://www.nngroup.com/articles/menu-design/) · [WAI-ARIA APG – Menu Button](https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/)

---

## Options menu on iOS (mobile web or app) (`nav-menu-ios`)
**Platform:** ios | **Principles:** `fitts-law`, `jakobs-law`, `consistency-standards`, `gestalt-proximity` | **Live demo:** `site/src/demos/navigation/nav-menu-ios.tsx`

**Problem:** How do you show 5–7 options for an item (Share, Duplicate, Move, Rename, Archive, Delete) on an iPhone?

### ✕ Don't — Shrunken desktop dropdown
Tapping a tiny 20px '⋯' icon opens a desktop-style dropdown anchored to it: 13px text, 28px rows, no separators, Delete sitting between Rename and Archive in the same black text. When the icon is near the screen bottom the menu renders partly off-screen. There's no backdrop, and tapping outside sometimes triggers the item underneath.
- ✕ Targets far below 44pt cause mis-taps (Fitts's law); Delete next to Rename invites destructive errors.
- ✕ Ignores iOS conventions (Jakob's law): users expect a native pull-down/context menu or action sheet.
- ✕ No grouping or destructive styling — weak visual hierarchy.
- ✕ Off-screen positioning and tap-through break the system status model.

### ✓ Do — Native-style menu / action sheet
Tapping a 44×44pt '⋯' button opens an iOS-style pull-down menu (or a bottom sheet on mobile web): rounded panel over a dimmed backdrop, full-width 44pt rows with SF-style icons, grouped with separators (Share · Duplicate | Move… · Rename… | Archive · Delete). Delete is red, last, and tapping it shows an action sheet 'Delete “Q3 Plan”?' with a red Delete and a Cancel at the bottom. Long-pressing the row opens the same menu with a preview of the item.
- ✓ Matches iOS menus/context menus/action sheets — familiar and accessible.
- ✓ Big rows and bottom placement fit the thumb zone.
- ✓ Destructive actions separated, red, and confirmed (Apple: destructive last in context menus; confirm via action sheet).
- ✓ Same options via button and long-press (NN/g: same items regardless of trigger).

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Pull-down / context menu (UIMenu-style)** | User deliberately reveals options for an item (≥3 items) | Compact and native; long-press alone is undiscoverable, so always pair with a visible button. |
| **Action sheet / bottom sheet with Cancel** | Choices that follow an intentional action (Delete draft? Save/Discard), or mobile web where native menus aren't available | Large, safe targets; interrupts flow; must not scroll (≤4 buttons on watchOS, keep short everywhere). |
| **Inline swipe actions / visible buttons** | 1–2 very frequent actions on list rows (Archive, Delete) | Fastest for experts, but gestures are hidden accelerators; must duplicate in a menu. |

**Sources:** [Apple HIG – Menus](https://developer.apple.com/design/human-interface-guidelines/menus) · [Apple HIG – Context menus](https://developer.apple.com/design/human-interface-guidelines/context-menus) · [Apple HIG – Action sheets](https://developer.apple.com/design/human-interface-guidelines/action-sheets) · [Apple HIG – Pull-down buttons](https://developer.apple.com/design/human-interface-guidelines/pull-down-buttons) · [NN/g – Contextual Menus](https://www.nngroup.com/articles/contextual-menus/)

---

## Options menu on Android (`nav-menu-android`)
**Platform:** android | **Principles:** `jakobs-law`, `consistency-standards`, `fitts-law`, `gestalt-proximity` | **Live demo:** `site/src/demos/navigation/nav-menu-android.tsx`

**Problem:** How do you present a set of actions for an item on Android?

### ✕ Don't — iOS-styled centered alert with stacked buttons
Tapping '⋮' pops a centered iOS-style alert box with 6 stacked blue text buttons and a 'Cancel' at the bottom; no icons, no scrim tap-to-dismiss, and the system Back gesture closes the whole screen instead of the dialog. Destructive 'Remove member' looks identical to 'Copy link'.
- ✕ Breaks Android conventions (Jakob's law): Material uses dropdown menus and modal bottom sheets.
- ✕ Back doesn't dismiss the overlay — violates user control and Back expectations.
- ✕ No visual hierarchy for destructive actions.
- ✕ Centered dialog sits away from the thumb.

### ✓ Do — Material modal bottom sheet (or anchored menu)
Tapping '⋮' raises a modal bottom sheet over a scrim, with a 48dp drag handle, a title row naming the item, then 56dp rows with leading icons (Share, Copy link, Move to…, Rename…) and, after a divider, 'Remove member' in error red. Tap scrim, drag down, or system Back dismisses it; predictive back previews the dismissal.
- ✓ Material: modal bottom sheets are the mobile alternative to menus/simple dialogs when extra room is needed.
- ✓ Rows in thumb reach and ≥48dp targets.
- ✓ Back, scrim tap and drag all dismiss — consistent with platform.
- ✓ Divider + error color separates the destructive action.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Anchored dropdown/popup menu** | ≤6 short text actions, triggered from an overflow ⋮ in the app bar or row | Compact and fast; small targets near top of screen; no room for descriptions. |
| **Modal bottom sheet** | Actions with icons/descriptions, or share-like choices | Thumb-friendly and roomy; heavier transition; blocks content. |
| **Standard (persistent) bottom sheet** | Supplementary controls that must coexist with content (map details, filters) | Non-blocking, but occupies screen permanently; not for one-off actions. |

**Sources:** [Material Components Android – Bottom Sheet](https://github.com/material-components/material-components-android/blob/master/docs/components/BottomSheet.md) · [Material Components Android – Menu](https://github.com/material-components/material-components-android/blob/master/docs/components/Menu.md) · [Android – Predictive back design](https://developer.android.com/design/ui/mobile/guides/patterns/predictive-back) · [NN/g – User Control and Freedom](https://www.nngroup.com/articles/user-control-and-freedom/)

---

## Breadcrumbs in a deep hierarchy (`nav-breadcrumbs`)
**Platform:** all | **Principles:** `visibility-of-system-status`, `mental-model`, `fitts-law`, `recognition-over-recall` | **Live demo:** `site/src/demos/navigation/nav-breadcrumbs.tsx`

**Problem:** How do you show where a page sits in Org › Team › Project › Folder › Doc and let users move up?

### ✕ Don't — History trail that wraps and links to itself
Under the header: 'Home > Search results > Q3 Plan > Home > Marketing > Q3 Plan' — a record of the session clicks, all in the same blue link style including the current page, wrapping onto three lines on mobile with 12px tap targets. 'Marketing' is a label with no page, so clicking it 404s.
- ✕ NN/g: breadcrumbs must show hierarchy, not session history.
- ✕ Current page as a link 'that does nothing'; non-pages linked.
- ✕ Multiline, tiny mobile crumbs waste space and cause mis-taps (≥1cm targets).
- ✕ Misrepresents the IA, weakening the user's mental model.

### ✓ Do — Hierarchy crumbs with collapse and sibling pickers
Desktop: 'Acme ▸ Marketing ▸ Website relaunch ▸ Q3 Plan' — ancestors are links, the current page is bold plain text; when the trail exceeds the width the middle collapses to '…' which opens a menu of the hidden levels, and each crumb has a small ▾ to jump to siblings (other projects). Mobile: a single '‹ Website relaunch' back-to-parent link with a ≥44px target.
- ✓ Shows a single canonical path (location = visibility of system status).
- ✓ Hackable up-navigation with one click; siblings reachable sideways (GitHub 2023).
- ✓ Middle truncation keeps both root and current context.
- ✓ Mobile shows only the parent per NN/g guideline 11.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Full location breadcrumb trail** | Desktop, ≥3 levels of hierarchy | Great orientation; needs truncation rules for long names and deep trees. |
| **Parent-only back link ('‹ Parent')** | Mobile / narrow widths, iOS-style nav bars | Compact; loses view of the full path. |
| **Breadcrumb with sibling switchers (path picker)** | Apps where users hop between peers (repos, projects, files) | Very efficient for experts; more complex to build and to make accessible. |

**Sources:** [NN/g – Breadcrumbs: 11 Design Guidelines](https://www.nngroup.com/articles/breadcrumbs/) · [GitHub – Exploring GitHub with the redesigned navigation](https://github.blog/news-insights/product-news/exploring-github-with-the-redesigned-navigation-now-in-public-beta/) · [Apple HIG – Toolbars (navigation bar back button)](https://developer.apple.com/design/human-interface-guidelines/toolbars)

---

## Too many tabs (`nav-tabs-overflow`)
**Platform:** desktop | **Principles:** `hicks-law`, `progressive-disclosure`, `visibility-of-system-status`, `consistency-standards` | **Live demo:** `site/src/demos/navigation/nav-tabs-overflow.tsx`

**Problem:** A project page has 11 sections (Overview, Issues, Board, Timeline, Docs, Files, Members, Automations, Integrations, Insights, Settings). How do you fit them?

### ✕ Don't — Two stacked rows of ALL-CAPS tabs
Eleven ALL-CAPS tabs wrap into two rows; clicking 'INSIGHTS' on the top row swaps the rows so the selected row sits against the panel, moving everything under the cursor. The selected tab is only marked by a 1px slightly-darker gray, and narrow windows add a horizontal-scroll carousel with tiny arrows hiding the last four tabs.
- ✕ NN/g: stacked tabs destroy spatial memory; use a single row.
- ✕ Carousel tabs hide options — 'out of sight is out of mind'.
- ✕ Weak selection indicator (NN/g wants ≥2 cues) fails visibility of status.
- ✕ All-caps reduces legibility; 11 equal choices slow decisions (Hick's law).

### ✓ Do — Priority+ tabs with labeled 'More ▾'
One row of sentence-case tabs shows as many as fit (Overview, Issues, Board, Timeline, Docs, Files), then a 'More ▾' tab listing the rest (Members, Automations, Integrations, Insights); if a hidden tab is active it appears in place of the last visible one and is highlighted. Selected tab = 2px accent underline + bold text; Settings lives as a gear button on the right, out of the tab set; arrow keys move between tabs.
- ✓ Most-used tabs always visible; the rest one labeled click away (Brad Frost Priority+).
- ✓ Two selection indicators and stable positions preserve spatial memory.
- ✓ Separating Settings (rare, admin) cuts the visible choice count (Hick's law, progressive disclosure).
- ✓ Keyboard/ARIA tablist support.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Priority+ (visible tabs + 'More' overflow)** | 6–12 peer views of the same object; responsive widths | Graceful degradation; overflow items less discoverable; needs priority order from usage data. |
| **Move to a secondary vertical sidebar** | Many sections that act like pages (settings, admin areas) | Scales to dozens; costs width; feels like a page change rather than a view switch. |
| **Consolidate / re-architect (merge views, view switcher)** | Tabs are variants of one dataset (List/Board/Timeline) | Fewer concepts; e.g. one 'View: Board ▾' control; requires IA work and tree testing. |

**Sources:** [NN/g – Tabs, Used Right](https://www.nngroup.com/articles/tabs-used-right/) · [Brad Frost – Revisiting the Priority+ pattern](https://bradfrost.com/blog/post/revisiting-the-priority-pattern/) · [Apple HIG – Tab bars (avoid overflow tabs)](https://developer.apple.com/design/human-interface-guidelines/tab-bars) · [WAI-ARIA APG – Tabs](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/)

---

## Command palette (⌘K) (`nav-command-palette`)
**Platform:** desktop | **Principles:** `flexibility-efficiency`, `recognition-over-recall`, `information-scent`, `visibility-of-system-status` | **Live demo:** `site/src/demos/navigation/nav-command-palette.tsx`

**Problem:** How do you let power users jump to any page or run any action without hunting through menus?

### ✕ Don't — Literal-match search box with no guidance
⌘K opens a small empty input with no placeholder, no recents and no suggestions. Typing 'opn settngs' returns 'No results' (exact substring only); typing 'settings' returns 40 ungrouped results where the Settings page is item 23. Results show no shortcuts, Enter does nothing until you click, and Esc doesn't close it.
- ✕ Blank state gives no information scent and requires recall.
- ✕ Not forgiving: no fuzzy match or synonyms (Superhuman principles 7–8).
- ✕ Poor ranking buries the best match (Retool added a Top result section to fix this).
- ✕ Doesn't teach shortcuts, so users never graduate to faster paths.

### ✓ Do — Fuzzy, ranked, shortcut-teaching palette
⌘K (or a visible 'Search or jump to… ⌘K' button in the top bar) opens a centered 640px panel: empty state lists Recent (last 5 pages) and Suggested actions for the current context. Typing 'opn settngs' fuzzy-matches 'Open settings' as the Top result, then grouped sections (Pages, Issues, Actions, People) with icons; each action shows its shortcut right-aligned (e.g. 'Assign to me  I'). ↑/↓ moves, Enter runs, Tab narrows scope with a removable pill, Esc / ⌘K closes and restores focus.
- ✓ Flexibility & efficiency: one keystroke reaches everything; still optional (accelerator).
- ✓ Recognition over recall: recents and suggestions before typing.
- ✓ Forgiving fuzzy search + aliases match the user's vocabulary.
- ✓ Shown shortcuts teach faster paths (Superhuman, Raycast).

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Global command palette (nouns + verbs)** | Complex apps with many objects/actions and frequent users | Huge accelerator; invisible to novices unless a visible trigger exists; needs ranking and a command registry. |
| **Contextual action panel (Raycast-style ⌘K on a selection)** | Lists where the user first selects an object then acts | Focused, short lists; requires selection model; another shortcut to learn. |
| **Prominent global search with quick-jump results** | Mobile and mixed-skill audiences; content-heavy apps | Visible and familiar; slower for actions; fewer power features. |

**Sources:** [Superhuman – How to build a remarkable command palette](https://blog.superhuman.com/how-to-build-a-remarkable-command-palette/) · [Retool – Designing the command palette](https://retool.com/blog/designing-the-command-palette) · [Raycast manual – Action Panel](https://manual.raycast.com/action-panel) · [NN/g – UI Accelerators](https://www.nngroup.com/articles/ui-accelerators/)

---

## Overflow '…' menu on list rows (`nav-overflow-menu`)
**Platform:** desktop | **Principles:** `gestalt-proximity`, `information-scent`, `progressive-disclosure`, `consistency-standards` | **Live demo:** `site/src/demos/navigation/nav-overflow-menu.tsx`

**Problem:** Each row in a members/issues table has 6 actions. What stays visible and what goes in '…'?

### ✕ Don't — Everything hidden in a hover-only gear
Each row shows nothing until hovered, then a faint 14px gear icon appears at the far right of a 1200px row. It opens a menu mixing row actions (Edit, Assign) with global ones (Export all, Workspace settings) and the most common action, Edit, is fifth. On touch devices the gear never appears.
- ✕ Hover-only icons are missed and unavailable on touch (NN/g guideline 3).
- ✕ Gear signals settings, not item actions (NN/g: avoid gear/hamburger for contextual menus).
- ✕ Mixing global + item actions muddles scope; primary action hidden.
- ✕ Icon far from row content weakens proximity.

### ✓ Do — Primary action visible + labeled kebab next to it
Each row shows an always-visible 'Edit' text button and a 32px '⋯' button (tooltip 'Member actions') right beside it; the menu lists Edit role…, Resend invite, Copy email | Remove from workspace (red, last, confirms). Right-clicking the row opens the same menu; keyboard: focus row, press Shift+F10 or the menu key.
- ✓ Frequent action stays visible (NN/g guideline 1, 8).
- ✓ Kebab adjacent to its object communicates scope (proximity).
- ✓ Specific tooltip label adds scent to a low-scent icon.
- ✓ Same menu via button, right-click and keyboard — consistent, accessible.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Visible primary actions + '⋯' for the rest** | Rows/cards with 1–2 frequent and several rare actions | Clear priority; some horizontal space per row. |
| **Bulk-select + action toolbar** | Actions often applied to many rows (archive, assign) | Efficient for batches; selection mode is a concept to learn; no per-row clutter. |
| **Inline icon buttons revealed on hover/focus (with persistent ⋯)** | Dense tables where clutter matters (desktop only) | Clean at rest; must stay visible on focus and touch, otherwise undiscoverable. |

**Sources:** [NN/g – Contextual Menus: Guidelines (kebab/meatball)](https://www.nngroup.com/articles/contextual-menus-guidelines/) · [NN/g – Contextual Menus](https://www.nngroup.com/articles/contextual-menus/) · [Daniel Burka – Stop the overuse of overflow menus](https://www.freecodecamp.org/news/stop-the-overuse-of-overflow-menus-5caa4b54e843) · [Apple HIG – Pull-down buttons](https://developer.apple.com/design/human-interface-guidelines/pull-down-buttons)

---

## Right-click context menu in a web app (`nav-context-menu`)
**Platform:** desktop | **Principles:** `consistency-standards`, `flexibility-efficiency`, `hicks-law`, `jakobs-law` | **Live demo:** `site/src/demos/navigation/nav-context-menu.tsx`

**Problem:** Should a web app hijack right-click, and what goes in it?

### ✕ Don't — Global right-click hijack with the only copy of actions
Right-clicking anywhere (including links and selected text) shows a custom 22-item menu with three levels of submenus; the browser's 'Open link in new tab' and 'Copy' are gone. Several actions (Duplicate, Move to cycle) exist only in this menu and nowhere else in the UI. Unavailable items are listed but greyed with no reason.
- ✕ Context menus are hidden by default — Apple and NN/g: always provide the same actions in the visible UI.
- ✕ Breaking native text/link behavior violates platform consistency.
- ✕ 22 items and nested submenus exceed guidance (≤10–12 items, ≤3 groups, 1 submenu level).
- ✕ Inconsistent availability teaches users nothing.

### ✓ Do — Object-scoped context menu that mirrors visible actions
Right-click on an issue row (only rows, cards, canvas — not text or links) opens an 8-item menu in 3 groups: Status ▸, Priority ▸, Assign… | Copy link, Copy branch name | Archive, Delete (red). Each item shows its shortcut (S, P, A, ⌘⇧C) so mouse users learn keys; every item also exists in the row's '⋯' and the detail page toolbar. Right-click on selected text still gives the browser menu.
- ✓ Accelerator, not the only path (NN/g UI accelerators).
- ✓ Short, grouped, ordered by frequency; one submenu level.
- ✓ Shows shortcuts to teach them (NN/g; Linear 'Invisible details').
- ✓ Preserves native browser behaviors on text/links.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Object-scoped custom context menu** | Productivity apps with selectable objects (issues, files, canvas) | Fast for mouse users; must mirror visible actions and respect native menus elsewhere. |
| **Native browser menu only + visible '⋯' buttons** | Content sites, simple apps, novice audiences | Zero surprise; slower for experts. |
| **Long-press / ⋯ on touch with preview** | Touch platforms (iOS context menu, Android long-press) | Native feel; long-press is undiscoverable so a visible trigger must exist. |

**Sources:** [Apple HIG – Context menus](https://developer.apple.com/design/human-interface-guidelines/context-menus) · [NN/g – Contextual Menus](https://www.nngroup.com/articles/contextual-menus/) · [Linear – Invisible details](https://linear.app/blog/invisible-details) · [NN/g – UI Accelerators](https://www.nngroup.com/articles/ui-accelerators/)

---

## Workspace / organization switcher (`nav-workspace-switcher`)
**Platform:** desktop | **Principles:** `visibility-of-system-status`, `recognition-over-recall`, `mental-model`, `consistency-standards` | **Live demo:** `site/src/demos/navigation/nav-workspace-switcher.tsx`

**Problem:** A user belongs to 12 workspaces with different roles. How do they always know where they are and switch safely?

### ✕ Don't — Avatar menu that hides the tenant
The current workspace name appears nowhere; switching lives in the top-right avatar menu alongside Profile, Billing, Invite, Theme and Log out, as an unsorted, unsearchable list of identical grey initials. After switching, the header updates but the issue list still shows the previous workspace's data for two seconds.
- ✕ No visible tenant = cross-tenant mistakes (posting in the wrong org).
- ✕ Overloaded menu mixes identity, settings and switching (saasui.design anti-pattern).
- ✕ 12 unsearchable look-alikes defeat recognition.
- ✕ Stale data after switch misreports system status.

### ✓ Do — Top-left switcher with distinct identity and search
Top of the sidebar: a colored logo square + 'Acme Inc ▾'. Clicking (or ⌘O / via ⌘K 'Switch workspace') opens a popover with a search field, 'Recent' (3) then all workspaces alphabetically, each row with logo, name, your role badge (Admin / Member / Guest) and a ✓ on the current one; footer: '+ Create workspace' and '2 pending invites'. Switching shows a brief loading state, navigates to /globex/inbox, and the sidebar accent color changes.
- ✓ Distinct avatars/colors are 'the single cheapest, highest-value safeguard' against wrong-tenant actions.
- ✓ Search + recents scale to dozens (recognition over recall).
- ✓ Tenant in the URL makes links unambiguous and switching = navigation.
- ✓ Clear loading state avoids stale-data confusion.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Sidebar-header dropdown switcher** | Most SaaS with 1–20 workspaces (Linear, Notion, Vercel) | Familiar and always visible; one click away rather than zero. |
| **Persistent workspace rail (Slack/Discord icons column)** | Users actively work in several workspaces at once with unread signals | Zero-click switching with badges; costs ~70px; doesn't scale past ~10. |
| **Switch via command palette / org page** | Power users or very many orgs (GitHub org list, ⌘K 'switch') | Scales infinitely; invisible to novices so keep a visible indicator of the current org. |

**Sources:** [saasui.design – Workspace switcher UX patterns](https://www.saasui.design/blog/saas-workspace-organization-switcher-ux-patterns) · [SaaSFrame – Workspace switcher examples](https://www.saasframe.io/patterns/workspace-switcher) · [Slack – Overview of Slack's new design](https://slack.com/intl/en-au/help/articles/16764236868755-An-overview-of-Slacks-new-design) · [Clerk – Organization switcher](https://clerk.com/components/organization-switcher)

---

## URLs as state & the Back button (`nav-deep-linking`)
**Platform:** all | **Principles:** `mental-model`, `consistency-standards`, `visibility-of-system-status`, `flexibility-efficiency` | **Live demo:** `site/src/demos/navigation/nav-deep-linking.tsx`

**Problem:** A user filters issues, opens one in a side panel, and wants to share exactly that view — then press Back.

### ✕ Don't — Single URL for everything
The address bar always reads app.example.com/dashboard. Applying filters 'Assignee: me, Status: open', switching to Board view and opening issue ENG-123 in an overlay changes nothing in the URL; pressing Back leaves the app entirely; refreshing resets to the default list scrolled to top. 'Copy link' gives teammates the empty dashboard.
- ✕ Baymard: 59% of sites break Back expectations; 37% fail to close overlays on Back, 27% mishandle filter states.
- ✕ Not shareable/persistent (NN/g URL as UI) — critical in multi-user apps.
- ✕ Lost scroll/filters on refresh or Back breaks the user's mental model.
- ✕ NN/g: Back that exits the page unexpectedly is a user-control failure.

### ✓ Do — Every meaningful view is a URL
URL updates to /acme/issues?view=board&assignee=me&status=open, and opening the panel pushes /acme/issues/ENG-123?view=board&… . Back closes the panel first, then steps back through filter changes, restoring scroll position; hover/dropdown states create no history. 'Copy link' reproduces the exact view for a teammate, and the URL is readable and hackable (delete '/ENG-123' to return to the list).
- ✓ Back matches perceived pages (Baymard: pushState for perceived views, not trivial toggles).
- ✓ Shareable, bookmarkable, refresh-safe state.
- ✓ Readable, hackable URLs reinforce the IA.
- ✓ Preserves context on return (scroll restoration).

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Path for resources + query string for view state** | Lists with filters/sorts/views and detail pages | Shareable and debuggable; must decide which state is URL-worthy; long URLs. |
| **Route-backed overlays/panels (modal routes)** | Detail panels/drawers over a list | Back closes overlay, links open the item; needs a standalone fallback page for direct loads. |
| **Saved views with short IDs (/views/abc123)** | Complex filter combos teams reuse | Short, nameable, permissioned links; another object to manage; may drift from live state. |

**Sources:** [Baymard – Back button expectations](https://baymard.com/blog/back-button-expectations) · [NN/g – URL as UI](https://www.nngroup.com/articles/url-as-ui/) · [NN/g – User Control and Freedom](https://www.nngroup.com/articles/user-control-and-freedom/) · [Smashing – Designing a better back button UX](https://www.smashingmagazine.com/2022/08/designing-better-back-button-ux/)

---

## Settings information architecture (`nav-settings`)
**Platform:** desktop | **Principles:** `mental-model`, `progressive-disclosure`, `visibility-of-system-status`, `information-scent` | **Live demo:** `site/src/demos/navigation/nav-settings.tsx`

**Problem:** How do you organize 60+ settings across personal, workspace and billing scopes with role-based access?

### ✕ Don't — One long page, mixed scopes, unsaved surprises
A single 8,000px 'Settings' page mixes 'Your avatar', 'Workspace SSO', 'Email notifications' and 'Delete workspace' in one list with no scope labels; a sticky 'Save' at the bottom applies everything, and navigating away silently discards changes. Members see admin settings as editable fields that error on save. No search, no URL per section.
- ✕ Mixing personal and workspace settings without scope labels is a named anti-pattern.
- ✕ Destructive action buried among routine ones.
- ✕ Hidden save state violates visibility of system status.
- ✕ No search or deep links makes 60+ settings unfindable (search essential past ~30).

### ✓ Do — Scoped settings sidebar with search and danger zone
/acme/settings opens a left settings nav with a search field ('Search settings…') and groups: Account (Profile, Preferences, Notifications) · Workspace (General, Members, Teams, Integrations, Security & SSO) · Billing (Plan, Invoices); each page has its own URL. Toggles autosave with a 'Saved' toast; forms show an explicit Save with dirty-state warning. Admin-only pages show a lock icon and read-only fields with 'Only admins can change this'; 'Delete workspace' sits in a red-bordered Danger zone requiring the workspace name to be typed.
- ✓ Scopes mirror the user's mental model (me vs team vs money).
- ✓ Sidebar scales; search + per-page URLs make settings findable and linkable.
- ✓ Clear save model and role explanations show system status.
- ✓ Danger zone with typed confirmation prevents catastrophic errors.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Settings sidebar grouped by scope** | Many settings across personal/workspace/org scopes (Linear, GitHub, Slack) | Scales; requires disciplined grouping (card sort) and per-page URLs. |
| **Tabs on a single settings page** | ≤5 sections, small apps | Simple; runs out of room fast. |
| **Settings search / ⌘K-first with contextual 'gear' links** | Very large settings surfaces (OS-level, enterprise admin) | Fast if you know the term; needs synonyms; still need a browsable structure. |

**Sources:** [saasui.design – Settings page UX patterns](https://www.saasui.design/blog/saas-settings-page-ux-patterns) · [SaaSFrame – Settings page design examples](https://www.saasframe.io/blog/saas-settings-page-design-examples) · [techinterview.org – Settings page architecture that scales](https://www.techinterview.org/post/3233475401/build-settings-page-architecture-that-scales/?format=md) · [Atlassian – Designing Atlassian's new navigation](https://www.atlassian.com/blog/how-we-build/designing-atlassians-new-navigation)

---

## Keyboard shortcut discoverability (`nav-keyboard-shortcuts`)
**Platform:** desktop | **Principles:** `flexibility-efficiency`, `recognition-over-recall`, `consistency-standards`, `progressive-disclosure` | **Live demo:** `site/src/demos/navigation/nav-keyboard-shortcuts.tsx`

**Problem:** Your app has 40 shortcuts. How do users find out they exist?

### ✕ Don't — Shortcuts documented only in a help-center PDF
Single-letter shortcuts (e, a, #) fire anywhere — even while typing in a comment — and are listed only in a help-center article. Menus and tooltips show no keys, Mac users see 'Ctrl+K', and ⌘C is overridden to 'copy issue ID'. There's no way to turn them off.
- ✕ NN/g: a cheat sheet is the last resort; show shortcuts inline and in tooltips.
- ✕ Overriding well-known shortcuts breaks consistency.
- ✕ Single-key shortcuts without an off switch fail WCAG 2.1.4 and fire accidentally.
- ✕ Wrong OS modifiers undermine trust (Knock).

### ✓ Do — Shortcuts taught in context
Hovering 'Assign' shows a tooltip 'Assign  A'; menus show right-aligned gray keys; after a user assigns via mouse three times a small toast says 'Tip: press A to assign'. '?' opens a searchable shortcut sheet grouped by area, and the ⌘K palette shows each action's key. Keys use ⌘ on Mac and Ctrl on Windows, single-key shortcuts are disabled while focus is in a text field and can be turned off in Preferences.
- ✓ Gradual, in-context exposure (NN/g accelerators; Superhuman nudges).
- ✓ Recognition: the key is shown where the action is.
- ✓ Respects platform conventions and doesn't override standard keys.
- ✓ Remains optional and accessible.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Inline display (menus, tooltips, palette)** | Always — baseline for any app with shortcuts | Low cost; passive, some users never notice. |
| **Contextual nudges after slow-path use** | Core repeated actions for daily users | High learning impact; can annoy if too frequent — cap and allow dismiss. |
| **'?' shortcut reference sheet** | Apps with many shortcuts and expert users (Gmail, GitHub, Linear) | Complete reference; only found by already-curious users. |

**Sources:** [NN/g – UI Accelerators](https://www.nngroup.com/articles/ui-accelerators/) · [GitHub Primer – Keyboard shortcuts](https://primer.style/accessibility/patterns/keyboard-shortcuts) · [Knock – How to design great keyboard shortcuts](https://knock.app/blog/how-to-design-great-keyboard-shortcuts) · [Superhuman help – Shortcuts and Cmd+K](https://help.superhuman.com/article/478-superhuman-command)

---
