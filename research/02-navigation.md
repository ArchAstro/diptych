# 02 — Navigation, Menus & Information Architecture

Research notes for the "good vs bad design" site. Scope: complex multi-user web apps (Linear/Notion/Slack/GitHub/Figma class) on desktop + mobile browsers, with iOS/Android native conventions as the reference for what mobile users expect.

Legend: **[D]** desktop · **[iOS]** · **[And]** Android · **[MW]** mobile web · **★** = number/stat from a study · `→` = design implication.

---

## 0. Cross-cutting principles (the "why" behind every nav decision)

1. **Visible beats hidden.** Hidden nav is used less, found later, and makes tasks slower (see §1). Luke Wroblewski: *"Obvious always wins."* Cases: Polar (segmented control → toggle menu) "engagement plummeted"; Zeebox (tabs → drawer) "engagement fell drastically"; Facebook iOS + Redbooth (hamburger → tab bar) engagement/sessions rose. *"Critical parts of the app were now out of sight and thereby out of mind."* — [LukeW, Obvious Always Wins](https://www.lukew.com/ff/entry.asp?1945)
2. **Information scent.** Users click the link whose label best predicts the payoff ("the user's imperfect estimate of the value that the source will deliver"). Labels are the #1 cue; vague ("More", "Resources", "Learn more"), branded or jargon labels kill scent. Context is weaker on small screens → labels must stand alone. — [NN/g, Information Scent](https://www.nngroup.com/articles/information-scent/)
3. **Recognition over recall.** Menus, mega menus, palettes with visible results all let users *see* options instead of remembering them ("see rather than try to remember"). — [NN/g, Mega Menus](https://www.nngroup.com/articles/mega-menus-work-well/)
4. **You-are-here.** NN/g: failing to show current location is "probably the most common menu mistake." — [NN/g, Menu Design checklist](https://www.nngroup.com/articles/menu-design/). Krug's **trunk test**: dropped onto any page, can you instantly name Site ID, page name, sections, local nav, "you are here", and search? — Krug, *Don't Make Me Think* ch. 6 ([O'Reilly](https://oreilly.com/library/view/dont-make-me/9780133597271), [summary](https://concepts.dsebastien.net/concept/trunk-test/))
5. **Jakob's law / boring nav wins.** Familiar placements (app nav on the left, utility top-right, tab bar bottom on iOS) outperform clever ones. Allen Pike: boring affordances "lead to more navigation, and faster navigation." — [Allen Pike, Navigation Should Be Boring](https://allenpike.com/2019/navigation-should-be-boring)
6. **Fitts's law.** Put frequent items close to the trigger/thumb; bigger targets. NN/g checklist #16: "Place frequently used commands close to their launch point." Touch targets ≥ 1 cm × 1 cm (NN/g breadcrumbs) / ~10 mm (Smashing) / 44 pt (Apple) / 48 dp (Material).
7. **Hick's law.** More visible choices = longer decision time → group, chunk, and prioritize (mega-menu grouping, ≤ 5 tabs, ≤ ~3 groups in a context menu).
8. **Accelerators are redundant, never required.** Shortcuts, gestures, right-click, ⌘K should be "readily available, yet easy to ignore." — [NN/g, UI Accelerators](https://www.nngroup.com/articles/ui-accelerators/)

---

## 1. Global navigation: top bar vs sidebar vs hidden

### Evidence on hidden navigation
★ NN/g quantitative study, **179 participants, 6 sites, desktop + phone** ([NN/g, Hamburger Menus and Hidden Navigation Hurt UX Metrics](https://www.nngroup.com/articles/hamburger-menus/)):

| Metric | Hidden | Visible | Combo |
|---|---|---|---|
| Nav used — desktop | **27%** | 48% | 50% |
| Nav used — mobile | 57% | — | 86% |
| Task difficulty (1–7, lower = easier) | 2.6 | 2.1 | 2.3 |

- Hidden nav **cuts content discoverability by >20%** vs visible/combo ("cut almost in half" on desktop per NN/g summaries).
- Task time: desktop **≥39% longer** with hidden nav; mobile **15% longer** than combo.
- Time to first nav use: desktop +5–7 s; mobile +~2 s.
- Desktop hurt more than mobile.
- Recommendation: **desktop — never hide nav**; **mobile — if ≤4 top-level items, show them**; if more, a combo (some visible + "Menu") plus in-page links.
- Mobile companion ([NN/g, Find Navigation on Mobile](https://www.nngroup.com/articles/find-navigation-mobile-even-hamburger/)): best performers used **combination** nav with a salient top-level element. SupermarketHQ 89% nav use vs Bloomberg 44%; time to nav 24 s vs 33 s. Bloomberg's tiny low-contrast menu icon next to the logo was mistaken for a banner; one user gave up. Hamburger is "not so universal that everyone knows it."
- Hamburger icon recognizability: most recognize it in standard top-left position, but adding the word **"Menu"** helps less tech-savvy users. — [NN/g, Hamburger Icon Recognizability](https://www.nngroup.com/articles/hamburger-menu-icon-recognizability/)

### Top bar vs left sidebar [D]
- NN/g: app primary nav goes **on the left**; website primary nav in the header; utility nav above primary. — [Menu Design](https://www.nngroup.com/articles/menu-design/)
- ★ Users look at the **left half of the screen ~80%** of the time; vertical lists scan with fewer fixations than horizontal. — [NN/g, Vertical Navigation](https://www.nngroup.com/articles/vertical-nav/)
- Vertical nav **scales**: adding items rarely requires redesign; horizontal forces tiny fonts / truncated labels / fewer categories. Teams fear >7–9 top-level items; vertical can hold more (Arbor: 13).
- Cost: content-to-chrome ratio. ★ Nua Bikes: ~**5:1** vertical vs ~**12:1** horizontal. Negligible on wide desktop; bad on tablets.
- Don't show both a horizontal bar and a hamburger with the same items. Don't go icon-only for occasional-use sites (OK-ish for daily-use apps once learned). Put less-important items at the bottom of long vertical menus (fold).
- **Atlassian 2024–25 nav redesign:** moved product nav from the top bar to a **sidebar** to match Google Workspace/Slack/Teams; top bar now holds only universal actions (search, create). Research: 16 Jira users wanted customization → **Starred** + **Recent**; 160-user Chrome-extension test ("Users loved the customization options so much that they wanted more"); internal testing found the **collapse control was hard to discover**. Most needs met by 3 components: menu button, flyout menu, expandable menu. Audit found 23 major cross-product inconsistencies. Wider indentation truncated labels → went compact. — [Atlassian, Designing Atlassian's new navigation](https://www.atlassian.com/blog/how-we-build/designing-atlassians-new-navigation)
- **Linear** "inverted-L" chrome (sidebar + top header): 2024 redesign aimed to "reduce visual noise, maintain visual alignment, and increase the hierarchy and density of navigation elements"; nav chrome should **recede** once you've arrived (sidebar was too bright). Electron + browser: back/forward/tabs must be removable for web. — [Linear, How we redesigned the Linear UI](https://linear.app/now/how-we-redesigned-the-linear-ui), [Behind the latest design refresh](https://linear.app/blog/behind-the-latest-design-refresh)
- **Linear personalized sidebar (Dec 2024):** reorder, hide rarely used items, choose unread style (count vs dot). — [Linear changelog](https://linear.app/changelog/2024-12-18-personalized-sidebar)
- **GitHub 2023 global nav:** breadcrumbs reflecting IA of every page; hamburger (upper-left) opens a site-wide menu of frequent areas + your teams/repos (filterable); issues/PRs/notifications always one click away top-right; command palette integrated with code search. — [GitHub blog](https://github.blog/news-insights/product-news/exploring-github-with-the-redesigned-navigation-now-in-public-beta/), [changelog GA](https://github.blog/changelog/2023-10-17-redesigned-navigation-now-available-to-all-users/)
- **Slack 2023 redesign:** left rail of tabs — Home, DMs, Activity (+ Later, More); window narrows → tabs collapse into **More**. Removing the workspace switcher angered multi-workspace users → restored as optional (⇧S / Ctrl+Shift+S). — [Slack help](https://slack.com/intl/en-au/help/articles/16764236868755-An-overview-of-Slacks-new-design), [Stanford UIT](https://uit.stanford.edu/service/slack/redesign2023/sidebar)

### Platform mapping
| Width | Few dests (≤5) | Many dests |
|---|---|---|
| Compact <600dp (phone) | Bottom nav bar | Modal drawer |
| Medium 600–840dp (tablet) | Nav rail | Drawer |
| Expanded ≥840dp (desktop) | Nav rail | Persistent drawer / sidebar |
— Material 3 window-size classes via [Android, Build adaptive navigation](https://developer.android.com/develop/adaptive-apps/guides/build-adaptive-navigation), [Android large screens](https://developer.android.com/design/ui/large-screens). Note: under Material 3 Expressive the standard drawer is being deprecated in favor of an **expanded nav rail** ([SAP Fiori for Android M3 notes](https://www.sap.com/design-system/fiori-design-android/v25-8/components/m3-standard-components/navigation-drawer/usage)).

Anti-patterns: hamburger on desktop; icon-only rail for occasional users; nav that changes between pages; no current-location highlight; branded labels ("Hub", "Pulse", "Spaces").

---

## 2. Sidebars that collapse [D]

- Apple HIG Sidebars ([HIG](https://developer.apple.com/design/human-interface-guidelines/sidebars)):
  - "Consider letting people hide the sidebar" but **"Avoid hiding the sidebar by default to ensure that it remains discoverable."**
  - Use platform-known hide/show (iPad edge swipe; macOS button + View ▸ Show/Hide Sidebar).
  - **No more than two levels of hierarchy**; deeper → split view with a content list column.
  - Let people **customize** sidebar contents; group with disclosure controls.
  - macOS: auto-collapse when window narrows (Mail); **don't put critical actions at the bottom** (window bottoms get hidden).
  - iPad: "Consider using a tab bar first"; tab bar can convert to sidebar.
- Atlassian: collapse affordance was hard to discover in testing → iterate on it.
- Linear: collapsible sections remembered across sessions; whole sidebar toggles with `[`, clicking the border, or "Collapse" in ⌘K; collapsed sidebar can peek on hover. — [Linear changelog 2019](https://linear.app/changelog/2019-11-11-new-sidebar), [search summary of changelog](https://linear.app/changelog/unpublished-collapsible-sidebar)
- Figma UI3: floating panels **reversed** after beta — they cramped the canvas and "slowed people down" ("Speed is a feature" — KC Oh). Replaced by **Minimize UI** (⇧\\) that collapses both panels but keeps tools one click away. Icon-only controls slowed users (had to wait for tooltip) → visible labels. — [Figma, Our approach to designing UI3](https://www.figma.com/blog/our-approach-to-designing-ui3/), [Figma help, Navigating UI3](https://help.figma.com/hc/articles/23954856027159)
- Notion sidebar: Favorites section only appears after first favorite; sections Teamspaces / Shared / Private; sections collapsible by clicking names; reorder by drag; `<<` / `>>` toggles. Caveat: dragging a page into Private silently removes everyone else's access. — [Notion help](https://www.notion.com/help/navigate-with-the-sidebar)

**Good collapsed state** = icon rail (~56–64 px) with tooltips on hover + persistent active indicator + a visible expand chevron + keyboard toggle; persisted per user. **Bad** = sidebar slides completely off-canvas with only a tiny unlabeled icon to bring it back; state forgotten on reload; active item invisible when collapsed.

---

## 3. Workspace / org switchers (multi-tenant)

- Placement: "almost always in a persistent, consistent spot at the **top-left of the sidebar** or the top of the app chrome"; profile/account menu separate (top-right or sidebar bottom). — [saasui.design, Workspace switcher patterns](https://www.saasui.design/blog/saas-workspace-organization-switcher-ux-patterns)
- Always show **current workspace name + distinct avatar/color** on every screen. "Distinct per-workspace theming or avatars is the single cheapest, highest-value safeguard" against cross-tenant mistakes.
- Scale: 1 workspace → quiet; 3–8 → simple list; dozens → **search**, recent/favorite sort, grouping ("yours" vs "invited").
- Rows: avatar, name, role/plan, ✓ on active. Create/Join inside the switcher; pending invites visible.
- After switch: refresh data, land on new workspace home, persist last-used; light confirmation for irreversible actions right after a switch.
- Anti-patterns: current tenant only visible when open; identical-looking tenants; unlabeled-icon switcher; stale data from old tenant under new label; random unsearchable order; **one overloaded menu mixing switch + settings + invites + profile + logout**.
- Roles are per-workspace (admin in one, read-only in another). — [Palo Alto Networks docs](https://docs.paloaltonetworks.com/content/techdocs/en_US/next-gen-trust-security/next-gen-trust-security/about-vaas/c-about-workspaces/t-switch-workspace.html)
- Workspace vs organization modelling: separate SSO/admin policy/email domain/billing → org. — [WorkOS](https://workos.com/blog/multi-tenant-b2b-apps-workos-organizations)
- Slack precedent: removing the switcher broke multi-workspace users → had to restore with ⇧S.
- Pattern galleries: [SaaSFrame workspace switcher](https://www.saasframe.io/patterns/workspace-switcher), [Clerk OrganizationSwitcher](https://clerk.com/components/organization-switcher).
- URL: include tenant slug in the path (`/acme/issues/123`, GitHub/Linear/Vercel style) so links are unambiguous and switching = navigating. (Design inference consistent with §12 URL-as-state.)

---

## 4. Breadcrumbs

NN/g 11 guidelines ([NN/g, Breadcrumbs](https://www.nngroup.com/articles/breadcrumbs/)):
1. Supplement, don't replace, global/local nav.
2. Show **hierarchy, not session history**.
3. One canonical path for polyhierarchies.
4. Include current page as last item…
5. …**unlinked** ("You should never have a link that does nothing") and visually distinct.
6. Link only real pages (skip label-only categories).
7. Skip on flat (1–2 levels) or linear sites.
8. Home link in global nav **or** breadcrumb, not both.
9. Mobile: no multiline wrapping.
10. Mobile: no tiny/crowded crumbs — targets ≥ 1 cm × 1 cm.
11. Mobile: show only the last level(s) (e.g. "‹ Parent").
- GitHub 2023: breadcrumbs added to "reflect the information architecture of every page"; let you move **up or sideways** (crumb segments open sibling pickers, e.g. org ▸ repo dropdown).
- Complex apps: middle-truncate long trails with "…" that opens the hidden levels; each crumb ≤ ~24 chars with ellipsis + full title tooltip.
- Platform: [iOS] no breadcrumbs — the navigation bar's back button shows the parent title (standard Back chevron; HIG says don't label it "Back"). — [HIG Toolbars](https://developer.apple.com/design/human-interface-guidelines/toolbars)

---

## 5. Tabs (and too many tabs)

NN/g 20 guidelines ([NN/g, Tabs Used Right](https://www.nngroup.com/articles/tabs-used-right/)) — key ones:
- "The fewer tabs, the better." 1–2-word plain labels. Default tab = most-used.
- Don't use tabs when users must **compare** across tabs.
- Don't mix in-page tabs and navigation tabs in one control; don't style links as tabs.
- **≥2 selection indicators** (e.g. underline + bold/color); unselected tabs must still look clickable (contrast).
- Tab list **above** the panel, **single row**, visually connected.
- No all-caps.
- Keyboard + ARIA (`tablist`, `tab`, `tabpanel`; arrow keys move between tabs — [WAI-ARIA APG Tabs](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/)).
- **Too many tabs anti-patterns:** carousel/scrolling tab bars (hidden tabs, more interaction cost), **stacked multi-row tabs** (selected row jumps next to panel → destroys spatial memory), vertical/bottom tab lists get overlooked.
- Mobile: accordions often beat tabs for short content; desktop tabs preferred.
- **Priority+ pattern** for overflow: show as many as fit, rest under a labeled "More ▾". — [Brad Frost, Revisiting Priority+](https://bradfrost.com/blog/post/revisiting-the-priority-pattern/) (Guardian, SBNation, Facebook). Caveat: political ordering; "Nobody clicks 'more' links" (Frost's early doubt) → the More trigger must be clearly labeled.
- Apple: avoid overflow tabs; iOS auto-creates a **More** tab that "makes it harder for people to reach and notice content"; **don't disable or hide tabs**; tabs are for navigation, not actions; badges only for critical info. — [HIG Tab bars](https://developer.apple.com/design/human-interface-guidelines/tab-bars)
- Apple toolbars: define which items move to overflow as width shrinks; system adds overflow automatically on macOS/iPadOS; "avoid layouts that cause toolbar items to overflow by default." — [HIG Toolbars](https://developer.apple.com/design/human-interface-guidelines/toolbars)
- Slack: tabs collapse into "More" when window narrows (Priority+ in the wild).

---

## 6. Mega menus & dropdown menus (hover vs click, diagonal intent, keyboard)

### Timing numbers
- NN/g: pointer stationary **500 ms** before showing hover content; then show within **100 ms**; keep open until pointer has been outside both trigger and panel for **500 ms**; remove in **<100 ms**. "Violating this guideline will make the screen flicker insufferably." — [NN/g, Mega Menus](https://www.nngroup.com/articles/mega-menus-work-well/)
- ★ Baymard: hover delay of **300–500 ms**; **60%** of e-commerce sites lack one; **74%** of desktop sites use hover drop-downs. Users: "This really annoys me. I would just probably leave the website now." Dell example: diagonal move toward "Laptops" subcats triggered neighbour "Desktops". — [Baymard, Drop-down flickering](https://baymard.com/blog/dropdown-menu-flickering-issue)

### Diagonal problem / safe triangle
- Amazon's "Shop by Department": no delay; instead, a triangle from the cursor to the submenu's top & bottom corners — while the cursor moves inside it, keep the current submenu; leave it → switch instantly. Ben Kamens' jQuery-menu-aim (Khan Academy). "the submenu will disappear out from under you" otherwise. — [Ben Kamens, Breaking down Amazon's mega dropdown (2013)](https://bjk5.com/post/44698559168/breaking-down-amazons-mega-dropdown)
- React Aria: atan2 of pointer delta vs angles to submenu's inner corners, **+15° tolerance**, **two consecutive invalid movements** before closing (tremor tolerance), timeout reset on each move, sample every ~16 ms, ignore pen/touch, "lean towards using a larger timeout value." — [React Aria blog](https://react-aria.adobe.com/blog/creating-a-pointer-friendly-submenu-experience)
- Linear: CSS `clip-path` polygon safe area ~40 lines; old design forced an upside-down-L mouse path. — [Linear, Invisible details](https://linear.app/blog/invisible-details)
- Smashing walkthrough (SVG triangle with `pointer-events` on the path only; Radix-inspired). — [Smashing, Better Context Menus With Safe Triangles](https://www.smashingmagazine.com/2023/08/better-context-menus-safe-triangles/). Libraries: Floating UI `safePolygon()`, Framer [cursor trajectory](https://www.framer.com/blog/cursor-trajectory/), Rippling [useSafeArea](https://www.rippling.com/blog/no-more-menu-rage-smooth-navigation-with-usesafearea).

### Hover vs click
- NN/g checklist #13: **click-activated submenus** — "Hover is not universally available" (touch, keyboard). #14: avoid multilevel cascades (2 tiers already frustrating; >2 inadvisable). #12: caret on items that open submenus. — [Menu Design](https://www.nngroup.com/articles/menu-design/)
- Apple: submenus sparingly, **one level**, >~5 items → make a new menu. — [HIG Menus](https://developer.apple.com/design/human-interface-guidelines/menus)
- Mega menu content: groups from card sorting, medium granularity, front-loaded labels, most important group top-left, each item once, **no form widgets inside**, search stays visible on page, strong border.

### Keyboard (WAI-ARIA)
- Menu button: `aria-haspopup="menu"`, `aria-expanded`; Enter/Space/↓ opens + focuses first item; ↑ focuses last. — [APG Menu Button](https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/)
- Inside menu: ↑/↓ move, Home/End, type-ahead, → opens submenu, ← / Esc closes and returns focus to trigger. — [APG Menu & Menubar](https://www.w3.org/WAI/ARIA/apg/patterns/menubar/)
- Nav "mega menus" of links should use disclosure (`button aria-expanded` + list of links), not `role=menu`. — [APG Disclosure Navigation example](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-navigation/)

### Menu content rules (Apple HIG Menus)
- Verb labels, title case, no articles; **ellipsis (…)** when more input is needed; dim unavailable items (regular menus), keep the menu openable even if all dimmed; important items first; group with separators; keep related commands together; mind length; checkmarks for toggled attributes; icons all-or-none per group. — [HIG Menus](https://developer.apple.com/design/human-interface-guidelines/menus)

---

## 7. Context menus / right-click

- Apple HIG ([Context menus](https://developer.apple.com/design/human-interface-guidelines/context-menus)):
  - "hidden by default, so people might not know it's there" → **"Always make context menu items available in the main interface, too."**
  - Relevance only; small number of items; support consistently everywhere ("If you provide context menus for items in some places but not in others, people won't know where they can use the feature").
  - ≤ **~3 groups**; one submenu level max.
  - **Hide** unavailable items (unlike regular menus which dim).
  - Most frequent items nearest the pointer/finger (reverse order if menu opens upward).
  - iOS: destructive items **last**, red; show a **preview** of the target; long-press. Don't provide both context menu and edit menu on the same item.
  - Apple: shortcuts in main menus, not context menus.
- NN/g ([Contextual menus](https://www.nngroup.com/articles/contextual-menus/)): same options regardless of trigger (right-click, kebab, long-press); ≤ **10–12 items**; frequency order; complete command families (Cut/Copy/Paste); **show shortcuts** to teach them (differs from Apple); never gesture-only; avoid gear/hamburger as trigger; no global commands.
- Linear: right-click on issue → status, priority, assignee, estimate, relations, cycle, project, copy branch, archive; right-click shows the shortcut → users learn it. — [Linear, Invisible details](https://linear.app/blog/invisible-details)
- Web gotcha: overriding the browser context menu everywhere breaks copy link / open in new tab. Only override on app objects (rows, cards, canvas), never on plain text/links.
- [And] long-press → context menu or modal bottom sheet ([Material Menu.md](https://github.com/material-components/material-components-android/blob/master/docs/components/Menu.md)).

---

## 8. Overflow "…" menus (kebab ⋮ / meatballs ⋯)

- NN/g ([Contextual-menu guidelines](https://www.nngroup.com/articles/contextual-menus-guidelines/), [video](https://www.nngroup.com/videos/overflow-menu-icons/)):
  1. Keep critical/frequent actions **visible**.
  2. Place icon **in/next to the object** it controls (proximity).
  3. Visible without hover; large, high-contrast (border helps).
  4. Don't mix global + object actions in one menu.
  5. One icon style, used consistently, only for contextual menus.
  6. Add a specific label/tooltip ("Post actions", not "Options").
  7. Don't use ⋯ to expand content ("Read more").
  8. Don't hide 1–2 actions that fit (Trulia meatball holding only Share + Hide was mistaken for a carousel control).
  9. Hamburger = main nav only.
  10. Keyboard + screen reader operable.
- Icons are recognized ("more options") but have **low information scent** — users can't predict contents.
- Daniel Burka: stop overusing overflow menus; "More", "Menu" or "…" are not clear labels. — [freeCodeCamp](https://www.freecodecamp.org/news/stop-the-overuse-of-overflow-menus-5caa4b54e843)
- Apple pull-down buttons: don't put **all** of a view's actions in one pull-down; ≥3 items to be worthwhile; More button "can also hinder discoverability"; destructive item → red + confirmation action sheet/popover. — [HIG Pull-down buttons](https://developer.apple.com/design/human-interface-guidelines/pull-down-buttons)
- Apple toolbar More menu: "Try to include all actions in the toolbar if possible, and only add this menu if you really need it."

---

## 9. Command palette (⌘K) & keyboard shortcuts

### Command palette
Superhuman's 10 principles ([Superhuman, How to build a remarkable command palette](https://blog.superhuman.com/how-to-build-a-remarkable-command-palette/)):
1. Available everywhere, same shortcut.
2. Same shortcut toggles it closed, focus returns.
3. Centralized registry.
4. Omnipotent — every action = UI element + shortcut + command.
5. Visually imposing; last item partly cut off to imply more.
6. **Shows each command's shortcut** — "learn the shortcut for next time."
7. Forgiving fuzzy search ("opn" → Open).
8. **Synonyms/aliases**, display "Title (matching alias)".
9. Ranking: defaults, boosts, usage history.
10. Context-aware (hide irrelevant, boost relevant).
- Retool: a **Top result** section above categories so best match wins; scope to current context with removable "pills"; one surface for both search (nouns) and actions (verbs) using sections; keep palette open to chain actions. — [Retool, Designing the command palette](https://retool.com/blog/designing-the-command-palette)
- Raycast: Root Search = home; **⌘K opens the Action Panel** for the selected item; Enter = primary action; Esc goes back; each action shows its shortcut on the right; fuzzy filter. — [Raycast manual, Action Panel](https://manual.raycast.com/action-panel)
- GitHub 2023: palette + code search unified, with a visible header button to open it (discoverability). Linear: ⌘K + `?` shortcut sheet.
- Empty state (before typing): recents + suggested/contextual commands, not a blank box.
- Mobile: no ⌘K; expose as a visible search field/button. Palette is an accelerator, never the only path.

### Shortcut discoverability
- NN/g: show shortcuts inline right-aligned in menus, in tooltips; contextual hints after users do something the slow way; cheat sheet = "last resort"; don't override Ctrl/⌘ C/V/A/P; confirm the accelerated action happened; provide undo. — [NN/g UI accelerators](https://www.nngroup.com/articles/ui-accelerators/)
- Superhuman: after mouse use, "nudge you to go even faster with the keyboard shortcut next time"; tooltips on icon hover; ⌘K → Shortcuts. — [Superhuman help](https://help.superhuman.com/article/478-superhuman-command)
- GitHub Primer: shortcuts are enhancements; every shortcut action must be reachable via a focusable control; register them so they appear in the `?` help dialog; single-key shortcuts must be disable-able/remappable (WCAG 2.1.4). — [Primer, Keyboard shortcuts](https://primer.style/accessibility/patterns/keyboard-shortcuts)
- Knock: show OS-correct modifiers (⌘ on Mac, Ctrl on Windows). — [Knock](https://knock.app/blog/how-to-design-great-keyboard-shortcuts)
- Research: recalling and choosing shortcuts "is a higher-order cognitive task" → users underuse them. — [Tableau Research, ShoCons](https://www.tableau.com/sv-se/research/publications/shocons-effective-display-shortcuts-icon-toolbars)

---

## 10. Search as navigation

- ★ NN/g: e-commerce first-search success **64%**; overall search success **74%**; after a failed first search, success drops to **28%**; intranet employees start with search only **19%** of tasks. Search + nav must work as a pair; navigation teaches the structure of the search space. Redirect exact category queries to category pages. — [NN/g, Search and Navigation](https://www.nngroup.com/articles/search-navigation/)
- ★ Spool/UIE: of 30 users none always searched first; ~20% used links exclusively; site content determines link- vs search-dominance. — [Center Centre, Are there users who always search?](https://articles.centercentre.com/?p=15)
- Apple Searching: if search is important give it a **primary position** (search tab on iOS tab bar trailing end); single place to search everything; **clearly display current scope**; recents + suggestions; privacy for history. — [HIG Searching](https://developer.apple.com/design/human-interface-guidelines/searching)
- NN/g mega menus: keep the search box always visible, not inside a menu.

---

## 11. Mobile primary nav: hamburger vs tab bar; iOS vs Android

- ★ Hoober: **1,333** people observed (2013): **49%** one-handed, 36% cradled, 15% two-handed → bottom of screen is the thumb zone. — [UXmatters, How do users really hold mobile devices](https://www.uxmatters.com/mt/archives/2013/02/how-do-users-really-hold-mobile-devices.php), [Smashing, Thumb Zone](https://www.smashingmagazine.com/2016/09/the-thumb-zone-designing-for-mobile-users/)
- NN/g mobile patterns: nav/tab bar best ≤ 4–5 items; labeled icons "a recommended best practice in most cases"; carousel tab bars → "Out of sight is out of mind"; hamburger = least discoverable, fine for browse-mostly content sites; edge-swipe drawers conflict with iOS swipe-back. — [NN/g, Mobile Navigation Patterns](https://www.nngroup.com/articles/mobile-navigation-patterns/)
- Smashing: tab bar ≤5; hamburger ≥2 taps to reach any page and hides current location; Redbooth sessions rose after hamburger→tab bar. — [Smashing, Basic patterns for mobile navigation](https://www.smashingmagazine.com/2017/05/basic-patterns-mobile-navigation/)
- [iOS] HIG Tab bars: navigation not actions; **keep visible** throughout (hide only under modals); always label (single words); don't disable/hide tabs; avoid More overflow; badges for critical info; iOS 26: floating tab bar can minimize on scroll; dedicated search tab at trailing end; iPad: tab bar at top, convertible to sidebar; default ≤5 tabs. — [HIG Tab bars](https://developer.apple.com/design/human-interface-guidelines/tab-bars)
- [And] Material nav bar: **3–5 destinations**; `BottomNavigationView` doesn't support >5; label visibility "auto" hides unselected labels at ≥4 items (prefer `labeled`); active indicator pill. — [Material Components Android, Bottom Navigation](https://github.com/material-components/material-components-android/blob/master/docs/components/BottomNavigation.md)
- [MW] Mobile web: browser chrome (Safari bottom URL bar on iOS 15+) competes for the bottom edge → a sticky bottom nav must respect `env(safe-area-inset-bottom)`; many complex web apps use a top bar with 3–4 visible items + "Menu", or a bottom bar in PWAs. Never hide all nav behind an unlabeled icon (Bloomberg case).

### iOS action sheets vs Android bottom sheets vs custom dropdowns
- [iOS] Action sheet: choices related to an **intentional action** (not a menu people chose to reveal); Cancel at bottom; destructive styled + top; don't scroll; use sparingly. "Use an action sheet — not a menu — to provide choices related to an action." For revealing options, iOS uses **pull-down menus/context menus** (UIMenu). — [HIG Action sheets](https://developer.apple.com/design/human-interface-guidelines/action-sheets), [HIG Menus](https://developer.apple.com/design/human-interface-guidelines/menus)
- [iOS] Sheets: medium/large detents; **grabber**; swipe down to dismiss (confirm with action sheet if unsaved); one sheet at a time; Cancel leading / Done trailing; "Avoid using a sheet to help people navigate your app's content" (watchOS line, but principle). — [HIG Sheets](https://developer.apple.com/design/human-interface-guidelines/sheets)
- [And] Bottom sheets: **modal** (scrim, tap-outside or drag-down to dismiss, alternative to menus/simple dialogs on mobile) vs **standard** (coexists with content); drag handle 48 dp, accessible. — [Material Components Android, Bottom Sheet](https://github.com/material-components/material-components-android/blob/master/docs/components/BottomSheet.md)
- [MW] Desktop-style tiny dropdown on a phone = 28 px rows, opens off-screen, needs precision taps. Mobile-web equivalent: full-width bottom sheet with ≥44–48 px rows, grabber, scrim, Cancel.

---

## 12. Back button, deep linking & URLs as state

- NN/g URL as UI: readable, **hackable** (strip the end → parent level), **persistent** ("all URLs live forever"), shareable. — [NN/g, URL as UI](https://www.nngroup.com/articles/url-as-ui/)
- NN/g user control & freedom: "Never stop users from leaving your site by disabling the browser Back button"; full-screen overlays → Back should close them; Back ≠ "up one level" (confuses). — [NN/g, User Control and Freedom](https://www.nngroup.com/articles/user-control-and-freedom/)
- ★ Baymard: **59%** of e-commerce sites violate ≥1 of 4 Back expectations: overlays (**37%** fail — Back should close the overlay), filtering/sorting (**27%** fail — each filter state is a history entry), accordion checkout steps, list → detail → Back restores **scroll position**. Use `history.pushState` for anything users perceive as a new page; not for truncated "read more" content. — [Baymard, Back button expectations](https://baymard.com/blog/back-button-expectations)
- Smashing: users distrust browser Back; don't push history for every toggle/carousel/checkbox; confirm if Back would lose data. — [Smashing, Designing a better back button UX](https://www.smashingmagazine.com/2022/08/designing-better-back-button-ux/)
- SPAs don't get Back "for free." — [Oracle Alta, Browser Back Button](https://www.oracle.com/webfolder/ux/middleware/alta/patterns/BrowserBackButton.html)
- [And] Predictive back: preview destination during swipe; avoid touch targets in system gesture areas. — [Android, Predictive back design](https://developer.android.com/design/ui/mobile/guides/patterns/predictive-back)
- [iOS] Edge-swipe = back; don't put a custom gesture there (NN/g Sephora example).
- **Multi-user apps rule:** anything a teammate might need to see (selected issue, open tab, filters, view mode, sort, workspace) belongs in the URL so "Copy link" reproduces the exact view; transient UI (hover, open dropdown) does not.

---

## 13. Settings IA

- Three scopes: **Personal / Workspace / Org**; label scope clearly — anti-pattern: "Mixing personal settings and workspace settings with no clear scope label." Left sidebar = "most scalable pattern"; tabs only for a few sections or second level. Save state always visible (autosave with confirmation **or** explicit Save with clear disabled/enabled). **Danger zone** at bottom, distinct style, typed confirmation for irreversible actions. — [saasui.design, Settings patterns](https://www.saasui.design/blog/saas-settings-page-ux-patterns)
- Search becomes essential past ~30 settings; hide what a role can't understand, **disable + tooltip** what is role-restricted but relevant; settings often mirror org structure instead of user's mental model. — [techinterview.org settings architecture](https://www.techinterview.org/post/3233475401/build-settings-page-architecture-that-scales/?format=md), [SaaSFrame settings examples](https://www.saasframe.io/blog/saas-settings-page-design-examples)
- Linear cited: workspace settings at top, account settings at bottom of the settings sidebar. Amplitude: anyone can view org settings, only admins edit. — [Amplitude docs](https://amplitude.com/docs/en/admin/account-management/account-settings)
- Atlassian: settings location was hard to find at first in testing but matched other tools once found → invest in onboarding to settings.
- Each settings page should have its own URL (deep-linkable from errors/emails: "Update billing" → `/acme/settings/billing`).

---

## 14. Empty nav states

NN/g 3 guidelines for complex apps ([NN/g, Empty State Interface Design](https://www.nngroup.com/articles/empty-state-interface-design/)):
1. **Show system status** — blank panel = loading? failed? empty? Never flash "No records" while loading (destroys trust).
2. **In-context learning** — e.g. DataDog "Star your favorites to list them here."
3. **Direct pathways** — a button that does the thing (Create alert, Load demo data), not instructions.
- Applies to nav: empty Favorites/Starred sections, empty Recent list in ⌘K, new user with no workspace (guide to create/join), no projects in sidebar. Apple: if a tab's content is empty, **explain why** rather than hiding/disabling the tab. Notion hides Favorites until the first favorite exists (acceptable because the star action is visible on every page).

---

## 15. Card sorting & tree testing (how to get the IA right)

- Card sorting = **generate** structure. Open (most common), closed (better replaced by tree testing), hybrid (NN/g "generally recommend[s] against"). ★ Qualitative **≥15** participants; quantitative **30–50**. — [NN/g, Card Sorting](https://www.nngroup.com/articles/card-sorting-definition/)
- Tree testing (reverse card sort) = **evaluate** a hierarchy without visual design. Measures success rate, time, **directness** (bounced vs straight), **first click**, wrong picks, polyhierarchy needs. Write scenario tasks without the label words; warm-up task; define correct answers; between-subjects when comparing trees; pilot first. — [NN/g, Tree Testing](https://www.nngroup.com/articles/tree-testing/)
- Brad Frost: link priority is political (demoted department lost traffic) → use analytics + research, not org chart.
- NN/g mega menus: base groups on card sorting.

---

## 16. Quick reference: platform differences

| Concern | Desktop web app | iOS | Android | Mobile web |
|---|---|---|---|---|
| Primary nav | Left sidebar (collapsible to rail) or top bar for ≤7 items | Bottom tab bar ≤5, labeled; iPad tab→sidebar | Nav bar 3–5 / rail / drawer by width class | Top bar 3–4 visible + "Menu", or sticky bottom bar w/ safe-area |
| Options menu | Click menu, safe-triangle submenus, keyboard | Pull-down menu (UIMenu), context menu (long-press + preview) | Dropdown/popup menu, modal bottom sheet | Bottom sheet ≥44px rows |
| Action choices | Popover/menu + confirm dialog | Action sheet, Cancel bottom, destructive red | Modal bottom sheet / dialog | Bottom sheet |
| Back | Browser Back + breadcrumbs | Nav bar back chevron w/ parent title + edge swipe | System back (predictive) | Browser back; history.pushState |
| Accelerators | ⌘K, shortcuts, right-click | Long-press, swipe actions | Long-press | Visible search instead of ⌘K |

---

## Sources

- LukeW — Obvious Always Wins: https://www.lukew.com/ff/entry.asp?1945
- NN/g — Hamburger Menus and Hidden Navigation Hurt UX Metrics: https://www.nngroup.com/articles/hamburger-menus/
- NN/g — Find Navigation on Mobile (even hamburger): https://www.nngroup.com/articles/find-navigation-mobile-even-hamburger/
- NN/g — Hamburger Menu Icon Recognizability: https://www.nngroup.com/articles/hamburger-menu-icon-recognizability/
- NN/g — Menu Design Checklist: https://www.nngroup.com/articles/menu-design/
- NN/g — Mega Menus Work Well: https://www.nngroup.com/articles/mega-menus-work-well/
- NN/g — Breadcrumbs: https://www.nngroup.com/articles/breadcrumbs/
- NN/g — Tabs Used Right: https://www.nngroup.com/articles/tabs-used-right/
- NN/g — Contextual Menus: https://www.nngroup.com/articles/contextual-menus/
- NN/g — Contextual Menus guidelines (kebab/meatball): https://www.nngroup.com/articles/contextual-menus-guidelines/
- NN/g — Overflow Menu Icons (video): https://www.nngroup.com/videos/overflow-menu-icons/
- NN/g — UI Accelerators: https://www.nngroup.com/articles/ui-accelerators/
- NN/g — Information Scent: https://www.nngroup.com/articles/information-scent/
- NN/g — Vertical Navigation: https://www.nngroup.com/articles/vertical-nav/
- NN/g — Mobile Navigation Patterns: https://www.nngroup.com/articles/mobile-navigation-patterns/
- NN/g — Search and Navigation: https://www.nngroup.com/articles/search-navigation/
- NN/g — URL as UI: https://www.nngroup.com/articles/url-as-ui/
- NN/g — User Control and Freedom: https://www.nngroup.com/articles/user-control-and-freedom/
- NN/g — Empty State Interface Design: https://www.nngroup.com/articles/empty-state-interface-design/
- NN/g — Card Sorting: https://www.nngroup.com/articles/card-sorting-definition/
- NN/g — Tree Testing: https://www.nngroup.com/articles/tree-testing/
- Apple HIG — Tab bars: https://developer.apple.com/design/human-interface-guidelines/tab-bars
- Apple HIG — Menus: https://developer.apple.com/design/human-interface-guidelines/menus
- Apple HIG — Context menus: https://developer.apple.com/design/human-interface-guidelines/context-menus
- Apple HIG — Action sheets: https://developer.apple.com/design/human-interface-guidelines/action-sheets
- Apple HIG — Sidebars: https://developer.apple.com/design/human-interface-guidelines/sidebars
- Apple HIG — Pull-down buttons: https://developer.apple.com/design/human-interface-guidelines/pull-down-buttons
- Apple HIG — Sheets: https://developer.apple.com/design/human-interface-guidelines/sheets
- Apple HIG — Searching: https://developer.apple.com/design/human-interface-guidelines/searching
- Apple HIG — Toolbars (navigation bars): https://developer.apple.com/design/human-interface-guidelines/toolbars
- Android — Build adaptive navigation: https://developer.android.com/develop/adaptive-apps/guides/build-adaptive-navigation
- Android — Design for large screens: https://developer.android.com/design/ui/large-screens
- Android — Predictive back design: https://developer.android.com/design/ui/mobile/guides/patterns/predictive-back
- Material Components Android — Bottom Navigation: https://github.com/material-components/material-components-android/blob/master/docs/components/BottomNavigation.md
- Material Components Android — Bottom Sheet: https://github.com/material-components/material-components-android/blob/master/docs/components/BottomSheet.md
- Material Components Android — Menu: https://github.com/material-components/material-components-android/blob/master/docs/components/Menu.md
- SAP Fiori for Android — M3 navigation drawer deprecation note: https://www.sap.com/design-system/fiori-design-android/v25-8/components/m3-standard-components/navigation-drawer/usage
- Baymard — Drop-down menu flickering: https://baymard.com/blog/dropdown-menu-flickering-issue
- Baymard — Back button expectations: https://baymard.com/blog/back-button-expectations
- Smashing — Better Context Menus With Safe Triangles: https://www.smashingmagazine.com/2023/08/better-context-menus-safe-triangles/
- Smashing — Designing a Better Back Button UX: https://www.smashingmagazine.com/2022/08/designing-better-back-button-ux/
- Smashing — Basic Patterns for Mobile Navigation: https://www.smashingmagazine.com/2017/05/basic-patterns-mobile-navigation/
- Smashing — The Thumb Zone: https://www.smashingmagazine.com/2016/09/the-thumb-zone-designing-for-mobile-users/
- UXmatters (Hoober) — How Do Users Really Hold Mobile Devices: https://www.uxmatters.com/mt/archives/2013/02/how-do-users-really-hold-mobile-devices.php
- Ben Kamens — Breaking down Amazon's mega dropdown: https://bjk5.com/post/44698559168/breaking-down-amazons-mega-dropdown
- React Aria — Pointer-friendly submenu: https://react-aria.adobe.com/blog/creating-a-pointer-friendly-submenu-experience
- Linear — Invisible details: https://linear.app/blog/invisible-details
- Linear — How we redesigned the Linear UI: https://linear.app/now/how-we-redesigned-the-linear-ui
- Linear — Behind the latest design refresh: https://linear.app/blog/behind-the-latest-design-refresh
- Linear — Personalized sidebar changelog: https://linear.app/changelog/2024-12-18-personalized-sidebar
- Linear — New sidebar changelog (2019): https://linear.app/changelog/2019-11-11-new-sidebar
- Atlassian — Designing Atlassian's new navigation: https://www.atlassian.com/blog/how-we-build/designing-atlassians-new-navigation
- GitHub — Exploring GitHub with the redesigned navigation: https://github.blog/news-insights/product-news/exploring-github-with-the-redesigned-navigation-now-in-public-beta/
- GitHub — Redesigned navigation GA changelog: https://github.blog/changelog/2023-10-17-redesigned-navigation-now-available-to-all-users/
- GitHub Primer — Keyboard shortcuts: https://primer.style/accessibility/patterns/keyboard-shortcuts
- Slack — Overview of Slack's new design: https://slack.com/intl/en-au/help/articles/16764236868755-An-overview-of-Slacks-new-design
- Stanford UIT — Slack redesign sidebar: https://uit.stanford.edu/service/slack/redesign2023/sidebar
- Figma — Our approach to designing UI3: https://www.figma.com/blog/our-approach-to-designing-ui3/
- Figma help — Navigating UI3: https://help.figma.com/hc/articles/23954856027159
- Notion help — Navigate with the sidebar: https://www.notion.com/help/navigate-with-the-sidebar
- Superhuman — How to build a remarkable command palette: https://blog.superhuman.com/how-to-build-a-remarkable-command-palette/
- Superhuman help — Shortcuts and Cmd+K: https://help.superhuman.com/article/478-superhuman-command
- Retool — Designing the command palette: https://retool.com/blog/designing-the-command-palette
- Raycast manual — Action Panel: https://manual.raycast.com/action-panel
- Knock — How to design great keyboard shortcuts: https://knock.app/blog/how-to-design-great-keyboard-shortcuts
- Tableau Research — ShoCons: https://www.tableau.com/sv-se/research/publications/shocons-effective-display-shortcuts-icon-toolbars
- W3C WAI-ARIA APG — Menu Button: https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/
- W3C WAI-ARIA APG — Menu & Menubar: https://www.w3.org/WAI/ARIA/apg/patterns/menubar/
- W3C WAI-ARIA APG — Tabs: https://www.w3.org/WAI/ARIA/apg/patterns/tabs/
- W3C WAI-ARIA APG — Disclosure navigation: https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-navigation/
- Brad Frost — Revisiting the Priority+ pattern: https://bradfrost.com/blog/post/revisiting-the-priority-pattern/
- Allen Pike — Navigation Should Be Boring: https://allenpike.com/2019/navigation-should-be-boring
- Daniel Burka — Stop the overuse of overflow menus: https://www.freecodecamp.org/news/stop-the-overuse-of-overflow-menus-5caa4b54e843
- saasui.design — Workspace/org switcher patterns: https://www.saasui.design/blog/saas-workspace-organization-switcher-ux-patterns
- saasui.design — Settings page patterns: https://www.saasui.design/blog/saas-settings-page-ux-patterns
- SaaSFrame — Workspace switcher gallery: https://www.saasframe.io/patterns/workspace-switcher
- SaaSFrame — Settings page examples: https://www.saasframe.io/blog/saas-settings-page-design-examples
- techinterview.org — Settings page architecture that scales: https://www.techinterview.org/post/3233475401/build-settings-page-architecture-that-scales/?format=md
- Amplitude — Account settings: https://amplitude.com/docs/en/admin/account-management/account-settings
- WorkOS — Multi-tenant B2B orgs: https://workos.com/blog/multi-tenant-b2b-apps-workos-organizations
- Clerk — Organization switcher: https://clerk.com/components/organization-switcher
- Palo Alto Networks — Switch workspaces: https://docs.paloaltonetworks.com/content/techdocs/en_US/next-gen-trust-security/next-gen-trust-security/about-vaas/c-about-workspaces/t-switch-workspace.html
- Oracle Alta — Browser back button pattern: https://www.oracle.com/webfolder/ux/middleware/alta/patterns/BrowserBackButton.html
- Center Centre (Spool) — Are there users who always search?: https://articles.centercentre.com/?p=15
- Krug — Don't Make Me Think, Revisited (O'Reilly): https://oreilly.com/library/view/dont-make-me/9780133597271
- Trunk test summary: https://concepts.dsebastien.net/concept/trunk-test/
- Framer — Cursor trajectory: https://www.framer.com/blog/cursor-trajectory/
- Rippling — useSafeArea: https://www.rippling.com/blog/no-more-menu-rage-smooth-navigation-with-usesafearea

Gaps / not verified: Material 3 site (m3.material.io) is JS-rendered and could not be fetched; M3 guidance taken from Android developer docs + MDC-Android docs. Refactoring UI's nav tips (medium.com) returned 403 — not cited. Krug quotes taken from secondary summaries.
