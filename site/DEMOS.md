# Building a live demo

Every scenario in `research/scenarios/*.json` gets a live, interactive **Bad** and **Good** mock.
The site auto-discovers demos; no registration needed.

## File contract

```
site/src/demos/<category>/<scenario-id>.tsx      // one file per scenario, filename == scenario id
site/src/demos/<category>/<scenario-id>.css      // optional, imported by the .tsx
```

```tsx
import "./<scenario-id>.css";
import { Icon } from "../kit/Icon";
import { Avatar, AppShell, IOSNav, IOSTabBar, Sheet, Note, useToast, StatusDot } from "../kit/primitives";
import { PEOPLE, ISSUES, PROJECTS, WORKSPACES, ME, person } from "../kit/data";
import type { DemoModule } from "../registry";

export function Bad() { ... }
export function Good() { ... }
export const meta: DemoModule["meta"] = { hint: "Hover Projects, then move diagonally to Billing v2.", height: 460 };
```

- `meta.hint` (strongly recommended): one short imperative sentence telling the visitor what to try so the difference is felt.
- `meta.height`: browser frames only, 360–560 (default 440).
- `meta.frame`: override frame — `"browser" | "iphone" | "android" | "phone-web"`. Default comes from platform: desktop/all → browser, ios → iphone, android → android, mobile-web → phone-web.
  For `platform: "all"` scenarios, pick whichever frame best shows the problem.

## The canvas

| Frame | Content box (CSS px) | Notes |
|---|---|---|
| browser | 520–1000 wide × `meta.height` | Width varies: side-by-side at ~560px, stacked up to ~1000px. Must look right at 520px. |
| iphone | 278 × 598 | Root gets `.dk.dk-ios`. Status bar overlays top 47px (`var(--safe-top)`), home indicator bottom 34px (`var(--safe-bottom)`). Pad content accordingly. |
| android | 278 × 598 | Root gets `.dk.dk-android`. Status bar 28px, nav gesture 16px. |
| phone-web | 278 × ~473 | Mobile Safari: status bar and URL bar are drawn by the frame; your content box is just the page viewport. |

Your component renders inside a `.dk` element that is `position: relative; overflow: hidden; height: 100%`.
Make your root `height: 100%` and lay out inside it.

## Rules

1. **Stay in the frame.** Overlays (menus, dialogs, sheets, toasts) use `position: absolute` relative to the demo, never `position: fixed`, never portals, never `window.alert/confirm/prompt`.
2. **Keyboard:** attach handlers to your root element (`tabIndex={-1}` + `onKeyDown`) or check `rootRef.current.contains(document.activeElement)` before acting on window events. The site ignores its own shortcuts while focus is inside `.dk`.
3. **Clean up** timers / listeners in effects. Demos remount on Reset.
4. **The bad version must be realistically bad** — the kind of thing real products ship — not a cartoon. It must be interactive so the visitor *experiences* the failure (menu closes on diagonal, error appears too early, data jumps…). When the failure happens, a brief `<Note tone="bad">` can name it ("Menu closed: the pointer left the hover zone for 1 frame"). Use sparingly; the experience teaches.
5. **The good version must be genuinely excellent** — the polish of Linear / Stripe / Apple. Real hover, press (`:active` scale .97), focus-visible, loading, empty and error states where relevant. Correct ARIA roles. A `<Note tone="good">` may highlight the key moment.
6. Use the shared product **Relay** (a multi-user project tracker for workspace "Halcyon Labs"): `PEOPLE`, `ISSUES`, `PROJECTS`, `WORKSPACES`, `ME` (Mina Park, Admin). Same names everywhere.
7. Styling: use the kit classes in `src/demos/kit/kit.css` (`dk-btn`, `dk-btn--primary`, `dk-input`, `dk-menu`, `dk-menu__item`, `dk-table`, `dk-dialog`, `dk-backdrop`, `dk-badge`, `dk-card`, `dk-navitem`, `ios-*`, `md-*` …). Read that file first. Put demo-specific CSS in `<scenario-id>.css`, every class prefixed with a short unique prefix (e.g. `.navdd-`), never bare element selectors outside your root class.
8. iOS demos should feel like native iOS (SF system font, 17px body, 44pt targets, blue `#007aff` tint, grouped lists, action sheets). Android demos follow Material 3 (bottom sheets, snackbars, 48dp targets). Mobile-web demos look like a responsive web app in Safari.
9. Motion: animate only `transform`/`opacity`, ease-out `cubic-bezier(0.23,1,0.32,1)`, 150–300ms. No animation on keyboard-driven, high-frequency actions (palettes). Never `transition: all`.
10. No new npm dependencies. TypeScript strict; no `any` unless unavoidable.
11. Verify with `cd site && npx tsc -b` (must pass with zero errors). Do not start a dev server or run `vite build`.
12. **Look at your work.** A dev server usually runs at http://127.0.0.1:5288. Dump high-res screenshots of your demos with
    `node scripts/shots.mjs --ids <id1>,<id2> --no-pages --no-sheets` (or `--category <slug>`), then open the PNGs in
    `site/screenshots/<desktop|mobile>/<category>/<id>.png` with your image-reading tool and fix what looks wrong.
    Each plate is also viewable live at `http://127.0.0.1:5288/#/capture/<id>`. If the server or Chrome isn't reachable, say so in your report.
13. Kit gotchas: kit resets are `:where(.dk) …` (zero specificity) so your classes win; headings inside `.dk` are reset to the
    product font. Scope every selector under your own root class.
14. **Motion demos: film them.** Stills freeze all animation. To see motion, record a filmstrip of both panes after a click or hover:
    `node scripts/shots.mjs --filmstrip <id> --act "<css selector inside each pane>" --frames 10 --every 60 [--slowmo 4] [--hover] [--reduced]`
    → `site/screenshots/filmstrips/<id>.png`. `--slowmo` slows CSS/WAAPI animations (not rAF-driven springs; for those, give your
    demo its own slow-mo control). `--reduced` emulates `prefers-reduced-motion: reduce`. Real capture cadence is ~100ms/frame,
    so use `--slowmo 4` to see a 250ms transition in detail. `#/capture/<id>?motion=1` is the live, unfrozen plate.
15. **Layout stability.** Text that changes in place must not change layout in the Good version: reserve the longest state
    (stack variants in one grid cell), use `tabular-nums` for counters. See research/10-site-design-brief.md addendum.
