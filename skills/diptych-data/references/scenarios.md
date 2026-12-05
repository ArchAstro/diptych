# Data Display, Tables, Filters & Dashboards — Worked Scenarios (14)

Each scenario includes the problem, exact Don't vs Do patterns, 3 proven idioms with trade-offs, underlying principles, primary sources, and the live React/CSS demo path.

## Invoice table anatomy: alignment, density, sticky regions (`data-table-anatomy`)
**Platform:** desktop | **Principles:** `recognition-over-recall`, `gestalt-similarity`, `consistency-standards`, `flexibility-efficiency`, `visibility-of-system-status` | **Live demo:** `site/src/demos/data/data-table-anatomy.tsx`

**Problem:** A Stripe-style invoices table has 200 rows and 8 columns. How do you lay it out so people can find a customer and compare amounts at a glance?

### ✕ Don't — ID-first, centered, unstable table
Columns: Invoice ID (in_1Nf83k...), Created, Customer, Amount, Status, Due, Currency, Owner. Every cell is center-aligned; amounts mix decimals ("$1,200.5", "$98", "$12,330.00") in a proportional font; zebra stripes plus heavy 2px borders; header scrolls away after row 12 and Customer scrolls off-screen when the user scrolls right. All 8 headers show grey sort arrows at full contrast, so you can't tell which is active.
- ✕ First column is a machine ID, so users can't scan for the customer they want (NN/g: first column should be a readable record name).
- ✕ Centered, ragged numbers break column scanning; magnitude comparison needs right-aligned tabular figures with consistent decimals.
- ✕ Losing the header and the name column on scroll forces users to remember what each column means (recall over recognition).
- ✕ Sort arrows on every column hide the actual sort state.

### ✓ Do — Name-first, aligned, sticky, density-aware
Columns: Customer (left, bold, frozen with a subtle shadow on horizontal scroll), Amount (right-aligned, tabular-nums, always 2 decimals, currency in header "Amount (USD)"), Status (pill), Created (left), Due, Owner avatar, row ⋯ menu last. Header is sticky; only Created shows a ↓ icon (others show ↕ on hover); clicking Amount sorts descending-to-ascending and moves the icon. A density toggle (Compact 32px / Default 40px / Comfortable 48px) sits in the toolbar and persists on reload; a sticky footer shows "Total $482,190.00".
- ✓ Readable record name first plus related columns adjacent supports finding (NN/g four tasks).
- ✓ Right-aligned tabular numbers with fixed decimals let the eye compare magnitudes without reading (P&P, Primer).
- ✓ Sticky header and frozen first column keep labels visible while comparing (NN/g).
- ✓ Single visible sort indicator communicates state clearly (Carbon); persisted density respects power users.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Fixed grid with sticky header + frozen name column** | Default for most business tables with 5–12 columns | Simple, scannable; needs horizontal scroll handling and a shadow cue when frozen. |
| **Configurable grid (density, show/hide/reorder columns, saved per user)** | Power users with different jobs over the same records (ops vs finance) | Highly efficient for experts; must ship a Reset and a non-drag reorder; risk of users hiding critical columns. |
| **Spreadsheet-style grid (Airtable) with inline edit and virtualized rows** | Data entry and bulk editing of thousands of rows | Fastest editing and huge row counts; easy to edit by accident, needs distinct edit mode and undo. |

**Sources:** [NN/g – Data Tables: Four Major User Tasks](https://www.nngroup.com/articles/data-tables/) · [Pencil & Paper – Data Table Design UX Patterns](https://www.pencilandpaper.io/articles/ux-pattern-analysis-enterprise-data-tables) · [IBM Carbon – Data table usage](https://carbondesignsystem.com/components/data-table/usage/) · [GitHub Primer – DataTable](https://primer.style/product/components/data-table/)

---

## The same issue table on a phone (`data-table-mobile`)
**Platform:** mobile-web | **Principles:** `progressive-disclosure`, `cognitive-load`, `gestalt-proximity`, `information-scent` | **Live demo:** `site/src/demos/data/data-table-mobile.tsx`

**Problem:** A 7-column issues table (Title, ID, Status, Priority, Assignee, Updated, Estimate) has to work at 375px. What do you do with the columns?

### ✕ Don't — Desktop table shrunk to fit
The full table is scaled with 9px text so all 7 columns fit; titles wrap to 4 lines each; nothing indicates more content. Row actions (Edit / Assign / Delete) only appear on hover, so on touch they are unreachable.
- ✕ Text below legible size forces pinch-zoom, after which the user loses position.
- ✕ Hover-only actions don't exist on touch screens (Carbon keeps overflow menus visible on touch).
- ✕ Wrapping titles destroy row rhythm; nothing is scannable.

### ✓ Do — Card list with priority fields + horizontal-scroll fallback
Each issue becomes a card: line 1 Title (bold, 2-line clamp), line 2 "ENG-412 · In progress · High" with status and priority icons, right edge Assignee avatar and "2h ago". Tapping a card opens a full-screen detail with a Back button. A segmented control "Cards | Table" switches to a horizontally scrollable table with the Title column frozen and the right edge of the next column cut off to signal scroll.
- ✓ Issues are independent records read one at a time, the case where stacking works (Smashing responsive tables).
- ✓ Consistent attribute positions across cards keep scanning possible (NN/g list entries).
- ✓ When users need to compare, a scroll table with a frozen first column and cut-off cue is 'somewhat acceptable' (NN/g mobile tables).

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Card / stacked reflow** | Rows are independent (issues, orders, contacts) and read one by one | Readable and tappable; page gets much taller and cross-row comparison breaks; must preserve list semantics for screen readers. |
| **Horizontal scroll with frozen first column + sticky header** | Users compare many numeric columns (pricing, metrics) | Keeps the grid; users may miss off-screen columns unless there's a cut-off/arrow cue; scroll region needs tabindex and label. |
| **Priority columns + column picker / row expand** | 2–3 columns cover 80% of the task and the rest are occasional | Compact; hidden columns may hold business-critical data, so verify priorities with users. |

**Sources:** [NN/g – Mobile Tables](https://www.nngroup.com/articles/mobile-tables/) · [Smashing – Accessible Front-End Patterns for Responsive Tables (Part 1)](https://smashingmagazine.com/2022/12/accessible-front-end-patterns-responsive-tables-part1) · [NN/g – List Entries](https://www.nngroup.com/articles/list-entries/) · [Morningstar – Responsive Data Tables](https://designsystem.morningstar.com/legacy/v/2.29.0/ux-patterns/responsive-data-tables.html)

---

## Selecting and acting on many rows (`data-bulk-actions`)
**Platform:** desktop | **Principles:** `visibility-of-system-status`, `flexibility-efficiency`, `minimalist-design`, `progressive-disclosure` | **Live demo:** `site/src/demos/data/data-bulk-actions.tsx`

**Problem:** A support lead needs to reassign 300 of 1,284 open tickets matching a filter. How do selection and bulk actions work?

### ✕ Don't — Always-on disabled buttons, ambiguous select-all
Above the table sit greyed-out buttons Assign, Close, Delete that are always visible. The header checkbox selects the 25 rows on page 1 with no message; the user pages forward and the selection silently resets. Clicking Delete removes rows instantly with no count, no confirmation and no undo.
- ✕ Disabled buttons add noise and don't explain why they're disabled.
- ✕ Users believe 'select all' means all 1,284; acting on 25 (or losing selection on page change) is a silent data error.
- ✕ Destructive bulk action without scope count or undo violates feedback + recovery (NN/g bulk actions).

### ✓ Do — Contextual action bar with explicit scope and undo
Row checkboxes appear on hover and stay visible once any row is selected. Selecting replaces the toolbar with a bar: "3 selected · Assign · Change status · Close · ⋯ · ✕". Header checkbox → "All 25 on this page selected. Select all 1,284 matching 'Status: Open'" link; after clicking, the bar reads "1,284 selected". Assign → picker → toast "1,284 tickets assigned to Dana · Undo"; a progress line shows "Updating 400 of 1,284" and a final "1,281 updated, 3 failed · View failures".
- ✓ Actions appear only when meaningful and in context of the selection (NN/g, Carbon batch bar).
- ✓ Two-step select-all makes scope explicit (page vs all matching) (PatternFly, Shopify).
- ✓ Undo and partial-failure reporting give feedback and recovery without a blocking confirm.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Contextual batch bar replacing the toolbar (Carbon/Gmail)** | Tables where bulk actions are frequent | Clear mode switch; row-level actions should be disabled while it is active. |
| **Floating bottom action bar (Linear/Notion)** | Long scrolling lists and keyboard-driven selection (x, Shift+click) | Always reachable while scrolling; can cover the last rows, needs bottom padding. |
| **Select-then-edit sheet (bulk edit form)** | Changing several fields at once across many records | Powerful; heavier; must preview how many records change and offer undo or a summary. |

**Sources:** [NN/g – Bulk Actions: 3 Design Guidelines](https://www.nngroup.com/videos/bulk-actions-design-guidelines/) · [PatternFly – Bulk selection](https://www.patternfly.org/patterns/bulk-selection/) · [Shopify – Select all actions](https://shopify.dev/docs/apps/build/app-home/migrate-from-polaris-react/select-all-actions) · [IBM Carbon – Data table usage](https://carbondesignsystem.com/components/data-table/usage/)

---

## Showing which filters are applied (`data-filter-chips`)
**Platform:** desktop | **Principles:** `visibility-of-system-status`, `recognition-over-recall`, `information-scent`, `flexibility-efficiency` | **Live demo:** `site/src/demos/data/data-filter-chips.tsx`

**Problem:** An issue list has filters for Status, Assignee, Priority, Label and Updated. Users keep forgetting what's applied and think data is missing. How do you show filter state?

### ✕ Don't — Hidden filters behind a count badge
A single "Filters (3)" button opens a popover with all 5 categories in one dropdown. Closed, the list just shows 14 issues with no hint which 3 filters are active. To remove one, the user reopens the popover and hunts for the checked box. Values show no counts, so picking "Label: infra" + "Priority: Urgent" yields 0 results.
- ✕ A count alone 'performed poorly in testing' (Baymard); users forget filters and assume data doesn't exist.
- ✕ Carbon: multiple filter categories should never be packed into one menu.
- ✕ No per-value counts lets users walk into zero-result dead ends.

### ✓ Do — Filter bar + removable chips + counts + save view
Under the view header a row of chips reads "Status is In progress, In review ✕" "Assignee is Ana ✕" "Priority is High ✕" then "+ Filter" and "Clear all". "+ Filter" (or key F) opens a type-to-search menu; each value shows a count ("Urgent 3", "High 11") and zero-count values are dimmed. Results header says "14 of 212 issues". Once filters differ from the saved view, a "Save view" / "Reset" pair appears; the URL updates with ?status=… so the link is shareable.
- ✓ Applied filters visible near results with per-chip removal and Clear all (Baymard, P&P).
- ✓ Type + value chips ('Status is …') match spec-heavy enterprise data (Baymard).
- ✓ Per-value counts prevent zero results; total counter communicates effect (Cloudscape).
- ✓ URL state + saved views make filters reusable and shareable (Linear).

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Horizontal filter bar with chips (Linear, GitHub)** | Lists/tables with 3–10 filterable properties | Clear scope, compact; chips wrap beyond 2 rows, so truncate with 'show more'. |
| **Left facet sidebar with counts (Jira, Salesforce list views)** | Many facets explored iteratively | Highly scalable and shows structure; eats horizontal space for wide tables; needs a summary of applied values. |
| **Query builder with AND/OR groups (Notion advanced, Airtable)** | Technical users needing nested logic | Maximum power; high interaction cost; show a plain-language summary of the query. |

**Sources:** [Baymard – How to design applied filters](https://baymard.com/blog/how-to-design-applied-filters) · [Pencil & Paper – Filter UX patterns](https://www.pencilandpaper.io/articles/ux-pattern-analysis-enterprise-filtering) · [IBM Carbon – Filtering](https://carbondesignsystem.com/patterns/filtering/) · [Linear Docs – Filters](https://linear.app/docs/filters) · [Linear Docs – Custom views](https://linear.app/docs/custom-views)

---

## Filtering a deal list on a phone (`data-filter-mobile`)
**Platform:** mobile-web | **Principles:** `visibility-of-system-status`, `cognitive-load`, `doherty-threshold`, `progressive-disclosure` | **Live demo:** `site/src/demos/data/data-filter-mobile.tsx`

**Problem:** A CRM deal list (Name, Stage, Owner, Amount, Close date) needs filtering on a 375px screen over a slow connection.

### ✕ Don't — Live-refetch filter drawer
A side drawer covers 80% of the screen; each checkbox tap triggers a full refetch, the list behind flashes a spinner and the drawer scroll jumps to the top. After closing, nothing above the list shows what's filtered; the filter icon has a tiny dot.
- ✕ Live updates on slow data cause disruptive refreshes on mobile; batch apply is recommended (Baymard, Carbon).
- ✕ Scroll reset forces re-finding position (recall).
- ✕ No applied-filter summary once the drawer closes; a dot is easily missed.

### ✓ Do — Full-screen sheet with 'Show 23 deals' + chip strip
A sticky "Filter · 2" button above the list opens a full-screen sheet with collapsible sections (Stage, Owner with a search field, Amount range with min/max inputs, Close date presets: This month / Next 30 days / Custom). Selections update a live count on the sticky bottom button "Show 23 deals" without refetching the list; "Reset" top-right. After applying, a horizontally scrolling chip strip (last chip half cut off) shows "Stage: Proposal ✕" "Owner: Me ✕".
- ✓ Explicit 'Show N results' batches the fetch and previews outcome (Baymard).
- ✓ 44pt targets and in-list search for long owner lists (Baymard).
- ✓ Cut-off last chip signals more filters on a horizontal strip (Baymard applied filters).

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Full-screen filter sheet with batch apply** | Several categories or slow data | Focused and fast; hides results while filtering, so the count preview is essential. |
| **Horizontal quick-filter chips (toggle presets)** | 2–4 high-frequency filters (Mine, Open, This week) | One tap, instant; doesn't scale to many values. |
| **Bottom sheet per single filter** | One category at a time, fast backend | Keeps list context; many round trips for multi-category filtering. |

**Sources:** [Baymard – Ecommerce Filter UI](https://baymard.com/blog/ecommerce-filter-ui) · [Baymard – Applied filters (mobile)](https://baymard.com/blog/how-to-design-applied-filters) · [IBM Carbon – Filtering (batch vs instant)](https://carbondesignsystem.com/patterns/filtering/)

---

## Searching inside a workspace (`data-search-scoped`)
**Platform:** desktop | **Principles:** `visibility-of-system-status`, `information-scent`, `recognition-over-recall`, `flexibility-efficiency` | **Live demo:** `site/src/demos/data/data-search-scoped.tsx`

**Problem:** In a Notion/Linear-style workspace, a user types 'billing migration' while looking at the Design team's issue list. What does search do and what if nothing matches?

### ✕ Don't — Silent narrow scope and a dead-end
The search box silently searches only the current view (Design team, Status: Open). It returns "No results" in small grey text with an empty white panel. The doc 'Billing migration plan' in another team exists but is never mentioned; there's no way to widen scope or see that two filters were applied.
- ✕ Hidden default scopes are 'the worst offenders' (NN/g scoped search); users conclude the item doesn't exist.
- ✕ No-results must clearly say so and offer a path forward (NN/g no results).
- ✕ Users change scope only in retrospect, so the widen option must be on the results.

### ✓ Do — Visible scope, grouped typeahead, recoverable no-results
The field shows a scope token "In: Design · Open ✕". As the user types, a dropdown lists matches grouped by type (Issues 2 / Docs 1 / Projects 0) with typed text highlighted and ↑↓/Enter/Esc support; the first row is "Search all of Acme for 'billing migration'". If the current scope has 0 results, the panel says "No issues in Design · Open match 'billing migration'" with buttons "Search all teams (3 results)" and "Clear filters", plus the editable query.
- ✓ Scope is visible and removable with one click; unscoped option is always available (NN/g).
- ✓ Grouped suggestions with highlighted terms aid recognition (NN/g search suggestions).
- ✓ Counts per scope and an alternative query avoid a dead end (Carbon search).

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **In-view instant filter-search** | Narrowing the current list by title/property | Fast and local; must show as a chip/filter and offer 'search everywhere'. |
| **Global command palette (⌘K)** | Jumping to any object or action across the workspace | Great for experts; low discoverability for novices; needs good ranking and recents. |
| **Dedicated results page with facets** | Expensive or exploratory search across many object types | Room for filters and previews; slower, leaves context. |

**Sources:** [NN/g – Scoped Search](https://www.nngroup.com/articles/scoped-search/) · [NN/g – Site Search Suggestions](https://www.nngroup.com/articles/site-search-suggestions/) · [NN/g – No Results SERP](https://www.nngroup.com/articles/search-no-results-serp/) · [IBM Carbon – Search pattern](https://carbondesignsystem.com/patterns/search-pattern/)

---

## Long result sets: pages, load more or infinite scroll (`data-pagination`)
**Platform:** desktop | **Principles:** `visibility-of-system-status`, `recognition-over-recall`, `consistency-standards`, `cognitive-load` | **Live demo:** `site/src/demos/data/data-pagination.tsx`

**Problem:** An audit log has 18,400 events. Admins look for specific events and compare entries. How do they move through it?

### ✕ Don't — Infinite scroll with no landmarks
Events load in batches of 50 as the user scrolls; there's no total count and no position indicator. Opening an event navigates away; pressing Back returns to the top of the list. The footer with "Export CSV" is unreachable because content keeps loading.
- ✕ Infinite scroll suits aimless browsing, not finding specific items or comparing distant ones (NN/g).
- ✕ Back resetting position destroys refinding.
- ✕ No total creates an illusion of completeness; footer actions become unreachable.

### ✓ Do — Filter-first, paginated with counts and remembered page size
Toolbar: date range + Actor + Event type filters. Below the table: "1–50 of 18,400" · Rows per page [50 ▾] (25/50/100, remembered) · ‹ 1 2 3 … 368 › · "Go to page [ ]". Page number and filters live in the URL (?page=3&actor=ana), so opening an event in a side panel and closing it keeps the exact position; Back returns to page 3.
- ✓ Pagination gives landmarks for refinding and comparison (NN/g).
- ✓ Visible total and range communicate system status.
- ✓ URL-addressable state makes Back and sharing predictable; persisted page size respects user preference (NN/g view all).

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Numbered pagination with total + page size** | Admin/audit tables, search results, anything users refind | Predictable, linkable; extra clicks; selection across pages must be explicit. |
| **Load more button with 'Showing 50 of 1,284'** | Mobile lists and activity feeds where users usually stop early | Keeps footer reachable and progress visible; each batch costs a tap. |
| **Virtualized continuous list (Linear, Airtable)** | Locally synced data users scan and triage quickly | Feels instant; requires strong search/filter + URL-addressable items to compensate for missing landmarks. |

**Sources:** [NN/g – Infinite Scrolling Tips](https://www.nngroup.com/articles/infinite-scrolling-tips/) · [NN/g – Item List View All](https://www.nngroup.com/articles/item-list-view-all/) · [IBM Carbon – Pagination](https://carbondesignsystem.com/components/pagination/usage) · [Elastic EUI – Table pagination](https://eui.elastic.co/docs/patterns/tables/table-pagination/)

---

## Three kinds of empty: first use, no matches, all done (`data-empty-states`)
**Platform:** all | **Principles:** `visibility-of-system-status`, `information-scent`, `minimalist-design`, `progressive-disclosure` | **Live demo:** `site/src/demos/data/data-empty-states.tsx`

**Problem:** A Projects table can be empty because the workspace is new, because filters exclude everything, or because the user archived everything. What should each look like?

### ✕ Don't — One generic 'No data' for everything
In all three cases the table body shows a grey sad-face illustration and "No data found". It even flashes for 600ms while the first fetch is in flight. A filtered-to-zero view shows the same message with no hint that 3 filters are active, and a viewer without create permission sees nothing actionable.
- ✕ 'No records' during loading makes users think nothing exists (NN/g empty states).
- ✕ Zero-results and first-use need different CTAs: Clear filter vs Create (Cloudscape).
- ✕ A dead end with no next step leaves users stuck (P&P, Carbon).

### ✓ Do — Context-specific empty states
First use: "Start by creating a project" + one sentence on what projects hold + primary "New project" (label matches the toolbar button) + secondary "Import from CSV" / "Try sample data"; viewers see "No projects shared with you yet · Ask an admin". Zero results: "No projects match 3 filters" + "Clear filters" button with chips still visible above. All archived: "All caught up" with a light check icon and "View archived (12)". During load the skeleton rows show instead.
- ✓ Each state communicates why it's empty and the single most useful next step (Carbon, Primer).
- ✓ Starter content / sample data beats anxious white space (P&P empty states).
- ✓ Role-aware copy avoids offering actions users can't take.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Action-focused first-use (Create + Import)** | New workspace or new feature | Drives activation; must respect permissions. |
| **Zero-results with 'Clear filters' and widen-scope** | Filters or search exclude everything | Fast recovery; must keep applied chips visible so users understand why. |
| **Starter content / sample data or celebration state** | Complex objects that are hard to picture (dashboards) or inbox-zero queues | Teaches by example; sample data must be clearly labeled and easy to delete. |

**Sources:** [NN/g – Designing Empty States in Complex Applications](https://www.nngroup.com/articles/empty-state-interface-design/) · [AWS Cloudscape – Empty states](https://cloudscape.design/patterns/general/empty-states/) · [IBM Carbon – Empty states](https://carbondesignsystem.com/patterns/empty-states-pattern/) · [Pencil & Paper – Empty states](https://www.pencilandpaper.io/articles/empty-states) · [GitHub Primer – Empty states](https://primer.style/product/ui-patterns/empty-states/)

---

## Loading a list, re-sorting it, and toggling a field (`data-loading-states`)
**Platform:** all | **Principles:** `visibility-of-system-status`, `doherty-threshold`, `cognitive-load`, `consistency-standards` | **Live demo:** `site/src/demos/data/data-loading-states.tsx`

**Problem:** A task list first loads in ~1.5s, re-sorts in ~300ms, and marking a task done takes ~400ms server round-trip. What feedback fits each?

### ✕ Don't — Full-page spinner for everything
On first load a centered spinner on a blank page. Clicking a column header blanks the table and shows the same spinner for 300ms. Clicking a task's checkbox disables it and shows a small spinner until the server responds; if the request fails, nothing happens.
- ✕ Full-page spinners give no sense of structure or progress (P&P, NN/g).
- ✕ Indicators under ~1s are distracting flashes (NN/g, Primer).
- ✕ Waiting on the server for a 97%+ success action wastes time; silent failure breaks trust.

### ✓ Do — Skeleton → stale-while-refresh → optimistic
First load: 8 skeleton rows matching final column widths (static or subtle pulse), header and toolbar real. Re-sort: rows stay visible, a 2px progress bar runs along the table top only if >1s, then rows swap without layout shift. Checkbox: ticks instantly with strike-through; on failure (rare) it reverts within 2s and a toast says "Couldn't mark 'Ship v2' done · Retry". Screen readers hear one "Loading tasks" and then "42 tasks".
- ✓ Skeletons for full-region first loads preview layout (NN/g skeletons, Carbon).
- ✓ Keeping content during refetch avoids blanking and layout shift (Primer loading).
- ✓ Optimistic update fits high-success binary actions if failure surfaces within ~2s (Smashing), within the 0.1s instant threshold (NN/g).

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Skeleton screen** | Initial load of a page/region, 1–10s | Feels faster, previews layout; must match final layout or causes shift; not for actions or modals. |
| **Inline spinner / top progress bar** | Single module or refetch of existing data, 2–10s | Lightweight; never full-page; add text if >2s. |
| **Optimistic update (Linear-style local-first)** | Binary, reversible, ≥97% success actions | Zero perceived latency; needs reconciliation and clear rollback messaging; avoid for payments/permissions. |

**Sources:** [NN/g – Skeleton Screens 101](https://www.nngroup.com/articles/skeleton-screens/) · [NN/g – Response Times: 3 Important Limits](https://www.nngroup.com/articles/response-times-3-important-limits/) · [GitHub Primer – Loading](https://primer.style/product/ui-patterns/loading/) · [Smashing – True Lies of Optimistic User Interfaces](https://www.smashingmagazine.com/2016/11/true-lies-of-optimistic-user-interfaces/) · [Linear – Scaling the Linear Sync Engine](https://linear.app/blog/scaling-the-linear-sync-engine)

---

## One widget fails on a dashboard (`data-error-partial`)
**Platform:** desktop | **Principles:** `visibility-of-system-status`, `minimalist-design`, `consistency-standards` | **Live demo:** `site/src/demos/data/data-error-partial.tsx`

**Problem:** A revenue dashboard has 4 KPI cards and 3 charts from different services. The 'Churn by plan' service times out. What does the user see?

### ✕ Don't — Whole page error or silent garbage
Variant A: the entire dashboard is replaced with "Something went wrong. Error 504". Variant B: the Churn card shows "NaN%" and the chart renders empty axes labeled "undefined", which reads as zero churn.
- ✕ A secondary failure shouldn't take down primary content (Primer degraded experiences).
- ✕ Rendering incomplete data ('undefined', 'NaN') or an empty chart implies a false value.
- ✕ Generic error copy doesn't say what failed or what to do (P&P error feedback).

### ✓ Do — Contained, explained, retryable
The 3 healthy KPI cards and 2 charts render normally. The Churn card is replaced by a muted alert icon, "Couldn't load churn data", "The billing service didn't respond. Other metrics are up to date." and a "Retry" button; last successful value shown faded as "Last known 2.1% · 9:42 AM". Header shows "Updated 9:44 AM · 1 widget unavailable".
- ✓ Only the failed region is replaced; page stays useful (Primer).
- ✓ Message ties to the data and gives a way forward (P&P, Primer lifecycle).
- ✓ Last-known value with timestamp keeps context without pretending it's current.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Inline module error with retry** | Independent widgets/sections fail | Keeps the page useful; cap at ~5 outage messages per page or it looks broken. |
| **Global banner + per-module markers** | A shared dependency is degraded (status-page incident) | Explains root cause once; banner fatigue if left up too long. |
| **Stale-with-warning (keep last good data)** | Monitoring data where a recent snapshot is still useful | Avoids blank screens; must clearly mark staleness to avoid wrong decisions. |

**Sources:** [GitHub Primer – Degraded experiences](https://primer.style/product/ui-patterns/degraded-experiences/) · [GitHub Primer – Notification messaging](https://primer.style/product/ui-patterns/notification-messaging/) · [Pencil & Paper – Error feedback](https://www.pencilandpaper.io/articles/ux-pattern-analysis-error-feedback)

---

## KPI cards and chart choice on an overview dashboard (`data-dashboard-kpi`)
**Platform:** desktop | **Principles:** `cognitive-load`, `minimalist-design`, `gestalt-proximity`, `gestalt-similarity`, `visibility-of-system-status` | **Live demo:** `site/src/demos/data/data-dashboard-kpi.tsx`

**Problem:** A SaaS overview must show MRR, Active customers, Churn and Net new MRR by plan (Starter, Team, Business, Enterprise) for the last 12 months.

### ✕ Don't — Gauges, pies and naked numbers
Four chrome 3D speedometer gauges show MRR $736,502.18, customers 4,812, churn 2.13847%. No comparison or period. Net new MRR by plan is a 3D pie with 4 rainbow slices and a legend; trend is a separate stacked area chart. Up/down deltas are red/green text only.
- ✕ Numbers without context answer nothing: 'Compared to what? Is this good or bad?' (Few pitfall #2).
- ✕ Excess precision slows reading (Few pitfall #3).
- ✕ Angles/area are read poorly; gauges and pies waste space; 3D distorts (NN/g dashboards).
- ✕ Red/green-only deltas fail colour-blind users (Few rule #8).

### ✓ Do — Contextual KPI tiles + bars and lines
Top-left row of 4 tiles: label, big number "$736.5K", delta "▲ 4.2% vs last month" (arrow + sign, colour respects polarity: churn ▲ is red), and a 12-month sparkline with a dashed target line. Below: a sorted horizontal bar chart of Net new MRR by plan with values at bar ends, and a line chart of MRR over 12 months with a target reference line. A period picker "Last 12 months ▾ · compare to: previous period" sits top-right; clicking a tile opens the underlying table.
- ✓ Comparison, target and trend give the number meaning (Few, P&P dashboards).
- ✓ Length and position are read accurately: bars for comparison, lines for time (NN/g).
- ✓ Sparklines are 'data-intense, design-simple, word-sized graphics' (Tufte).
- ✓ Most important metrics top-left with drill-down to detail (P&P).

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **KPI tiles with delta + sparkline** | Operational at-a-glance monitoring | Fast to read; can oversimplify; pick the comparison period deliberately. |
| **Bullet charts vs target** | Performance against goals/quotas | Compact and precise; less familiar to casual users, add a legend once. |
| **Small multiples of line charts** | Comparing the same trend across segments (plans, regions) | Avoids spaghetti lines; needs shared axes and enough width. |

**Sources:** [Stephen Few – Common Pitfalls in Dashboard Design](https://www.perceptualedge.com/articles/Whitepapers/Common_Pitfalls.pdf) · [NN/g – Dashboards: preattentive attributes](https://www.nngroup.com/articles/dashboards-preattentive/) · [NN/g – Choosing Chart Types](https://www.nngroup.com/articles/choosing-chart-types/) · [Pencil & Paper – Data Dashboards](https://www.pencilandpaper.io/articles/ux-pattern-analysis-data-dashboards) · [Tufte – Sparkline theory and practice](https://www.edwardtufte.com/notebook/sparkline-theory-and-practice-edward-tufte/)

---

## Opening a record from a list (`data-detail-view`)
**Platform:** desktop | **Principles:** `flexibility-efficiency`, `recognition-over-recall`, `consistency-standards`, `progressive-disclosure` | **Live demo:** `site/src/demos/data/data-detail-view.tsx`

**Problem:** A triager works through 40 bug reports, reading each and setting priority + assignee. How should a row open?

### ✕ Don't — Centered modal with no navigation
Clicking a row opens a large centered modal over a dark scrim containing the bug's fields. To view the next bug the user must close the modal and click the next row; the URL doesn't change, so the bug can't be linked, and Back leaves the app.
- ✕ Modals hide neighbouring rows users want to reference (NN/g data tables).
- ✕ No prev/next makes triage 2–3 clicks per item; 'a mouse-only master-detail is slow by design' (saasui).
- ✕ No URL breaks sharing and Back expectations.

### ✓ Do — Side peek with keyboard and URL
Clicking a row (or Enter) opens a 480px right panel; the list stays visible and interactive with the current row highlighted. Panel header: "BUG-318 ↑ ↓ ⤢ ✕" — ↑/↓ (or j/k) move to the previous/next row, ⤢ opens the full page. Priority and Assignee are editable dropdowns at the top; changes save instantly. The URL becomes /bugs?peek=BUG-318; Esc closes and focus returns to the row.
- ✓ Non-modal side panel keeps list context for comparison (NN/g).
- ✓ Keyboard prev/next supports high-volume triage (flexibility & efficiency).
- ✓ URL per selection makes records linkable and Back predictable (saasui).

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Side peek / split view (Notion side peek, Linear)** | Triage and quick edits across many records | Keeps context; cramped for deep records; hidden on small screens. |
| **Center peek / modal (Notion center peek)** | Focused review of a single item that doesn't need list reference (calendar/gallery) | Full attention; blocks the list. |
| **Full page with own URL and sub-tabs** | Deep records (account with tabs, settings, history) | All the space; loses list context, must preserve list position on Back. |

**Sources:** [NN/g – Data Tables: Four Major User Tasks](https://www.nngroup.com/articles/data-tables/) · [Notion Help – Views, filters, sorts & groups (Open pages in)](https://www.notion.com/help/views-filters-and-sorts) · [saasui – List-detail / master-detail UX patterns](https://www.saasui.design/blog/saas-list-detail-master-detail-ux-patterns) · [Airtable – Record detail layout](https://support.airtable.com/articles/5805061650-airtable-interface-layout-record-detail)

---

## List, board and calendar views of the same tasks (`data-view-switch`)
**Platform:** desktop | **Principles:** `consistency-standards`, `visibility-of-system-status`, `flexibility-efficiency`, `recognition-over-recall` | **Live demo:** `site/src/demos/data/data-view-switch.tsx`

**Problem:** A team's 60 tasks (Title, Status, Assignee, Due date, Priority) can be viewed as list, board or calendar. How do views relate, and what happens to data that doesn't fit a view?

### ✕ Don't — Views that silently drop data and diverge
Tabs List | Board | Calendar. Calendar shows only 41 tasks — the 19 without a due date simply vanish with no mention. The Board view has a different hidden filter (Assignee = me) set by a teammate, but its tab looks identical, so counts disagree between views with no explanation.
- ✕ Silently omitting records misleads users about workload (no visibility of status).
- ✕ Hidden per-view filters break consistency; users can't explain the mismatch.
- ✕ Multi-user: one person's view change silently alters what everyone sees.

### ✓ Do — Projections with visible differences
View tabs show counts: "List 60 · Board 60 · Calendar 41". Calendar has a right tray "19 without due date" whose items can be dragged onto a day to set Due date. Board columns = Status; dragging a card to "In review" updates Status with a toast + Undo. Each view shows its own filter chips; editing a shared view shows "Changes only visible to you · Save for everyone".
- ✓ Per-view counts and an 'undated' tray make omissions visible.
- ✓ Drag writes back to the underlying field (Asana) with undo.
- ✓ Explicit 'save for everyone' separation (Notion) protects teammates' views.

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **List/table view** | Prioritizing, sorting, bulk editing; most info per screen | Dense and efficient; poor at showing workflow flow or dates. |
| **Board (kanban) grouped by a field** | Workflow stages, WIP visibility, drag to change status | Great overview of state; shows few fields per card; weak for dependencies and many items. |
| **Calendar / timeline** | Deadlines, scheduling, durations and dependencies | Makes time visible; items lacking dates disappear unless surfaced. |

**Sources:** [Notion Help – Views, filters, sorts & groups](https://www.notion.com/help/views-filters-and-sorts) · [Asana – Lists, Boards, Calendar and Timeline](https://asana.com/inside-asana/manage-workflow-project-views) · [Pipefy – Views](https://help.pipefy.com/en/articles/3143190) · [Linear Docs – Custom views](https://linear.app/docs/custom-views)

---

## Showing when things happened (and in which timezone) (`data-timestamps`)
**Platform:** all | **Principles:** `consistency-standards`, `recognition-over-recall`, `cognitive-load`, `visibility-of-system-status` | **Live demo:** `site/src/demos/data/data-timestamps.tsx`

**Problem:** A distributed team (Denver, London, Bangalore) uses an activity feed, an audit log and due dates on issues. How should times be shown?

### ✕ Don't — One format everywhere, no timezone
Everything shows "3 hours ago" including the audit log, with no tooltip; the incident timeline shows "10:42" with no date or timezone. A due date stored as midnight UTC shows as "Thu, Mar 5" in London but "Wed, Mar 4" in Denver. "2 minutes ago" never refreshes and is still showing an hour later.
- ✕ Audit/legal/incident data needs absolute time with timezone (GitLab).
- ✕ Relative stamps without absolute access can't be referenced or compared (UX Movement).
- ✕ Due dates are calendar dates and must be the same day in every timezone (GitLab).
- ✕ Stale relative text is simply wrong.

### ✓ Do — Context-appropriate formats with absolute on hover
Activity feed: "3h ago" in a <time datetime="2026-12-05T16:42:00Z"> element; hover shows "December 5, 2026, 9:42 AM MST (UTC−7:00)"; text updates every minute. Audit log column: "2026-12-05 16:42:07 UTC" absolute, sortable. Incident timeline: "9:42 AM MST" with a toggle "Show in: My time / UTC". Due date: "Fri, Dec 11" (date-only, identical for all users), turning red with "Overdue" after the day ends locally.
- ✓ Relative for recency + absolute on hover is the common standard (GitLab, Cloudscape).
- ✓ Always include UTC offset in absolute timestamps (Cloudscape).
- ✓ Absolute for audit/security/incident data; date-only for due dates (GitLab).

### Proven approaches
| Approach | Use when | Trade-offs |
|---|---|---|
| **Relative with absolute tooltip** | Feeds, comments, 'updated' columns, notifications | Easy to read; tooltip isn't discoverable on touch, so make detail views show absolute. |
| **Absolute with timezone / ISO 8601** | Audit logs, billing, incidents, legal, anything referenced later | Precise and comparable; heavier to read; requires a TZ policy (viewer local vs UTC). |
| **Hybrid ladder (just now → 3h ago → Yesterday 4:10 PM → Dec 5)** | Mixed recent + archival lists like inboxes | Natural reading; mixed formats in one column can complicate scanning and sorting. |

**Sources:** [GitLab Pajamas – Date and time](https://design.gitlab.com/content/date-and-time) · [AWS Cloudscape – Timestamps](https://cloudscape.design/patterns/general/timestamps/) · [UX Movement – Absolute vs relative timestamps](https://uxmovement.com/content/absolute-vs-relative-timestamps-when-to-use-which/) · [Close – Ultimate guide to timestamps](https://making.close.com/posts/ultimate-guide-to-timestamps/)

---
