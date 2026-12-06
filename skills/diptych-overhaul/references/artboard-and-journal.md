# Concept Artboard & Visual Design Journal

Two self-contained HTML artifacts keep the overhaul legible, visual, and collaborative from start to finish. Both live in `design-journal/` (gitignored or kept as a design record per user preference) and open directly in the user's main browser.

```text
design-journal/
├── index.html          # Living Visual Design Journal (updated after every phase & ticket)
├── artboard.html       # Interactive Concept Artboard (Phase 2: 2–3 full redesign directions)
└── shots/
    ├── 00-baseline/    # Before screenshots (320/768/1440 × light/dark)
    ├── 01-tokens/
    ├── 02-shell/
    └── ...
```

## 1. Concept Artboard (`design-journal/artboard.html`)

Build a real, interactive HTML artboard — **not** wireframes, **not** prose bullet points, and **never** lorem ipsum.

### Required Controls & Sections
1. **Top Artboard Bar**:
   - Concept switcher (`Concept A`, `Concept B`, `Concept C`) with 1-line thesis per concept.
   - Viewport toggle (`Desktop 1440`, `Mobile 390`) — renders inside crisp scaled frames so proportions are truthful.
   - Theme toggle (`Light`, `Dark`).
2. **Per-Concept Spec Strip**:
   - **Thesis**: Why this direction fits the product's subject.
   - **Type Pairing**: Display + Text + Mono names rendered at real sizes.
   - **OKLCH Swatches**: Background, Surface, Ink, Secondary Ink, Hairline, Accent (with contrast ratios printed).
   - **Signature Element**: The one memorable move unique to this concept.
   - **Trade-offs**: Honest 1-line pro/con so the user makes an informed call.
3. **Live Interactive Mock Canvas**:
   - Renders the proposed **IA shell** + the **densest working surface** (threads/feed/inbox — not just the landing page) **populated** with the `dense` fixture scenario's real data.
   - Interactive enough to feel the rhythm (clickable nav/tabs, real hover/press states, real typography).
4. **IA Diff Panel**:
   - Side-by-side **Current IA → Proposed IA** diagram highlighting merged, renamed, and deleted routes.

## 2. Visual Design Journal (`design-journal/index.html`)

A clean, editorial, single-file HTML timeline that updates automatically after every phase and every verified ticket so the user can watch the transformation unfold.

### Required Sections
1. **Brief & Dislikes**: User's verbatim frustrations from Phase 0 + the site's 1-sentence job.
2. **Macro Diagnosis & IA Diff**: The 6-lens scorecard + Before/After IA tree.
3. **Artboard Decision**: Link to `artboard.html`, chosen concept, and locked token/type summary.
4. **Ticket Timeline (chronological)**:
   Each verified ticket adds a card containing:
   - Ticket ID, title, status badge (`VERIFIED`), and commit hash.
   - **Before vs After Screenshot Strip** (toggleable `1440px` / `320px` and `Light` / `Dark`).
   - **Design Rationale**: 2–3 concise bullets explaining *why* it looks and behaves this way.
   - **Exit Criteria Checkmarks**: Overflow (`0`), Console Errors (`0`), Touch Targets (`≥ 44px`), Contrast (`AA`), Reduced Motion (`PASS`).
5. **Subtractive Pass Log**: Explicit list of every redundant border, wrapper, badge, and word deleted in `98-subtractive-pass`.
6. **Final Audit Verdict**: Summary table from `99-final-diptych-review` (`APPROVE`).

## 3. Screenshot & Probe Capture Discipline

- Always use an **isolated headless browser profile**; hand finished pages back to the user's main Chrome.
- Every capture runs with a named fixture scenario (`capture.mjs --scenario dense,worst-case`) and records it in `report.json` next to the PNGs. **Never capture an empty account.**
- Viewports: `320×800`, `390×852` (iPhone 16 Pro), `669×951` (Duo inner portrait), `951×669` (Duo inner landscape), `768×1024`, `1440×900`; light + dark. Identical set for baseline and after.
- `report.json` carries per-viewport **usability probes** (`fixture-backend.md` §3), not just overflow. The journal renders failed probes in red next to the screenshot — a failing shot is evidence, not something to hide.
- Journal ticket cards show: before/after pair, probe scorecard, Reskin Detector smells, Stranger Test answers, commit SHA.
- Open `artboard.html` at G3 and `index.html` at G4 in the user's main browser.
