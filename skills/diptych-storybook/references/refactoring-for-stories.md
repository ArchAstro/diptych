# Refactoring So Components Can Be Included

A component that cannot render in a story is coupled to something it should not own. Each block has a standard seam. Apply the **smallest** one that removes the block, keep behavior identical, and commit each refactor separately from the stories it enables.

## Rules for the refactor
1. **Green before, green after.** Run the app's existing tests and typecheck before touching the file and after. If the component has no tests, write the story for its current behavior first where possible (through a decorator or network mock), then refactor under it.
2. **One seam per commit**, named for what it enables (`refactor(ThreadView): split view from data so states can be rendered`).
3. **No behavior or visual change.** The app renders the same DOM. If you find a bug, log it; fix it in a separate commit.
4. **Do not widen the public API for the story's sake.** Prefer a provider or boundary mock over adding test-only props. A prop that exists only so a story can force a state (`__forceLoading`) is a smell; a view component that takes `status` as a real prop is a design.
5. **Prefer mocking at the boundary over rewriting.** If a network mock plus a decorator makes the component render in every state, do that first; refactor only when states are unreachable or the file is too tangled to control.

## Block → seam

| Blocked by | Seam | Result |
|---|---|---|
| **Fetches its own data** (`useQuery`, `fetch` in an effect) | **Container / view split**: `ThingContainer` fetches and passes `{ status, data, error, onRetry }` to a pure `ThingView`. | Every data state is a prop value. Stories target the view; one container story proves the wiring with a mocked network. |
| **Network calls deep in the tree** | **Mock at the network boundary** (request-interception mock handlers per story), or inject the API client through context. | Real component, real hooks, fake responses: loading by delaying, error by status code. |
| **Reads a global store** | **Provider per story** with a preloaded store, or select-and-pass-props at the container. | State is set per story, not shared across stories. |
| **Needs the router** (links, params, navigation) | **Router decorator** with an in-memory history and the route's params; assert navigation by the resulting location. | Deep-link states become stories. |
| **Needs auth / current user / role / flags** | **Context provider decorator** fed by args (`role: "viewer"`). If auth is read from a module singleton, move it behind a context or hook first. | Role permutations are a toolbar switch or an arg. |
| **Needs theme / i18n / density** | **Global decorators** in preview, driven by toolbar globals. | Every story runs in every theme and locale for free. |
| **Uses `Date.now()`, timers, randomness, generated ids** | **Inject a clock / seed**, or pin time in the story's setup. | Deterministic snapshots; "5 minutes ago" stops changing. |
| **Uses browser APIs** (`IntersectionObserver`, `matchMedia`, clipboard, geolocation, media devices) | **Thin adapter module** the component imports, mocked per story; or a hook that takes the dependency. | States that depend on the API (offline, permission denied) become reachable. |
| **Renders into a portal / needs a layout parent** | **Decorator providing the portal root and a sized container**; include the trigger in the story. | Overlays and container-queried components render where they do in the app. |
| **Subscribes to a socket / stream** | **Injectable transport** with a scripted fake that emits events on a schedule. | Streaming, reconnecting and out-of-order arrival are stories. |
| **Side effects at import** (analytics init, global CSS resets, env reads) | Move to an explicit init called by the app entry; components import nothing that executes. | The file can be imported by a story at all. |
| **One 900-line file doing everything** | **Extract by state boundary**: each visually distinct region with its own states becomes a component with props. Start with the region that has the most conditionals. | Regions get their own matrices; the parent story composes them. |
| **Styles depend on an ancestor selector** (`.page .card`) | Make the component own its styles (scoped class, variant prop, container query). | It looks the same in a story as on the page. |
| **Server-only component** (RSC, server data loader) | Split the server data loading from a client/pure presentational child; story the child; follow the framework's Storybook guidance for server components. | Presentational states covered; loader tested separately. |

## Container / view split, in miniature
Before: one component fetches, branches on loading/error, and renders rows.
After:
- `InvoiceTableView({ status, invoices, error, onRetry, onSelect })`: pure, exhaustively storied (`Loading`, `Empty`, `FilteredToZero`, `Error`, `ManyRows`, `LongCustomerName`).
- `InvoiceTable()`: 15 lines; calls the data hook, maps to view props. One story with a mocked network proving the mapping, including the error path.
Model the status as a **discriminated union** (`{ status: "loading" } | { status: "error", error } | { status: "ready", invoices }`) so impossible states cannot be expressed and the matrix is the union's cases.

## Shared fixtures
- One module per domain object (`fixtures/invoice.ts`) exporting **builders** with overrides (`invoice({ status: "overdue" })`) and named sets (`dense`, `worstCase`).
- Stories, unit tests, and any app-level fixture backend import the same builders. If an app-level fixture layer exists (for example from `diptych-overhaul`, or the fixtures a screenshot or e2e harness renders pages with), stories reuse its scenario data rather than inventing a second copy. Page stories in particular start from those fixtures.
- Deterministic: seeded ids, dates relative to one frozen `now`. Invented identities only.

## When not to refactor
- The seam would change public behavior or a contract other teams depend on: story the component through boundary mocks and record the debt in the ledger.
- Generated or vendored components: story their usage, not their internals.
- A component scheduled for deletion: skip, and say so.

## Order of attack
1. Global decorators (theme, i18n, router, auth) once: unblocks most composites and many containers at no per-component cost.
2. Network mocking once: unblocks the rest of the containers without code changes.
3. Container/view splits for the most-used and densest components.
4. Clock, randomness, browser-API adapters as stories demand them.
5. Large-file extraction last, where the matrix cannot be reached any other way.
