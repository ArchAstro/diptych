# Macro IA & Usability Audit Protocol

Use this during **Phase 1** of `diptych-overhaul` to diagnose structural problems before proposing concepts. Ignore minor pixel polish here — hunt for architectural defects that make the whole site feel wrong.

## 1. Site Inventory & IA Tree

Inspect router config, navigation components, and live pages to produce a complete map:

```text
/ (Landing — job: explain + route)
├── /features (orphan? overlaps with /?)
├── /docs
│   ├── /docs/getting-started
│   └── /docs/api
└── /settings (4 levels deep, organized by DB table instead of user task)
```

For every route, record:
- **Primary job (one verb)**: What is the user trying to accomplish here?
- **Entry points**: How do users arrive? (Top nav, CTA, search, deep link, or orphaned?)
- **Click depth from Home**: Flag anything > 2 clicks for core tasks.
- **Overlap / Redundancy**: Pages that answer the same question or split one mental task across two URLs.

## 2. The 6 Macro Diagnostic Lenses

Score each lens `PASS`, `WEAK`, or `BROKEN` with concrete evidence (`file:line` + screenshot ref):

1. **5-Second Comprehension**: Looking at the first viewport (`1440×900` and `390×844`), can a first-time visitor state *what this is*, *who it's for*, and *what to click next* without scrolling?
2. **IA & Navigation Clarity**: Do nav labels match the user's mental model? Are top-level destinations ≤ 5–6? Are primary actions distinct from utility links?
3. **Hierarchy & Focal Point**: Is there **one** unmistakable visual anchor per viewport, or are 4 elements screaming at the same volume?
4. **Chrome-to-Content Ratio**: What percentage of the viewport is real content/utility vs decorative headers, nested card borders, redundant breadcrumbs, and filler badges?
5. **Visual Voice & Originality**: Does the typography, color, and layout belong specifically to this subject — or could you swap the logo for any random SaaS and nobody would notice?
6. **Cross-Device Posture**: Does mobile feel designed for a thumb (appropriate nav posture, stacked hierarchy, zero clipped frames), or is it a squished desktop page?

## 3. Macro Diagnosis Output Format

Add this table directly to `design-journal/index.html` (and summarize for the user):

| # | Lens | Status | What's broken today | Structural fix (not a band-aid) |
|---|---|---|---|---|
| 1 | 5-Second Comprehension | BROKEN | Generic headline + 3 abstract cards hide the real product | Lead with a live interactive specimen of the product |
| 2 | IA & Navigation | WEAK | 9 top-level links, 3 overlap | Collapse to 4 clear destinations + instant ⌘K search |

## 4. Proposed IA Diff (Before → After)

Always show explicitly what is being **kept**, **merged**, **renamed**, or **deleted** before designing concepts. Deleting a bad page is worth ten redesigns of it.
