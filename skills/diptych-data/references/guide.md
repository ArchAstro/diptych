# 04 — Data-dense app UI: tables, lists, search, filtering, dashboards, states

Scope: complex multi-user web apps (Linear, Notion, Figma, Airtable, GitHub, Stripe Dashboard, Salesforce) on desktop + mobile browsers. Research compiled 2026-12-05. Every claim has an inline source; full list at the end. Where a source was silent or contradictory it is flagged **[gap]** / **[conflict]**.

---

## 0. TL;DR rules (the 25 to remember)

1. Users do 4 things with tables: **find**, **compare**, **view/edit one row**, **act on rows** ([NN/g data tables](https://www.nngroup.com/articles/data-tables/)). Design every table feature against one of them.
2. First column = human-readable record name, not an auto ID ([NN/g](https://www.nngroup.com/articles/data-tables/)).
3. Text left, quantitative numbers right, tabular figures, consistent decimals; **never center** ([Pencil & Paper tables](https://www.pencilandpaper.io/articles/ux-pattern-analysis-enterprise-data-tables), [Primer DataTable](https://primer.style/product/components/data-table/)).
4. Headers align with their column's content ([P&P](https://www.pencilandpaper.io/articles/ux-pattern-analysis-enterprise-data-tables)).
5. Sticky header + frozen first column once the table exceeds the viewport ([NN/g](https://www.nngroup.com/articles/data-tables/)).
6. Offer density (compact/regular/relaxed ≈ 40/48/56px; Carbon 24–64px) and persist the choice ([P&P](https://www.pencilandpaper.io/articles/ux-pattern-analysis-enterprise-data-tables), [Carbon](https://carbondesignsystem.com/components/data-table/usage/)).
7. Show the sort icon only on the sorted column (others on hover); one column sorted by default ([Carbon](https://carbondesignsystem.com/components/data-table/usage/), [Primer](https://primer.style/product/components/data-table/)).
8. Bulk actions appear **only after selection**, in a contextual bar; offer Select all; give feedback + undo ([NN/g video](https://www.nngroup.com/videos/bulk-actions-design-guidelines/), [Carbon](https://carbondesignsystem.com/components/data-table/usage/)).
9. "Select all" scope must be explicit: page vs all matching N ([saasui](https://www.saasui.design/blog/saas-bulk-actions-ux-patterns), [Shopify](https://shopify.dev/docs/apps/build/app-home/migrate-from-polaris-react/select-all-actions)).
10. Always show applied filters (chips) near results with per-chip × and Clear all; never only "Filters (3)" ([Baymard](https://baymard.com/blog/how-to-design-applied-filters)).
11. Show result counts per facet value to prevent zero-result dead ends ([Baymard](https://baymard.com/blog/ecommerce-filter-ui), [P&P filtering](https://www.pencilandpaper.io/articles/ux-pattern-analysis-enterprise-filtering)).
12. Instant filters for single, fast choices; batch "Apply" for multi-category or slow data; mobile = "Show N results" button ([Carbon filtering](https://carbondesignsystem.com/patterns/filtering/), [Baymard](https://baymard.com/blog/ecommerce-filter-ui)).
13. Filter state lives in the URL; saved views make it reusable/shareable ([Linear filters](https://linear.app/docs/filters), [Linear views](https://linear.app/docs/custom-views)).
14. Search scope must be visible and one-click removable; default scope = all ([NN/g scoped search](https://www.nngroup.com/articles/scoped-search/)).
15. "No results" must say so clearly and offer a way forward (edit query, clear filters, suggestions) ([NN/g](https://www.nngroup.com/articles/search-no-results-serp/)).
16. Pagination for find/compare tasks; infinite scroll only for aimless browsing of homogeneous feeds ([NN/g infinite scroll](https://www.nngroup.com/articles/infinite-scrolling-tips/)).
17. Distinguish empty (first-use) from zero-results (filtered) from cleared (inbox zero) from error; each has a different CTA ([Cloudscape](https://cloudscape.design/patterns/general/empty-states/), [Carbon](https://carbondesignsystem.com/patterns/empty-states-pattern/)).
18. Never show "No records" **while loading** ([NN/g empty states](https://www.nngroup.com/articles/empty-state-interface-design/)).
19. Response thresholds: <0.1s instant; <1s no indicator; 1/2–10s spinner/skeleton; >10s determinate progress + cancel ([NN/g](https://www.nngroup.com/articles/response-times-3-important-limits/), [Primer loading](https://primer.style/product/ui-patterns/loading/)).
20. Skeleton for full-page/region first load; spinner for a single module/button; progress bar for jobs ([NN/g skeletons](https://www.nngroup.com/articles/skeleton-screens/)).
21. Optimistic UI only when success ≈97–99% and failures can be surfaced within ~2s ([Smashing](https://www.smashingmagazine.com/2016/11/true-lies-of-optimistic-user-interfaces/)).
22. Partial failure ≠ page failure: replace only the broken module, say what failed, offer retry; never render "undefined" or a fake empty state ([Primer degraded](https://primer.style/product/ui-patterns/degraded-experiences/)).
23. KPI numbers need context: comparison, target, trend ("Compared to what?") ([Few](https://www.perceptualedge.com/articles/Whitepapers/Common_Pitfalls.pdf)).
24. Bars for comparison, lines for time; avoid pie/gauge/3D on dashboards ([NN/g](https://www.nngroup.com/articles/dashboards-preattentive/)).
25. Relative timestamps for recency + absolute in tooltip/`<time datetime>`; absolute (with TZ) for audit/legal/incident ([GitLab](https://design.gitlab.com/content/date-and-time), [Cloudscape](https://cloudscape.design/patterns/general/timestamps/)).

---

## 1. Table anatomy

### 1.1 Four user tasks drive table design ([NN/g, Data Tables: Four Major User Tasks](https://www.nngroup.com/articles/data-tables/))
1. **Find records** matching criteria → readable first column, sensible column order, capable filters with visible active state.
2. **Compare data** → frozen headers/columns, borders/zebra/hover highlight, hide + reorder columns (with a non-drag alternative; show when columns are hidden), sort, manually hide rows (distinct from filtering). "A subtle drop shadow on frozen headers and columns" helps orientation.
3. **View/edit/add one row** → inline edit only for narrow tables, and make edit mode visually distinct so users don't edit by accident; modals hide neighbouring rows (bad for referencing similar records); **non-modal side panel** lets users edit while still seeing the table; accordion rows get left open and clutter.
4. **Act on records** → inline actions OK for 1–2 actions; beyond that they crowd or hide in hover/"…" menus (discoverability drops). Batch actions = checkbox per row + action bar; add Select All when bulk actions are common.

### 1.2 Alignment & number typography
- Right-align quantitative numbers (amounts, measures, %), use **monospace/tabular figures**, align by decimal with consistent decimal places ([P&P tables](https://www.pencilandpaper.io/articles/ux-pattern-analysis-enterprise-data-tables)).
- Qualitative numbers (dates, ZIP, phone, IDs) may be left-aligned ([P&P](https://www.pencilandpaper.io/articles/ux-pattern-analysis-enterprise-data-tables)).
- Text left. Quote: "Don't (ever) use center alignment." ([P&P](https://www.pencilandpaper.io/articles/ux-pattern-analysis-enterprise-data-tables)); Spectrum: "textual data is always left-aligned within a table. Never use center alignment." ([Spectrum table](https://spectrum.adobe.com/page/table))
- GitHub Primer: columns left-aligned by default; "Right-align columns of numbers so they're easier to scan and compare" (`align: 'end'`) ([Primer DataTable](https://primer.style/product/components/data-table/)).
- Header alignment matches content; sort chevrons must not shift header alignment ([P&P](https://www.pencilandpaper.io/articles/ux-pattern-analysis-enterprise-data-tables)).
- Don't repeat the header noun in every cell (header "Lead", cells "Qualified"/"Nurturing") ([P&P](https://www.pencilandpaper.io/articles/ux-pattern-analysis-enterprise-data-tables)).
- RTL: table mirrors; column alignment inverts ([Spectrum](https://spectrum.adobe.com/page/table)).
- Vertical alignment: centre when cells vary up to ~3 lines; top-align beyond 3–4 lines ([P&P](https://www.pencilandpaper.io/articles/ux-pattern-analysis-enterprise-data-tables)).

### 1.3 Density
| System | Sizes |
|---|---|
| Pencil & Paper | Condensed 40px · Regular 48px · Relaxed 56px |
| IBM Carbon | xs 24 · sm 32 · **md 40 (default)** · lg 48 · xl 64 (two-line rows) |
| Spectrum | compact · regular (default) · spacious |
| Primer | condensed · normal (default) · spacious |
| SAP Fiori | default for most cases; "when possible, offer the option to change density settings" |
Sources: [P&P](https://www.pencilandpaper.io/articles/ux-pattern-analysis-enterprise-data-tables), [Carbon](https://carbondesignsystem.com/components/data-table/usage/), [Spectrum design data](https://opensource.adobe.com/spectrum-design-data/components/table), [Primer](https://primer.style/product/components/data-table/), [SAP](https://www.sap.com/design-system/btp/layouts/layouts-pre-horizon-c1783/table-1/usage).
- Density control as an icon switcher outside the table; persist per session/account; offer reset ([P&P](https://www.pencilandpaper.io/articles/ux-pattern-analysis-enterprise-data-tables)).
- Header row same height as body rows; toolbar height pairs with row size ([Carbon](https://carbondesignsystem.com/components/data-table/usage/)).
- Counter-intuitive P&P point: denser rows on *smaller* screens where comparison needs more rows visible.

### 1.4 Sticky / frozen regions
- Sticky header (include the control/toolbar row in the fixed area); sticky footer for totals or a bottom-fixed selection toolbar; freeze leftmost column on horizontal scroll, optionally the rightmost (totals) ([P&P](https://www.pencilandpaper.io/articles/ux-pattern-analysis-enterprise-data-tables)).
- Notion lets users "Freeze column" from the column menu ([Notion help](https://www.notion.com/help/views-filters-and-sorts)).

### 1.5 Row styling
- Zebra stripes: [A List Apart study (Enders 2008)](https://alistapart.com/article/zebrastripingdoesithelp/) found "no evidence that zebra striping consistently improves the accuracy or speed of tasks"; 46% preferred stripes, 33% no preference. Methodology contested (scanning down a column isn't helped by horizontal stripes). NN/g still lists striping/borders/hover as row-tracking aids ([NN/g](https://www.nngroup.com/articles/data-tables/)).
- Stripes complicate hover/disabled/selected states; light dividers are the safer default ([P&P](https://www.pencilandpaper.io/articles/ux-pattern-analysis-enterprise-data-tables)). Carbon: stripes optional, **row hover always on** ([Carbon](https://carbondesignsystem.com/components/data-table/usage/)).
- Column separators ≤1px light grey, optional ([P&P](https://www.pencilandpaper.io/articles/ux-pattern-analysis-enterprise-data-tables)).

### 1.6 Truncation
- [gap] P&P gives no truncation rule. Carbon: place tables with enough room "to avoid truncation"; avoid tables in small containers or tables-in-tables ([Carbon](https://carbondesignsystem.com/components/data-table/usage/)).
- Practice (synthesis): single-line ellipsis + full value in tooltip/title and in detail view; never truncate the record-name column to <~20 chars; never truncate numbers (truncated numbers lie). Dashboards: decide truncation start vs end in advance ([P&P dashboards](https://www.pencilandpaper.io/articles/ux-pattern-analysis-data-dashboards)).

### 1.7 Sorting
- Carbon: 3 states — unsorted (arrows, **visible on hover only**), ascending, descending; only the sorted column shows an icon ([Carbon](https://carbondesignsystem.com/components/data-table/usage/)).
- Primer: if sortable, **one column must be sorted by default**; clicking a sorted column toggles asc/desc; unsorted columns sort ascending first ([Primer](https://primer.style/product/components/data-table/)).
- Notion: multiple sorts apply in drag order; select options sort by defined option order, not alphabetically ([Notion](https://www.notion.com/help/views-filters-and-sorts)).
- Accessibility: `aria-sort` on the sorted `<th>`; Atlassian: "Don't put links or buttons in table headings" (their DynamicTable uses header as the sort control) ([Atlassian](https://atlassian.design/components/dynamic-table/usage)).

### 1.8 Column configuration
- Show/hide, drag reorder, resize (handle on separator hover), "Columns shown" dropdown, prominent **Reset** ([P&P](https://www.pencilandpaper.io/articles/ux-pattern-analysis-enterprise-data-tables)).
- Provide a non-drag way to reorder; indicate hidden columns ([NN/g](https://www.nngroup.com/articles/data-tables/)).
- "Too many columns can signal an overloaded screen" — revisit needs with power users ([P&P](https://www.pencilandpaper.io/articles/ux-pattern-analysis-enterprise-data-tables)).
- Notion: property visibility is per-view; view settings don't carry across views ([Notion](https://www.notion.com/help/views-filters-and-sorts)).

### 1.9 Row actions & toolbar
- Primer: row actions in last column (header visually hidden but available to screen readers); multiple actions → dropdown; pull out at most **1** frequent action ([Primer](https://primer.style/product/components/data-table/)).
- Carbon: <3 row actions → inline icon buttons, else overflow; overflow persistent by default (hover-only optional, never on touch); toolbar ≤5 global actions ([Carbon](https://carbondesignsystem.com/components/data-table/usage/)).
- Atlassian a11y: unique edit labels per row ("Edit component 3"); after deleting a row move focus to next item; don't rely on row highlight alone for meaning ([Atlassian](https://atlassian.design/components/dynamic-table/usage)).

### 1.10 Inline edit vs expand vs side panel
- Inline edit = least friction, most context; for frequent low-stakes edits. High-stakes → extra step (expand/side panel). Confirm by Enter/click-out/✓; show inline confirmation ([P&P](https://www.pencilandpaper.io/articles/ux-pattern-analysis-enterprise-data-tables)).
- Atlassian prefers modal/dedicated page over inline inputs for complex tables ([Atlassian](https://atlassian.design/components/dynamic-table/usage)) **[conflict]** with NN/g's anti-modal stance; resolution: modal is OK for focused single-record edits that don't need neighbour reference.
- Quick-view sidebar = "most scalable" for lots of detail ([P&P](https://www.pencilandpaper.io/articles/ux-pattern-analysis-enterprise-data-tables)).

---

## 2. Responsive tables on mobile

Three canonical options + caveats:
1. **Horizontal scroll with frozen first column + sticky header.** NN/g: "somewhat acceptable for large tables on mobile screens"; signal overflow with arrows or cut-off elements (dots get overlooked); lock row headers + column headers ([NN/g mobile tables](https://www.nngroup.com/articles/mobile-tables/)). Implementation: `position: sticky; left: 0` on first cells ([Morningstar](https://designsystem.morningstar.com/legacy/v/2.29.0/ux-patterns/responsive-data-tables.html)). Keyboard: scroll wrapper needs `tabindex="0"`, `role="group"` + label; scroll shadows don't work on iOS Safari via `background-attachment` ([Smashing pt1](https://smashingmagazine.com/2022/12/accessible-front-end-patterns-responsive-tables-part1)). Best for: comparison across many columns.
2. **Card reflow / stacking.** Good when rows are independent ("data is not comparable"); cost: much taller page, cross-row comparison breaks ([Smashing](https://smashingmagazine.com/2022/12/accessible-front-end-patterns-responsive-tables-part1)). `display:block` on table elements strips semantics (Safari "dumps table semantics for everything") → re-add ARIA roles or render real list markup ([Smashing](https://smashingmagazine.com/2022/12/accessible-front-end-patterns-responsive-tables-part1)). Best for: triage lists (issues, orders, contacts). Use list-entry hierarchy: most important top-left, consistent attribute position across cards, ≤2–3 callout badge types ([NN/g list entries](https://www.nngroup.com/articles/list-entries/)).
3. **Priority columns / column toggle.** Hide secondary columns at narrow widths, with a column picker or row expand; risk: hidden columns may hold business-critical data — verify ([Ramotion](https://www.ramotion.com/blog/mobile-tables-design/)); NN/g: if users compare, let them choose rows/columns shown ([NN/g](https://www.nngroup.com/articles/mobile-tables/)).
- Landscape rotation = last resort ([NN/g](https://www.nngroup.com/articles/mobile-tables/)).
- Master-detail on phones: stacked drill-down with clear back; never cram two panes ([saasui](https://www.saasui.design/blog/saas-list-detail-master-detail-ux-patterns)). Side panels are not visible on small breakpoints so essential actions can't depend on them ([Microsoft Azure DevOps](https://developer.microsoft.com/en-ca/azure-devops/components/master-detail)).
- Anti-pattern: shrinking a 9-column desktop table to 375px with 9px font and no overflow cue; hover-only row actions on touch.

---

## 3. Row selection & bulk actions

- NN/g 3 guidelines: **Select All option; contextual action bar; clear feedback with undo** ([NN/g video](https://www.nngroup.com/videos/bulk-actions-design-guidelines/)).
- Checkbox appears on row hover to signal selectability; bulk actions (Delete, Export, Duplicate) appear **only after ≥1 selection** ([P&P](https://www.pencilandpaper.io/articles/ux-pattern-analysis-enterprise-data-tables)).
- Carbon batch bar: appears at top of the table on selection, height = row height; row-level icons/overflow **disabled while active**; exit via Cancel or deselect all ([Carbon](https://carbondesignsystem.com/components/data-table/usage/)).
- Header checkbox tri-state (unchecked/indeterminate/checked) ([Carbon](https://carbondesignsystem.com/components/data-table/usage/)).
- PatternFly bulk menu: Select none (disabled if nothing selected) · Select page · Select all (across pages, omit if unsupported) · optional filter presets ("Errors"). Count label across all pages, live-updating. Header checkbox with no toolbar selects current page only ([PatternFly](https://www.patternfly.org/patterns/bulk-selection/)).
- Two-step "select all matching" (Gmail-style): select page → banner "All 50 on this page selected. Select all 1,284 matching" ([saasui](https://www.saasui.design/blog/saas-bulk-actions-ux-patterns)); Shopify: define "all" = loaded page vs all loaded vs all query results; keep IDs across pagination with a global count or clear on page change and label checkbox page-only ([Shopify](https://shopify.dev/docs/apps/build/app-home/migrate-from-polaris-react/select-all-actions)).
- eBay states: "Select all" → "6 selected" → "All 126 items selected" ([eBay Playbook](https://playbook.ebay.com/design-system/patterns/bulk-editing)).
- Destructive bulk: confirm with count + scope ("Delete 1,284 issues?"); on failure keep the selection so users can retry ([Shopify](https://shopify.dev/docs/apps/build/app-home/migrate-from-polaris-react/unstable-bulk-actions)). Prefer undo over confirm for reversible actions (archive, move).
- Long bulk jobs: run in background, show progress ("Updating 3 of 50") ([NN/g progress](https://www.nngroup.com/articles/progress-indicators/)), notify when done ([P&P loading](https://www.pencilandpaper.io/articles/ux-pattern-analysis-loading-feedback)).
- Partial bulk failure: report "47 updated, 3 failed" with list of failures + retry failed; keep failed items selected (synthesis from Shopify + Primer).
- Keyboard power-user (Linear-style): `x` to select, `Shift+click`/`Shift+↓` range, `⌘A`; persistent bottom/top bar with count (synthesis; Linear app behaviour).

---

## 4. Filters, facets, chips, saved views

### 4.1 Definitions
- Filter = "analyze a given set of content to exclude items that don't meet certain criteria"; faceted navigation = multiple filters each describing an aspect; difference "is one of degree". Facets reveal content structure but cost metadata + interaction; confirm users need them ([NN/g filters vs facets](https://www.nngroup.com/articles/filters-vs-facets/)).

### 4.2 Stats (Baymard, ecommerce but transferable)
- Majority of sites "mediocre" to "poor" filtering; 34% poor in filtering benchmark; 2015: only 16% reasonably good ([Baymard filter UI](https://baymard.com/blog/ecommerce-filter-ui), [Smashing 2015](https://www.smashingmagazine.com/2015/04/the-current-state-of-e-commerce-filtering)).
- 14% don't allow multi-select within a filter; 20% fail to keep applied filters visible; 25% desktop / 40% mobile use unclear industry-specific filter labels ([Baymard](https://baymard.com/blog/ecommerce-filter-ui)).
- 38% lack filters for all displayed listing info ([Baymard](https://baymard.com/blog/have-filters-for-list-item-info)) ↔ P&P "Mirror all data points" ([P&P filtering](https://www.pencilandpaper.io/articles/ux-pattern-analysis-enterprise-filtering)).
- 28% show no applied-filters overview; 72% of desktop sites do; 97% keep chosen option in original position ([Baymard applied filters](https://baymard.com/blog/how-to-design-applied-filters)).

### 4.3 Inputs & logic
- Match control to data type: string → searchable multi-select; boolean → toggle/checkbox (not dropdown); date → presets + range; number → range with operator ([P&P](https://www.pencilandpaper.io/articles/ux-pattern-analysis-enterprise-filtering)).
- Search inside long value lists, autofocus ([P&P](https://www.pencilandpaper.io/articles/ux-pattern-analysis-enterprise-filtering)).
- **AND between filter types, OR within a type** ([Baymard](https://baymard.com/blog/ecommerce-filter-ui)). Advanced: user picks all/any/none, nested groups (Notion ≤3 levels; Linear nested AND/OR) ([Notion](https://www.notion.com/help/views-filters-and-sorts), [Linear filters](https://linear.app/docs/filters)).
- Linear operators: is / is not / is either of / includes any/all/none / before/after; `F` opens filter; quick filter by typing a value ("High") ([Linear](https://linear.app/docs/filters)).
- Scale depth to data — no advanced builder for a 10-item list ([P&P](https://www.pencilandpaper.io/articles/ux-pattern-analysis-enterprise-filtering)).

### 4.4 Placement
- Sidebar: highly scalable, low context (everything on page must respond); filter bar above the data: clear scope, medium scale; inline per-module for dashboards ([P&P](https://www.pencilandpaper.io/articles/ux-pattern-analysis-enterprise-filtering)).
- Carbon: multiple categories left vertical or top horizontal; **never put multiple categories inside one menu/dropdown**; when hidden in a drawer, the closed control shows count + clear ([Carbon filtering](https://carbondesignsystem.com/patterns/filtering/)).
- Mobile: full-screen/bottom-sheet drawer from a sticky labelled button; explicit **"Show X results"**; 44×44pt targets; search within long lists ([Baymard](https://baymard.com/blog/ecommerce-filter-ui)).

### 4.5 Apply behaviour
- Live (each change), per-filter (close dropdown/Apply), batch (one Apply) — choose by fetch speed ([P&P](https://www.pencilandpaper.io/articles/ux-pattern-analysis-enterprise-filtering)).
- Carbon: batch for multi-category or slow data; instant for single category/single selection ([Carbon](https://carbondesignsystem.com/patterns/filtering/)).
- Progressive loading when filters change, not full-page blank ([Carbon loading](https://carbondesignsystem.com/patterns/loading-pattern/)). Announce result count to screen readers ("5 items match the filter") via `role="status"` ([Primer loading](https://primer.style/product/ui-patterns/loading/)).

### 4.6 Applied filters overview (chips)
- Show above list/below toolbar; each removable; per-chip × and Clear all; truncate after 1–2 rows with "show more" ([Baymard](https://baymard.com/blog/how-to-design-applied-filters), [P&P](https://www.pencilandpaper.io/articles/ux-pattern-analysis-enterprise-filtering)).
- Spec-heavy data: chip shows type + value ("Status: In review") — consistent across chips ([Baymard](https://baymard.com/blog/how-to-design-applied-filters)). For enterprise apps this is the norm (Linear chips "Assignee is Ana").
- **Anti-pattern:** only a count ("Filter (3)") — "performed poorly in testing" ([Baymard](https://baymard.com/blog/how-to-design-applied-filters)). Forgotten filters make users think data doesn't exist.
- Mobile chips: horizontal scroll with last chip ≥50% visible or faded edge; or 1–2 rows + "See all applied filters" ([Baymard](https://baymard.com/blog/how-to-design-applied-filters)).

### 4.7 Counts & zero results
- Count beside each value ("Blue (34)") = among highest-impact improvements; abbreviate (1K+); disable conflicting values ([Baymard](https://baymard.com/blog/ecommerce-filter-ui), [P&P](https://www.pencilandpaper.io/articles/ux-pattern-analysis-enterprise-filtering)).
- Always show a total resource counter ([Cloudscape](https://cloudscape.design/patterns/general/empty-states/)).

### 4.8 Saved views
- Good default view, then per-user customization; favourite/save filter queries ([P&P](https://www.pencilandpaper.io/articles/ux-pattern-analysis-enterprise-filtering)).
- Linear: save with ⌥V; workspace vs team views; owner; star to sidebar; filters in URL (share link = share filtered view; view options not in URL); subscribe to a view; "Today" filters roll; views keep creator's TZ ([Linear views](https://linear.app/docs/custom-views), [Linear filters](https://linear.app/docs/filters)).
- Notion: per-view layout/filters/sorts/groups/visibility; "Save for everyone" vs only me ([Notion](https://www.notion.com/help/views-filters-and-sorts)).
- Multi-user pitfall: one person editing a shared view's filter silently changes everyone's view → Notion's explicit "Save for everyone" separation; show "unsaved changes · Save / Reset" indicator (synthesis).
- Persist filter state on Back via URL query params ([Baymard](https://baymard.com/blog/ecommerce-filter-ui)).

---

## 5. Search

- Scoped search: default scope **all**; scope visible near box + top of results; one-click remove/expand; "Sites that select a scope by default are the worst offenders"; users change scope "in retrospect" after poor results; two search boxes with different scopes consistently problematic ([NN/g scoped search](https://www.nngroup.com/articles/scoped-search/)).
- Carbon: basic (global → results page; for slow/expensive search), active (instant per keystroke, small data sets/tables), focused (local to current page/folder with option to widen). Empty focus → recent/trending; ↑↓ Enter Esc keyboard; always show count incl. zero and per-scope counts ([Carbon search](https://carbondesignsystem.com/patterns/search-pattern/)).
- Typeahead: every suggestion must return results ("Suggested terms that return zero results … are worse than unhelpful"); highlight the differing characters; scoped suggestions indented in lighter grey; mobile → text-only suggestions; users picked suggestions 23% of the time ([NN/g suggestions](https://www.nngroup.com/articles/site-search-suggestions/)).
- In-table search vs global command palette (⌘K): in-table search filters current view (and should become a chip); ⌘K navigates to any object (synthesis: Linear/GitHub/Notion conventions).
- No results: state it prominently; keep the query in an editable box; suggest spelling fixes/similar queries/broaden scope; don't mock users ([NN/g no results](https://www.nngroup.com/articles/search-no-results-serp/)). "Empty search results should never actually be empty" ([P&P empty](https://www.pencilandpaper.io/articles/empty-states)).
- Search + filters combined: when search yields 0 because of active filters, say "0 results for 'invoice' with 2 filters · Search all issues instead" (synthesis of NN/g scope + Cloudscape clear filter).
- Notion: database search by title + property values once ≥3 pages ([Notion](https://www.notion.com/help/views-filters-and-sorts)).

---

## 6. Pagination vs infinite scroll vs load more

- Infinite scroll: fewer interruptions, mobile-friendly; problems: losing position on Back, unreachable footer, illusion of completeness, a11y (use ARIA `feed`), bandwidth, SEO ([NN/g infinite](https://www.nngroup.com/articles/infinite-scrolling-tips/)).
- Avoid infinite scroll when users seek something specific, compare distant items, or mostly check top results — i.e. most enterprise tables ([NN/g](https://www.nngroup.com/articles/infinite-scrolling-tips/)).
- Load More: fixes footer + completeness; costs a click each ([NN/g](https://www.nngroup.com/articles/infinite-scrolling-tips/)). Show "Showing 50 of 1,284".
- "pagination is usually better than infinite scrolling" for long item sets; View All cap ~100; single default per-page + View All; per-page menus "often overkill"; remember chosen preference ([NN/g view all](https://www.nngroup.com/articles/item-list-view-all/)) **[conflict]** with enterprise systems that ship 10/20/50/100 pickers: Carbon paginates >25 items with items-per-page select ([Carbon pagination](https://carbondesignsystem.com/components/pagination/usage)); Elastic >200 entries → 20/50/100 ([EUI](https://eui.elastic.co/docs/patterns/tables/table-pagination/)); Visa default 10–20 ([Visa](https://design.visa.com/components/pagination/usage/)). Resolution: power-user tables justify a picker; persist it.
- Carbon pagination always at bottom; advanced variant adds items-per-page + jump-to-page ([Carbon table](https://carbondesignsystem.com/components/data-table/usage/)).
- Virtualized long list (Linear, Airtable grid): render only visible rows, keep scroll position, sticky group headers — essentially infinite scroll with local data; refinding solved via search/filters + URL-addressable items (synthesis).
- Pagination + selection: see §3 (page vs all).

---

## 7. Empty states

Taxonomies:
- Carbon: **No data** (first use) · **User action** (no search results, completion) · **Error management** (permissions, system, config) ([Carbon empty](https://carbondesignsystem.com/patterns/empty-states-pattern/)).
- Cloudscape: **Empty** ("No distributions" + "Create distribution", secondary button, label matches table's create button) vs **Zero results** ("No matches" + always "Clear filter"); never use either for errors ([Cloudscape](https://cloudscape.design/patterns/general/empty-states/)).
- P&P: information-focused · action-focused · celebration-focused (inbox zero); user-cleared case → CTA to clear filters; starter content/dummy data beats blank space ([P&P empty](https://www.pencilandpaper.io/articles/empty-states)).
- NN/g: communicate status; learning cues ("Star your favorites to list them here" — Datadog); direct pathways (Create button, demo data — Loggly); **never show "No records" during load** ([NN/g empty](https://www.nngroup.com/articles/empty-state-interface-design/)).
- Primer Blankslate: one primary action; error variant uses alert icon, no playful tone; specific error copy ([Primer empty](https://primer.style/product/ui-patterns/empty-states/)).
- Carbon copy: positive title ("Start by adding data assets" > "You don't have any data assets"); one primary CTA; multiple empty states on one screen → tertiary buttons; no jokes ([Carbon](https://carbondesignsystem.com/patterns/empty-states-pattern/)).
- Multi-user nuance: first-use empty differs by role — admin sees "Create project", viewer sees "No projects shared with you yet · Ask an admin" (synthesis; Primer: don't imply data loss for content user created ([Primer degraded](https://primer.style/product/ui-patterns/degraded-experiences/))).

---

## 8. Loading states

### 8.1 Thresholds
| Source | <0.1s | 0.1–1s | 1–2/3s | 2/3–10s | >10s |
|---|---|---|---|---|---|
| [NN/g limits](https://www.nngroup.com/articles/response-times-3-important-limits/) | "feel … instantaneously" — show result | flow uninterrupted; no special feedback | indicate working | — | % done + time estimate + interrupt |
| [NN/g progress](https://www.nngroup.com/articles/progress-indicators/) | | no indicator (distracting) | indicator for >1s | looped spinner 2–10s | percent-done ≥10s |
| [Primer](https://primer.style/product/ui-patterns/loading/) | | no loading state | indeterminate 1–3s | determinate 3–10s if possible | determinate + background task |
| [Doherty](https://lawsofux.com/doherty-threshold/) | feedback within **400ms** keeps users "addicted" (1982 IBM) |||||
- Progress indicators: Nah 2004 — users with a looping indicator waited on average **3× longer** ([NN/g progress](https://www.nngroup.com/articles/progress-indicators/)). Avoid static "Loading…"; show "Updating address 3 of 50"; don't stall at 99%; offer cancel.

### 8.2 Which indicator
- Skeleton: full-page/region first load only; static or subtle pulse (animated can distract/a11y issues); frame-only skeleton (header/footer only) bad — looks broken ([NN/g skeletons](https://www.nngroup.com/articles/skeleton-screens/)). Carbon: skeletons for tables/cards on initial load, never for buttons/inputs/menus/toasts/modals themselves; "Use skeleton states rather than spinners" for data tables ([Carbon loading](https://carbondesignsystem.com/patterns/loading-pattern/), [Carbon table](https://carbondesignsystem.com/components/data-table/usage/)).
- Spinner: single module (a dashboard card) or button; full-page spinners "are to avoid" ([NN/g](https://www.nngroup.com/articles/skeleton-screens/), [P&P loading](https://www.pencilandpaper.io/articles/ux-pattern-analysis-loading-feedback)).
- Progress bar: uploads/exports/imports/bulk jobs ([NN/g](https://www.nngroup.com/articles/skeleton-screens/)).
- Primer: indicator as close as possible to the content; no layout shift; one indicator for a group, not one per element; show each item as it loads; most important data first; single SR announcement; `aria-busy`; don't disable loading animation for reduced motion (keep subtle) ([Primer loading](https://primer.style/product/ui-patterns/loading/)).
- Refetch (sorting/filtering/paging existing data): keep stale rows visible, dim + thin top progress bar; don't blank to skeleton (synthesis of Carbon progressive loading + Primer no layout shift).

### 8.3 Optimistic UI
- Apply when API stable, binary outcome, <2s responses, error rate ≤1–3% (success 97–99%); acknowledge within 100ms; surface failure within ~2s and revert proportionally ([Smashing true lies](https://www.smashingmagazine.com/2016/11/true-lies-of-optimistic-user-interfaces/)).
- Linear: local object graph (MobX) persisted to IndexedDB; UI updates from local state, transaction queued and synced, deltas pushed back — "no spinners, no waiting" (third-party reverse engineering; official talk: [Scaling the Linear Sync Engine](https://linear.app/blog/scaling-the-linear-sync-engine); [reverse-linear-sync-engine](https://github.com/Aslam97/reverse-linear-sync-engine)).
- Multi-user: optimistic edits + realtime deltas mean other users' changes stream in; show who changed it, avoid reordering rows under the cursor (synthesis).
- Don't use optimistic for payments, permissions, destructive irreversible ops (synthesis from Smashing "critical elements").

---

## 9. Error states

- Surface by severity: inline for local, take over screen only for blocking; tie message to the user's action; plain-language reason + impact; technical detail collapsible; tell users how to move ahead (retry/undo) or say nothing can be done; outage timeframe if known ([P&P errors](https://www.pencilandpaper.io/articles/ux-pattern-analysis-error-feedback)).
- Primer degraded experiences: primary vs secondary experiences → error page only if primary fails; replace only failed region with warning + explanation; **never "undefined of undefined"**; don't show generic empty state for user-created content (implies data loss); ≤5 outage messages per page; hide counts/badges whose data failed; never suppress global nav; global critical banner above nav ([Primer degraded](https://primer.style/product/ui-patterns/degraded-experiences/)).
- Primer messaging: inline message next to the action; banner at top of section/dialog; DataTable row that failed → "Unavailable" state ([Primer messaging](https://primer.style/product/ui-patterns/notification-messaging/)).
- Lifecycle: initiated → in progress → success (confirm if same screen) → failed (what + next step + retry) ([Primer loading](https://primer.style/product/ui-patterns/loading/)).
- Cloudscape: don't use empty/zero-results for errors; use flash bar/status ([Cloudscape](https://cloudscape.design/patterns/general/empty-states/)).
- Atlassian table errors: highlight affected row/input + icon + how to resolve ([Atlassian](https://atlassian.design/components/dynamic-table/usage)).
- Stale data: when a refresh fails, keep last data + "Last updated 9:42 AM · Couldn't refresh · Retry" (synthesis).

---

## 10. Dashboards & KPI cards

### 10.1 Definitions
- Few: dashboard = "single-screen display of the most important information people need to do a job", "monitored at a glance" ([Few, Common Pitfalls](https://www.perceptualedge.com/articles/Whitepapers/Common_Pitfalls.pdf)).
- NN/g: single screen, glanceable; **operational** (time-sensitive) vs **analytical** (exploration) ([NN/g dashboards](https://www.nngroup.com/articles/dashboards-preattentive/)).

### 10.2 Few's 13 pitfalls ([PDF](https://www.perceptualedge.com/articles/Whitepapers/Common_Pitfalls.pdf))
1. Exceeding a single screen · 2. Inadequate context ("quarter-to-date sales total $736,502 … Compared to what? Is this good or bad?") · 3. Excessive detail/precision ($3,848,305.93 vs $3.8M; seconds-level timestamps) · 4. Expressing measures indirectly · 5. Inappropriate display media (graph vs table) · 6. Meaningless variety · 7. Poorly designed display media · 8. Encoding quantitative data inaccurately · 9. Poor arrangement · 10. Ineffective highlighting ("When everything is visually prominent, nothing stands out") · 11. Useless decoration · 12. Misusing/overusing color · 13. Unappealing display.

### 10.3 Few's colour rules ([Rules for using color](https://www.perceptualedge.com/articles/visual_business_intelligence/rules_for_using_color.pdf))
3: use color only when it serves a communication goal · 4: different colors only for different meaning · 5: soft natural colors for most, bright/dark to highlight · 6: sequential = single hue varying intensity · 7: non-data components "just visibly enough" · 8: avoid red+green · 9: no visual effects.

### 10.4 Tufte
- Data-ink ratio = data-ink / total ink; maximize; chartjunk = "ink that does not tell the viewer anything new" (*Visual Display of Quantitative Information*, 1983) ([data.europa.eu](https://data.europa.eu/apps/data-visualisation-guide/chart-junk-and-data-ink-origins), [Wikipedia](https://en.wikipedia.org/wiki/Chartjunk)). Critiques: literal application can be nonsensical; Few called the chartjunk definition "too loose".
- Sparklines: "data-intense, design-simple, word-sized graphics" (*Beautiful Evidence*, 2006) — ideal inside KPI cards and table cells ([Tufte](https://www.edwardtufte.com/notebook/sparkline-theory-and-practice-edward-tufte/)).

### 10.5 Layout & KPI cards
- Most important/global numbers top-left; top-down: key → overview → breakdowns; consistent card anatomy (title TL, date picker TR, legend bottom) ([P&P dashboards](https://www.pencilandpaper.io/articles/ux-pattern-analysis-data-dashboards)).
- KPI: big bold number; delta absolute/relative, classified positive/neutral/negative, selectable comparison period; reference lines (average/target) as "cognitive landmarks" ([P&P dashboards](https://www.pencilandpaper.io/articles/ux-pattern-analysis-data-dashboards)).
- Delta colour must respect metric polarity (churn ↑ is bad) and not rely on colour alone (arrow + sign) (synthesis; P&P "not rely on colour alone").
- Global filter in header/sidebar (fixed); per-module filters; useful defaults; CSV export; drill-down via drawer (quick) or page (dense) ([P&P dashboards](https://www.pencilandpaper.io/articles/ux-pattern-analysis-data-dashboards)).
- Mobile: only top-level data; vertical stack ([P&P dashboards](https://www.pencilandpaper.io/articles/ux-pattern-analysis-data-dashboards)).
- Dashboards pulling from multiple sources → progressive loading per card ([Carbon loading](https://carbondesignsystem.com/patterns/loading-pattern/)).

### 10.6 Chart choice
- Preattentive: length & 2D position read accurately; area/angle/color poorly; "color should not be used to communicate information about quantitative values"; ~4.5% colour-blind ([NN/g dashboards](https://www.nngroup.com/articles/dashboards-preattentive/)).
- Bars for comparison (sorted); lines for time trends; scatter for relationships; avoid pie/donut/treemap/radial gauges on dashboards (pie only for overwhelming disparity); bullet chart instead of gauge; no 3D ([NN/g](https://www.nngroup.com/articles/dashboards-preattentive/)).
- Horizontal bars for long labels; avoid stacked bars (hard to read); line markers for collection points ([NN/g chart types](https://www.nngroup.com/articles/choosing-chart-types/)).
- Sometimes a table beats a chart (Few pitfall 5).

---

## 11. Detail views (master-detail, peek, full page)

- NN/g: modals hide neighbouring rows; non-modal side panel keeps table visible ([NN/g](https://www.nngroup.com/articles/data-tables/)).
- Notion: per-view "Open pages in" **Side peek** (DB stays interactive; default Table/Board/List/Timeline) · **Center peek** (modal; default Gallery/Calendar) · **Full page** ([Notion](https://www.notion.com/help/views-filters-and-sorts)).
- Airtable interfaces: sidesheet vs full-screen record page ([Airtable](https://support.airtable.com/articles/5805061650-airtable-interface-layout-record-detail)).
- saasui: split view = queue rhythm, needs width; drawer = brief look, not ongoing work; full page = standalone/deep (own URL, sub-nav); **URL updates on selection**, Back returns to previous selection; j/k + Enter ("a mouse-only master-detail is slow by design"); mobile → stacked drill-down ([saasui](https://www.saasui.design/blog/saas-list-detail-master-detail-ux-patterns)).
- SAP: editing in full-screen without other details open ([SAP master-detail](https://www.sap.com/design-system/hcm/patterns/structure-and-layout/master-detail/usage)).
- Oracle: modeless popups are rare enough that users hesitate ([Oracle Alta](https://www.oracle.com/webfolder/ux/middleware/alta/patterns/MasterDetail.html)).
- Peek must include "Open full page" (⤢) and prev/next (↑↓ or j/k) to move through the list without closing (synthesis; Linear/Notion behaviour).

### 11.1 The list panel in a split view

The list on the left of a list-detail layout is a working surface people keep open for hours. Its width suits nobody by default: long titles want it wide, a long record wants it narrow.

- **Resizable with a real separator.** A focusable `role="separator"` with `aria-orientation="vertical"`, `aria-valuenow/min/max`, `aria-controls` pointing at the list pane and a name (`aria-labelledby` the pane's heading, or `aria-label`). Pointer drag; Left/Right Arrow move it a step; Enter collapses and restores the panel; optionally Home/End give the pane its smallest and largest size ([WAI-ARIA APG: Window Splitter](https://www.w3.org/WAI/ARIA/apg/patterns/windowsplitter/)). Double-click resets to the default width.
- **Remember the width and the collapsed state per user**, not per session.
- **Min and max protect both sides.** Min keeps a row title readable (about 260px); max leaves the detail its own minimum (about 480px), so the clamp is `min(max, container − detail-min)`. Below `list-min + detail-min` (about 740px) the panel collapses to its rail, and on phones the layout becomes the stacked drill-down above.
- **Collapsible to a rail** (about 56px) with a visible toggle in the panel header, not only a shortcut. The rail keeps the toggle, a keyboard shortcut and the selected item's marker, with tooltips on its icons, as a collapsed sidebar does (02-navigation §2).
- **Head density budget.** At 340px, at most 3 rows of chrome above the first list item:
  1. kind or view switch;
  2. search and the primary action on one row;
  3. filters as one wrapping row of compact chips (overflow into "More filters"), never one filter per row.
- **Lay it out at the panel's width, not the viewport's.** Container queries, `minmax(0, 1fr)` columns and `min-width: 0` items (13-spacing-layout §5.4); a row wider than the panel puts a horizontal scrollbar inside the panel that a page-level overflow check never sees.

**Bad** = fixed 300px panel with no handle; filters stacked one per row; five rows of chrome before the first item; rows clipped on the right with a horizontal scrollbar; collapse only through a shortcut. **Good** = draggable and arrow-key separator, width remembered, clamped so the detail stays usable, a header toggle that folds the panel to a rail, three rows of chrome, rows that truncate with an ellipsis.

---

## 12. List vs board vs calendar (vs timeline)

- Same dataset, different question: **list** = ordering/priority, most info per screen; **board** = workflow state, drag between columns, weak on dependencies; **calendar** = deadlines; only items with a date appear; **timeline** = dependencies/duration ([Asana](https://asana.com/inside-asana/manage-workflow-project-views), [Pipefy](https://help.pipefy.com/en/articles/3143190), [Wrike](https://wrike.com/project-management-guide/faq/why-should-i-use-task-and-project-views-in-project-management-software)).
- Drag in board/calendar writes back the field (status/due date) ([Asana](https://asana.com/inside-asana/manage-workflow-project-views)).
- Calendar must surface undated items ("12 without due date" tray) — otherwise silent data hiding (synthesis).
- Views are projections: filters/sorts per view (Notion), group-by drives board columns; switching should keep filter context when the user expects it, and make per-view differences visible (synthesis; Notion per-view settings).
- Linear: list ↔ board via Display options; group headers collapsible ([Linear views](https://linear.app/docs/custom-views)).
- Board on mobile: horizontal swipe one column at a time, or fall back to grouped list (synthesis).

---

## 13. Number formatting

- Tables: **full numbers**, no rounding/truncation (Sprout Social); charts/cards: abbreviate ≥10,000 in locale format ([Sprout Seeds](https://seeds.sproutsocial.com/patterns/dataviz)).
- Few: don't display excessive precision on dashboards ($3.8M not $3,848,305.93) ([Few](https://www.perceptualedge.com/articles/Whitepapers/Common_Pitfalls.pdf)).
- Abbreviations allowed if full value available elsewhere/hover ([New Relic](https://docs.newrelic.com/docs/style-guide/ui-writing/numbers-dates-and-times)); Microsoft style discourages K/M/B in prose ([Microsoft](https://learn.microsoft.com/en-us/style-guide/numbers)).
- Group digits for legibility ([EU dataviz guide](https://data.europa.eu/apps/data-visualisation-guide/number-formatting)); use `Intl.NumberFormat` (`notation: 'compact'`) for locale.
- Consistent decimals per column; tabular figures (`font-variant-numeric: tabular-nums`); units in header not every cell; currency symbol consistent; negative as "−$1,200" or parentheses in finance, never colour-only ([P&P](https://www.pencilandpaper.io/articles/ux-pattern-analysis-enterprise-data-tables); synthesis).
- Counts in filter facets: abbreviate (1K+) ([P&P](https://www.pencilandpaper.io/articles/ux-pattern-analysis-enterprise-filtering)).

---

## 14. Timestamps

- Cloudscape: relative for most ("easier to read"); thresholds: 0–59s "Now" · minutes · hours (1–24) · days (1–31) · weeks · months · years; future "In 3 hours"; absolute "January 31, 2010, 14:32 (UTC+3:30)" — **always include UTC offset**, even for UTC; ISO 8601 for code; `<time datetime>` + `title` for hover ([Cloudscape](https://cloudscape.design/patterns/general/timestamps/)).
- GitLab: relative always has absolute tooltip; **always absolute** for audit logs, security, legal, when users must convert, and ranges; **always relative** for feeds/notifications; date-only values (due dates) are calendar dates, same day in every TZ; append TZ where context matters (incidents) ([GitLab](https://design.gitlab.com/content/date-and-time)).
- UX Movement: absolute when users revisit/reference content or measure intervals; relative when immediacy matters; combine for active+archival ([UX Movement](https://uxmovement.com/content/absolute-vs-relative-timestamps-when-to-use-which/)).
- Close.com hybrid: relative <1h, clock time today, "Yesterday", then dates ([Close](https://making.close.com/posts/ultimate-guide-to-timestamps/)).
- PatternFly: tooltip in UTC for precision ([PatternFly](https://www.patternfly.org/components/timestamp/design-guidelines)).
- Multi-user/timezone: distributed team — "due Friday" must be the same calendar date for all; meeting/incident times show viewer's local + TZ abbreviation; Linear saved views keep creator's time zone ([Linear](https://linear.app/docs/custom-views)) — surface that.
- Relative stamps must live-update (or they drift: "2 minutes ago" for an hour) (synthesis).
- Sorting by relative-text column must sort by underlying instant (synthesis).

---

## 15. Platform differences (desktop vs mobile web)

| Concern | Desktop | Mobile web |
|---|---|---|
| Table | full grid, sticky header + first column, density toggle | card list or scroll+frozen col; priority columns |
| Row actions | hover reveal OK (with keyboard focus) | always visible or swipe/long-press + overflow; never hover-only ([Carbon](https://carbondesignsystem.com/components/data-table/usage/)) |
| Filters | sidebar or top bar, instant | full-screen sheet, batch "Show N results", sticky trigger with count ([Baymard](https://baymard.com/blog/ecommerce-filter-ui)) |
| Applied filters | chips row(s) | horizontal scrolling chips, partially cut-off last chip ([Baymard](https://baymard.com/blog/how-to-design-applied-filters)) |
| Detail | side peek / split view | full-screen drill-down with Back ([saasui](https://www.saasui.design/blog/saas-list-detail-master-detail-ux-patterns)) |
| Pagination | numbered pages / jump | Load more or infinite with position restore |
| Search suggestions | rich (scoped) | text-only ([NN/g](https://www.nngroup.com/articles/site-search-suggestions/)) |
| Dashboards | single screen grid | vertical stack of top KPIs only ([P&P](https://www.pencilandpaper.io/articles/ux-pattern-analysis-data-dashboards)) |
| Bulk select | checkbox column, shift-range | long-press enters selection mode; sticky bottom action bar |
| Touch targets | — | ≥44×44pt ([Baymard](https://baymard.com/blog/ecommerce-filter-ui)) |

---

## 16. Anti-pattern catalogue

1. Auto-ID (`#a83f2c`) as first column; record name buried in column 5.
2. Centered numbers with variable decimals ("1,200.5", "98", "12.33") — no scanning.
3. Header and body alignment mismatched.
4. Sort arrows on every column at full contrast — can't tell which is active.
5. Hover-only row actions on touch.
6. Bulk action buttons always visible but disabled.
7. "Select all" silently selecting only page 1 then "Delete" deleting only 25 of 1,284.
8. Filters hidden in a dropdown with only "Filters (3)" badge.
9. Live-filtering that refetches + reflows the whole page on every checkbox on slow data.
10. Default search scope set to a narrow scope, not visible on results.
11. Zero-result filter values offered with no counts.
12. Infinite scroll on an admin table; Back resets to top.
13. "No records found" flashing while data loads.
14. Full-page spinner for a 300ms sort.
15. Skeleton layout that doesn't match final layout → layout shift.
16. One failing widget blanks the whole dashboard; or renders "NaN%"/"undefined".
17. Generic empty state ("Nothing here") for a filtered zero-result.
18. KPI number with no comparison/target ("$736,502").
19. Pie chart with 9 slices; 3D gauges; rainbow palette; red/green only deltas.
20. Modal record editor that hides the list user needs to reference.
21. Relative timestamps in an audit log; absolute timestamps without timezone in an incident timeline.
22. "1.2M" in a finance table column (lost precision) / "$3,848,305.93" on a KPI tile (excess precision).
23. Calendar view silently omitting undated items.
24. Editing a shared saved view changes it for everyone with no warning.

---

## Sources

### NN/g
- Data Tables: Four Major User Tasks — https://www.nngroup.com/articles/data-tables/
- Filters vs. Facets — https://www.nngroup.com/articles/filters-vs-facets/
- Skeleton Screens 101 — https://www.nngroup.com/articles/skeleton-screens/
- Response Times: The 3 Important Limits — https://www.nngroup.com/articles/response-times-3-important-limits/
- Progress Indicators Make a Slow System Less Insufferable — https://www.nngroup.com/articles/progress-indicators/
- Infinite Scrolling: When to Use It, When to Avoid It — https://www.nngroup.com/articles/infinite-scrolling-tips/
- Item List Pagination: "View All" — https://www.nngroup.com/articles/item-list-view-all/
- Designing Empty States in Complex Applications — https://www.nngroup.com/articles/empty-state-interface-design/
- Mobile Tables — https://www.nngroup.com/articles/mobile-tables/
- List Entries — https://www.nngroup.com/articles/list-entries/
- No Results SERP — https://www.nngroup.com/articles/search-no-results-serp/
- Site Search Suggestions — https://www.nngroup.com/articles/site-search-suggestions/
- Scoped Search — https://www.nngroup.com/articles/scoped-search/
- Dashboards: Making Charts and Graphs Easier to Understand (preattentive) — https://www.nngroup.com/articles/dashboards-preattentive/
- Choosing Chart Types — https://www.nngroup.com/articles/choosing-chart-types/
- Bulk Actions: 3 Design Guidelines (video) — https://www.nngroup.com/videos/bulk-actions-design-guidelines/

### Pencil & Paper
- Data Table Design UX Patterns — https://www.pencilandpaper.io/articles/ux-pattern-analysis-enterprise-data-tables
- Filter UX Design Patterns — https://www.pencilandpaper.io/articles/ux-pattern-analysis-enterprise-filtering
- Loading Feedback — https://www.pencilandpaper.io/articles/ux-pattern-analysis-loading-feedback
- Empty States — https://www.pencilandpaper.io/articles/empty-states
- Error Feedback — https://www.pencilandpaper.io/articles/ux-pattern-analysis-error-feedback
- Data Dashboards — https://www.pencilandpaper.io/articles/ux-pattern-analysis-data-dashboards

### Baymard
- Applied Filters — https://baymard.com/blog/how-to-design-applied-filters
- Ecommerce Filter UI — https://baymard.com/blog/ecommerce-filter-ui
- Filters for list item info — https://baymard.com/blog/have-filters-for-list-item-info
- The Current State of E-Commerce Filtering (Smashing, 2015) — https://www.smashingmagazine.com/2015/04/the-current-state-of-e-commerce-filtering

### Design systems
- IBM Carbon Data table — https://carbondesignsystem.com/components/data-table/usage/
- Carbon Empty states — https://carbondesignsystem.com/patterns/empty-states-pattern/
- Carbon Loading — https://carbondesignsystem.com/patterns/loading-pattern/
- Carbon Filtering — https://carbondesignsystem.com/patterns/filtering/
- Carbon Search — https://carbondesignsystem.com/patterns/search-pattern/
- Carbon Pagination — https://carbondesignsystem.com/components/pagination/usage
- GitHub Primer DataTable — https://primer.style/product/components/data-table/
- Primer Loading — https://primer.style/product/ui-patterns/loading/
- Primer Empty states — https://primer.style/product/ui-patterns/empty-states/
- Primer Degraded experiences — https://primer.style/product/ui-patterns/degraded-experiences/
- Primer Notification messaging — https://primer.style/product/ui-patterns/notification-messaging/
- Atlassian Dynamic table — https://atlassian.design/components/dynamic-table/usage
- Adobe Spectrum Table — https://spectrum.adobe.com/page/table
- Spectrum design data (table density) — https://opensource.adobe.com/spectrum-design-data/components/table
- AWS Cloudscape Empty states — https://cloudscape.design/patterns/general/empty-states/
- Cloudscape Timestamps — https://cloudscape.design/patterns/general/timestamps/
- GitLab Pajamas Date and time — https://design.gitlab.com/content/date-and-time
- PatternFly Bulk selection — https://www.patternfly.org/patterns/bulk-selection/
- PatternFly Timestamp — https://www.patternfly.org/components/timestamp/design-guidelines
- Shopify select-all actions — https://shopify.dev/docs/apps/build/app-home/migrate-from-polaris-react/select-all-actions
- Shopify bulk actions — https://shopify.dev/docs/apps/build/app-home/migrate-from-polaris-react/unstable-bulk-actions
- eBay Playbook bulk editing — https://playbook.ebay.com/design-system/patterns/bulk-editing
- Elastic EUI table pagination — https://eui.elastic.co/docs/patterns/tables/table-pagination/
- Visa pagination — https://design.visa.com/components/pagination/usage/
- SAP Fiori table — https://www.sap.com/design-system/btp/layouts/layouts-pre-horizon-c1783/table-1/usage
- SAP master-detail — https://www.sap.com/design-system/hcm/patterns/structure-and-layout/master-detail/usage
- Microsoft Azure DevOps master-detail — https://developer.microsoft.com/en-ca/azure-devops/components/master-detail
- Oracle Alta master-detail — https://www.oracle.com/webfolder/ux/middleware/alta/patterns/MasterDetail.html
- Morningstar responsive data tables — https://designsystem.morningstar.com/legacy/v/2.29.0/ux-patterns/responsive-data-tables.html
- Sprout Social Seeds dataviz — https://seeds.sproutsocial.com/patterns/dataviz
- New Relic numbers, dates, times — https://docs.newrelic.com/docs/style-guide/ui-writing/numbers-dates-and-times
- Microsoft Style Guide numbers — https://learn.microsoft.com/en-us/style-guide/numbers
- EU data visualisation guide number formatting — https://data.europa.eu/apps/data-visualisation-guide/number-formatting

### Product docs
- Linear Filters — https://linear.app/docs/filters
- Linear Custom views — https://linear.app/docs/custom-views
- Linear: Scaling the Linear Sync Engine — https://linear.app/blog/scaling-the-linear-sync-engine
- reverse-linear-sync-engine (3rd-party analysis) — https://github.com/Aslam97/reverse-linear-sync-engine
- Notion Views, filters, sorts & groups — https://www.notion.com/help/views-filters-and-sorts
- Airtable record detail — https://support.airtable.com/articles/5805061650-airtable-interface-layout-record-detail
- Asana list/board/calendar/timeline — https://asana.com/inside-asana/manage-workflow-project-views
- Pipefy views — https://help.pipefy.com/en/articles/3143190
- Wrike views — https://wrike.com/project-management-guide/faq/why-should-i-use-task-and-project-views-in-project-management-software

### Visualization theory
- Stephen Few, Common Pitfalls in Dashboard Design (2006) — https://www.perceptualedge.com/articles/Whitepapers/Common_Pitfalls.pdf
- Stephen Few, Practical Rules for Using Color in Charts — https://www.perceptualedge.com/articles/visual_business_intelligence/rules_for_using_color.pdf
- Tufte data-ink / chartjunk (EU guide) — https://data.europa.eu/apps/data-visualisation-guide/chart-junk-and-data-ink-origins
- Chartjunk (Wikipedia) — https://en.wikipedia.org/wiki/Chartjunk
- Tufte, Sparkline theory and practice — https://www.edwardtufte.com/notebook/sparkline-theory-and-practice-edward-tufte/

### Other
- Smashing, True Lies of Optimistic User Interfaces (2016) — https://www.smashingmagazine.com/2016/11/true-lies-of-optimistic-user-interfaces/
- Smashing, Accessible Front-End Patterns for Responsive Tables pt1 (2022) — https://smashingmagazine.com/2022/12/accessible-front-end-patterns-responsive-tables-part1
- Laws of UX, Doherty Threshold — https://lawsofux.com/doherty-threshold/
- A List Apart, Zebra Striping: Does it Really Help? (Enders 2008) — https://alistapart.com/article/zebrastripingdoesithelp/
- saasui, List-detail / master-detail patterns — https://www.saasui.design/blog/saas-list-detail-master-detail-ux-patterns
- WAI-ARIA Authoring Practices, Window Splitter pattern — https://www.w3.org/WAI/ARIA/apg/patterns/windowsplitter/
- saasui, Bulk actions patterns — https://www.saasui.design/blog/saas-bulk-actions-ux-patterns
- Ramotion, Mobile tables design — https://www.ramotion.com/blog/mobile-tables-design/
- UX Movement, Absolute vs relative timestamps — https://uxmovement.com/content/absolute-vs-relative-timestamps-when-to-use-which/
- Close, Ultimate guide to timestamps — https://making.close.com/posts/ultimate-guide-to-timestamps/

### Fetched but empty/404 (not used)
- Material 2 data tables & density pages (JS-rendered, no text); Spectrum /page/table/ (404 on trailing slash); P&P bulk actions & search URLs (404); NN/g zebra & table-sort URLs (404).
