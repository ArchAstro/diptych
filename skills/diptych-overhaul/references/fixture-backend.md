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
6. **Never in the production bundle.** The switch must be dead code in a production build: load the fixture module through a dynamic `import()` behind a build-time flag (`import.meta.env.DEV`, `process.env.NODE_ENV !== "production"`, or a dedicated `VITE_FIXTURE` build), never an unconditional import in the app entry. A `?fixture=` param that works in production lets any visitor swap the real API for fake data. **Prove it**: build for production, then confirm the scenario names do not appear in the output (`grep -r "dense-thread" dist/` returns nothing) and that `?fixture=dense` changes nothing. Record the result in the `00-fixtures` close.
7. **Neutral identities.** Fixture users, orgs and emails are invented (`Ada Example`, `ada@example.test`). Never the real name, handle or email of the user or a teammate.
8. **Fixtures parse through the app's own schemas.** One unit test loads every scenario and runs each response through the validators the client uses (zod, io-ts, generated types). When the base branch changes an API shape, that test fails; without it the fixture renders a raw validation error into a screenshot after the next merge.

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

| **No overlap** | No two interactive elements' rects intersect (unless one contains the other), and no interactive element's center is covered by another element. Run it on every header, toolbar and message row. Overflow checks do not catch this: a button drawn on top of its neighbor has zero horizontal overflow. |
| **Nav collision** | No two children of a header/nav overlap, and no nav label or title is clipped below a readable minimum (`scrollWidth > clientWidth` with fewer than ~12 visible characters is a FAIL). |

Also capture at `1024×768` and `1280×800`: crowded top bars fail between tablet and wide desktop, where the base viewport set has no sample.

### A probe must be able to fail
The first probes written for this skill included one hard-coded to `pass: true` and a "primary action" selector that matched the first link on the page. They reported 120/120 PASS while the mobile header had one button drawn over another and CI later found four shell regressions.
1. Use `diptych-review/scripts/probes.mjs` (the sibling skill; shared with reviews) as the implementation; do not re-derive the probes from this table.
2. Each route declares its **own** `primary:` selector and `job:` steps in `probes.config.json` (kept beside `DESIGN_CONTRACTS.md`). A generic `button, a[href]` fallback is invalid.
3. **Chrome budget** sums every `position: fixed | sticky` element found in the DOM, not a hand-written list of selectors, so new chrome added by the overhaul is counted.
4. **Content density** compares against the baseline's `report.json` and fails below it. It is never a constant.
5. **Mutation check, once per probe**: run it against a deliberately broken state (hide the primary control, add a 400px fixed header, absolutely position one button over another) and confirm it reports FAIL. Log the mutation results in the journal. A probe that has never failed is not evidence.
6. `can_complete_job` runs at every viewport, not only the largest and smallest.

A failed probe is a **P0** on that ticket. Screenshots from a failed probe still go into the journal, labeled `FAIL`, so the user sees it.

## 4. What to add to the harness

- Capture with `diptych-review/scripts/capture.mjs --config design-harness/capture.config.json --out design-journal/shots/<ticket>`: one route entry per surface and scenario, each with its own `primary` selector. It writes `report.json` (probes per route, viewport and theme, plus the commit SHA), takes `--baseline <report.json>` to separate new failures from old ones, and `--lens` for component crops. Phone widths run with touch emulation. Add routes to the config rather than writing one-off `node -e` browser scripts for each question; a job-specific step (type → send → reply) goes in a small script that imports `runProbes`.
- `DESIGN_CONTRACTS.md` → *Verification Environment* names the fixture tier, the switch, and the scenario per ticket.
- Ticket template → `Scenario:` line and probes in Exit Criteria (see `design-harness.md`).
