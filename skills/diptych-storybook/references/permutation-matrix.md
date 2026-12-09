# The Permutation Matrix

"All UX permutations" is not every combination of every prop; that explodes and teaches nothing. It is **every state a user can reach, on every axis that changes what they see or can do**. Derive it per component, prune it with rules, and record what was pruned.

## 1. The axes

| Axis | Values | Applies to |
|---|---|---|
| **Variant / size** | Each designed variant; each size | Primitives, composites |
| **Interaction state** | default, hover, focus-visible, active/pressed, selected, disabled, read-only, loading/busy, dragging | Anything interactive |
| **Validation** | pristine, valid, invalid (with message), warning, async-checking | Inputs, forms |
| **Data state** | loading (fast / slow), empty (first-use / filtered-to-zero), one item, typical, very many, partial, error (retryable / permission / offline / not found), stale-refreshing, optimistic-pending, optimistic-rolled-back | Data-bound, surfaces |
| **Content stress** | shortest; typical; longest plausible (120-char title); one unbroken 300-char token; multi-line; numbers at 0, negative, 1e9; missing optional fields; missing image; emoji; RTL; a long-word locale (German) and a tall-script locale | Anything with text or media |
| **Viewport** | 320, 390, 768, 1024, 1280, 1440 (+ foldable postures if the app targets them); container width when the component is container-queried | Composites up |
| **Theme / mode** | light, dark, high-contrast or forced-colors, reduced motion, density if the app has it | Everything |
| **Input mode** | pointer, keyboard only, touch (coarse pointer), screen reader name/role | Anything interactive |
| **Role / permission** | each role that changes what renders (admin, member, viewer, signed-out); feature flags | Data-bound up |
| **Time** | just now, minutes, days, years ago; scheduled in the future; timezone edge; in-progress vs finished | Anything showing time or status |
| **Environment** | offline, slow network, expired session mid-action, concurrent edit by someone else | Surfaces, flows |

## 2. Deriving a component's matrix
1. Pick the axes that apply to its type (`component-taxonomy.md`).
2. List the values that can actually occur for **this** component (read the code: the branches, the props' unions, the API's error codes).
3. **One-axis-at-a-time first**: a story per value of each axis with everything else at default. This finds most defects.
4. **Then the pairs that interact**: combine only where one axis changes how another behaves. The pairs that matter almost everywhere:
   - content stress × narrowest viewport (truncation, wrapping, overlap)
   - error × interaction state (can the user retry by keyboard?)
   - loading × layout (does it shift when data arrives?)
   - disabled/read-only × role (why can't I? is it explained?)
   - dark × every status color (contrast collapses)
   - overlay × phone viewport (does it fit; can it be dismissed?)
5. **Containers compose real children.** For a layout or data-bound container (split view, panel, list, toolbar), the matrix rows are the children the app really puts in it: its real filter bar, its real rows, each in their data states, at each width the container takes. A stand-in child (a fake list, a filter bar with one search box) removes exactly the cells that break: the real children's widest controls, non-wrapping chips and longest labels at the container's width.
6. **Theme and viewport are run as modes, not written as stories**: one story, executed across the theme × viewport grid by the test runner or visual tool. Write a dedicated story only when a mode needs different args.

## 3. Pruning (write down what you cut)
- **Impossible**: states the code cannot produce (a disabled loading button, if loading already disables). Cut.
- **Redundant**: a variant that only changes color has the same interaction states as its sibling; test states on one variant and snapshot the rest in a single "all variants" grid story.
- **Delegated**: a composite does not re-test its primitives' states; it tests its own contract.
- **Out of reach**: needs a seam that is not built yet. Keep it in the ledger as `blocked`, never silently dropped.
Record `cells: covered / applicable / pruned (reason)` per component in the ledger.

## 4. Story naming and structure
- Name the **state the user is in**: `Empty`, `FilteredToZero`, `LoadingSlow`, `ErrorOffline`, `LongTitle`, `ViewerReadOnly`, `ManyItems`. Not `Story2`, not `WithPropTrue`.
- First story is the typical, populated default. Then data states, content stress, roles, then interaction stories.
- One grid story per primitive (`AllVariants`) for visual regression; individual stories for anything with a `play`.
- A story that documents a defect found is named for the state, and the ledger carries the finding; do not name stories after bugs.

## 5. What each story asserts
| Level | Minimum assertion |
|---|---|
| Any | Renders with zero console errors; automated accessibility check passes |
| Interactive | `play`: operate by keyboard (Tab to it, activate, arrow within, Escape out); assert visible result and where focus ends up |
| Data-bound | `play` or assertion per data state: the right message, the right action offered (Retry, Clear filters, Create first), no layout jump between loading and loaded |
| Content stress | No horizontal overflow in the page **or any scroll container** (`expectNoOverflow`); no control overlaps another; title keeps a readable minimum; nothing clipped without a way to read it |
| Layout container | Rendered with its real children at each container width; no scroll container overflows sideways; one variant per control row; head chrome within budget before the first item |
| Surface / chrome | Probes: primary action reachable without scrolling at phone size, chrome budget, no overlap, no inner overflow, focus not hidden under fixed bars |
| Flow | Every step asserted; failure and recovery path; state after completion |

Assert what the **user** perceives (role, name, visible text, focus), not implementation (class names, internal state).

## 6. The states agents forget
Filtered-to-zero (distinct from empty), slow loading (skeleton shown for seconds), partial failure (one region errors, the rest works), permission denied, the second page of results, 1 item (singular copy), 1000 items (virtualization), optimistic rollback, an expired session mid-submit, a long unbroken string, the keyboard-only path, the component at its **container's** narrowest width rather than the page's, and a component that was reviewed at page width and then moved into a narrower panel.
