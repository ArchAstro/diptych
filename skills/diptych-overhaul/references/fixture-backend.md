# Fixture Backend & The Seeing Gate

**You cannot overhaul what you cannot see.** The first ArchDev run captured every baseline on an empty account ("0 threads", "repositories unavailable"), then verified the overhaul against the same blank screens, then — when finally pushed to test a live thread — pasted the same sentence 12 times into one thread and called it end-to-end. Meanwhile the mobile thread had **no visible composer and no reachable dock** and was logged as "0 overflows ✓".

This file makes *seeing everything* a mandatory, built-in step of the overhaul and defines the architecture for the fixture layer that makes it cheap.

## 1. The Seeing Gate (Phase 1, before any baseline screenshot)

Run this checklist. If any item is unavailable, **stop and build the fixture layer (§2) first** — do not proceed with blank data.

| Need | Why | Must exist before baseline |
|---|---|---|
| Every top-level route populated | Blank lists hide hierarchy, density, and truncation problems | ≥ 20 items per list; mixed states (open/closed/failed/draft) |
| The densest surface at realistic volume | Threads/feeds/inboxes are judged at scale | ≥ 1 thread with 40+ messages, mixed authors (user/agent/system), streaming/in-progress item, attachments, code block, long paragraph, a reply chain |
| Every dock/drawer/tab populated | Empty dock tabs look fine; populated ones collide | Work/PRs/Plan/Thread (or equivalents) each with content |
| Worst-case content | Elegance must survive hostility | 120-char titles, 300-char single-word tokens, unicode/RTL, 0 items, 1 item, 1000 items |
| Error & partial states | Overhauls forget them | API 500 for one region while others load; offline queue; permission denied |
| Multiple roles | Chrome differs by role | Admin, member, viewer, signed-out |
| Live interaction, not just paint | Composer, send, optimistic update, undo | A fixture backend that *responds* (accepts POST, streams a reply) |

Every screenshot set in `design-journal/shots/` records which fixture scenario produced it (`scenario: dense-thread-v1`).

## 2. Fixture Backend Architecture

Build the smallest thing that lets the UI run fully populated and interactive **without** the real services. Pick the tier the codebase supports; prefer the lowest tier that satisfies §1.

### Tier A — In-browser interception (MSW / fetch & WebSocket shim)
- `src/fixtures/` with `scenarios/*.ts` (data builders), `handlers.ts` (route → response), `stream.ts` (SSE/WS simulation for streaming replies).
- Enabled by `?fixture=<scenario>` query param or `VITE_FIXTURE=<scenario>` so **any route** can be opened populated in any browser, including headless capture.
- Handlers are stateful within the session: POST composer → appends message → emits streamed agent reply after 800ms → updates unread counts. Deletes, reorders, and filters mutate the in-memory store.

### Tier B — Standalone fixture server
When the app talks to many services or uses non-HTTP transports: a small process (`tools/fixture-server/`) that implements the API contract from recorded or generated fixtures, with the same scenario names and the same stateful semantics. The dev server proxies to it when `FIXTURE_SERVER=1`.

### Tier C — Seeded real backend
When the real stack is cheap to run locally: a `seed:<scenario>` script that writes the scenario into the real DB (idempotent, re-runnable). Use when the UI depends on server-rendered or computed fields that are impractical to fake.

### Non-negotiables for every tier
1. **Scenario catalogue** in `src/fixtures/scenarios/README.md`: `empty`, `sparse`, `dense`, `worst-case`, `error-partial`, `offline`, `role-viewer`, `role-admin` — plus one per dense surface (`dense-thread`, `dense-review`, `dense-feed`).
2. **Deterministic**: seeded RNG, fixed timestamps (relative to a frozen `now`), fixed avatars. Screenshots must be diffable run-to-run.
3. **Interactive**: the fixture answers writes, not only reads. A composer that can't send is not a tested composer.
4. **One switch**: a single query param / env var turns it on; the harness capture script sets it automatically.
5. **Checked in**: the fixture layer ships with the overhaul PR and becomes the permanent visual-testing substrate (Storybook-free, route-level).

## 3. Usability Probes (run on every surface, every viewport — these replace "0 overflows")

Mechanical overflow/contrast/44px checks stay, but each ticket **also** asserts task-level probes in the headless browser, on `dense` and `worst-case` scenarios, at `320 / 390 / 669×951 (Duo portrait) / 951×669 (Duo landscape) / 768 / 1440`, light + dark:

| Probe | Assertion |
|---|---|
| **Primary action reachable** | The surface's main control (composer, "New", "Approve") is within the viewport **without scrolling** and not occluded by fixed bars (`elementFromPoint` at its center returns the control). |
| **Chrome budget** | Fixed/sticky chrome (headers + bars + toolbars) ≤ 30% of viewport height on phones, ≤ 20% on desktop. |
| **Can complete the job** | Type into composer → send → message appears → streamed reply arrives. Open each dock/drawer tab → content visible → close. Filter → count changes → clear. |
| **Keyboard path** | Tab order reaches the primary action in ≤ 6 tabs from page load; every ledger shortcut fires. |
| **Focus visible & unobscured** | Focused element's rect is fully inside the viewport minus fixed chrome (WCAG 2.4.11). |
| **Content density** | Visible message/row count at 390×852 ≥ the baseline's count (the overhaul must not show *less*). |
| **Back/scroll** | Navigate away and Back → scroll position and open dock restored. |

A failed probe is a **P0** on that ticket. Screenshots from a failed probe still go into the journal, labeled `FAIL`, so the user sees it.

## 4. What to add to the harness

- `design-journal/capture.mjs` gains `--scenario <name>` and runs every probe, writing `report.json` with per-probe pass/fail per viewport.
- `DESIGN_CONTRACTS.md` → *Verification Environment* names the fixture tier, the switch, and the scenario per ticket.
- Ticket template → `Scenario:` line and probes in Exit Criteria (see `design-harness.md`).
