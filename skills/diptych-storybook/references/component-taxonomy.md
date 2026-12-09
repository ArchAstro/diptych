# Component Taxonomy

Classify every component before writing a story. The type decides **how it is isolated** and **what its stories must prove**. When a file fits two types, it is two components that have not been split yet (see `refactoring-for-stories.md`).

| Type | Recognize it by | Isolation | Stories must prove |
|---|---|---|---|
| **1. Token / foundation** | CSS variables, type scale, spacing, color, icons, motion tokens | None needed | Every token rendered and labeled: palette with contrast ratios, type specimen, spacing scale, radius and elevation, icon grid, light + dark. This is the visual contract page. |
| **2. Primitive** | No domain knowledge; props in, events out (`Button`, `Input`, `Badge`, `Tooltip`, `Avatar`) | Props only | Every variant × size × state (default, hover, focus-visible, active, disabled, loading, invalid); long label, icon-only, RTL; keyboard operation; hit target on coarse pointers. |
| **3. Composite** | Arranges primitives, owns local UI state (`Dropdown`, `Tabs`, `DatePicker`, `Combobox`, `FormField`, `Card`) | Props + maybe a context | The interaction contract: open/close, arrow keys, typeahead, Escape, focus return, dismissal; controlled and uncontrolled use; overflow with many items; empty options; placement at viewport edges. |
| **4. Data-bound container** | Fetches, subscribes, reads a store or URL (`UserList`, `ThreadView`, `InvoiceTable`) | Split view from data; mock at the network or provider boundary | Loading (fast, slow, skeleton), empty (first use vs filtered to zero), partial, populated (1, typical, 1000), error (retryable, permission, offline), stale/refreshing, optimistic update and rollback, pagination/infinite scroll, real-time arrival. |
| **5. Surface (page / route)** | Composes containers into a screen; owns layout and URL params | Router + providers as decorators; network mocked; data from the fixtures the app's screenshot or e2e harness already uses | A **page story** of the real page (real children, not stand-ins) at each viewport and theme with dense and worst-case data; each role; each top-level state (first run, populated, everything failed, one region failed); deep-link params; chrome budget and primary action reachable. |
| **6. Flow** | Multi-step sequence across components (`Checkout`, `Onboarding`, `InviteMember`, send-and-stream) | A surface story plus a `play` that walks the steps | The whole path with assertions per step; back and cancel at each step; validation failure and recovery; submit failure and retry; unsaved-changes guard; double-submit; resume mid-flow. |
| **7. Overlay** | Rendered in a portal above the page (`Modal`, `Sheet`, `Toast`, `Popover`, `CommandPalette`) | Portal target in the story root; trigger included | Focus moves in, is trapped, returns on close; Escape and outside-click; scroll lock; stacking with another overlay; long content scrolls inside; phone presentation (sheet vs centered); reduced motion. |
| **8. App chrome** | Shell that frames every surface (`Sidebar`, `TopBar`, `BottomBar`, `Dock`) | Router + auth/role providers | Every breakpoint from 320 to 1440 **including 1024 and 1280**; collapsed and expanded; active-item states; long workspace/user names; role differences; badges at 0, 9, 99+; no overlap between neighbors. |

## How to inventory
1. List component files from the framework's conventions (exports of components from `src/**`), not from memory. The audit script gives the starting list.
2. For each: type, **usage count** (imports across the app), whether it has stories, and `Blocked by:` (network, router, global store, auth, portal, time, browser API, size of file).
3. Mark the **densest surface** and the five most-imported components. They are in scope whatever else is cut.
4. Things that are not components for this purpose: hooks, pure utilities, providers with no UI (they become decorators), generated code.

## Level decides the test, not just the story
- Levels 1–3: exhaustive matrices are cheap; cover them fully. Visual snapshots carry most of the value.
- Levels 4–5: the matrix is about **data and failure**; interaction and layout probes carry the value.
- Level 6: few stories, long `play` functions; each is an end-to-end test that runs in milliseconds.
- Levels 7–8: focus management and responsive collision; keyboard `play` and the overlap probe.

## Composition rule
A higher-level story composes the real lower-level components, not stubs of them. Stub only the boundary (network, clock, router). If a surface story needs a stubbed child to render, the child is the thing to fix.

This holds for layout components too. A split view, side panel or toolbar is classified by what it holds: its stories render the children the app puts in it (the page's real filter bar, real rows) with fixture data, at the container's real width. A layout story with placeholder children passes while the real page breaks.
