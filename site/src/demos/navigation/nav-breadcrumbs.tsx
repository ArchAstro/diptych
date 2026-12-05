import "./nav-breadcrumbs.css";
import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { Icon } from "../kit/Icon";
import { Avatar, Note } from "../kit/primitives";
import type { DemoModule } from "../registry";

/* ── viewport toggle (shared) ──────────────────────────────── */

type Vp = "desktop" | "phone";

function Viewport({ vp, setVp, children }: { vp: Vp; setVp: (v: Vp) => void; children: ReactNode }) {
  return (
    <div className={`nbc-root nbc-vp--${vp}`}>
      <div className="nbc-vpbar" role="radiogroup" aria-label="Viewport">
        {(["desktop", "phone"] as Vp[]).map((v) => (
          <button key={v} role="radio" aria-checked={vp === v} className="nbc-vpbtn" onClick={() => setVp(v)}>
            <Icon name={v === "desktop" ? "grid" : "file"} size={12} /> {v === "desktop" ? "Desktop" : "Phone"}
          </button>
        ))}
      </div>
      <div className="nbc-stage">
        <div className="nbc-page">{children}</div>
      </div>
    </div>
  );
}

function AppHead() {
  return (
    <header className="nbc-head">
      <span className="nbc-mark" /> <b>Relay</b>
      <span className="dk-grow" />
      <Avatar id="mina" size={22} />
    </header>
  );
}

const DOC_TEXT = (
  <>
    <p>Narrative for the Q3 website relaunch: who it’s for, what changes, and how we’ll measure it.</p>
    <p className="dk-muted">Owner: Ada Okafor · Last edited 2h ago</p>
  </>
);

/* ── BAD: session-history trail ────────────────────────────── */

type BadPage = "home" | "search" | "doc" | "404";
interface Crumb {
  label: string;
  to: BadPage;
}

const BAD_START: Crumb[] = [
  { label: "Home", to: "home" },
  { label: "Search results", to: "search" },
  { label: "Q3 Plan", to: "doc" },
  { label: "Home", to: "home" },
  { label: "Marketing", to: "404" },
  { label: "Q3 Plan", to: "doc" },
];

export function Bad() {
  const [vp, setVp] = useState<Vp>("desktop");
  const [trail, setTrail] = useState(BAD_START);
  const [note, setNote] = useState<string | null>(null);
  const noteT = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(noteT.current), []);
  const flag = (m: string) => {
    setNote(m);
    window.clearTimeout(noteT.current);
    noteT.current = window.setTimeout(() => setNote(null), 3200);
  };

  const page = trail[trail.length - 1].to;
  const visit = (c: Crumb) => {
    setTrail((t) => [...t, c]);
    if (c.to === "404") flag("“Marketing” is a label, not a page — the link 404s.");
    else if (trail.length >= 7) flag("The trail records your clicks, not where this page lives.");
  };

  return (
    <Viewport vp={vp} setVp={setVp}>
      <AppHead />
      <nav className="nbc-badtrail" aria-label="Breadcrumb">
        {trail.map((c, i) => (
          <span key={i}>
            <a
              href="#"
              onClick={(e) => {
                e.preventDefault();
                if (i === trail.length - 1) return; // current page: a link that does nothing
                visit(c);
              }}
            >
              {c.label}
            </a>
            {i < trail.length - 1 && <span className="nbc-badsep"> &gt; </span>}
          </span>
        ))}
      </nav>
      <main className="nbc-body">
        {page === "doc" && (
          <>
            <h2>Q3 Plan</h2>
            {DOC_TEXT}
          </>
        )}
        {page === "home" && (
          <>
            <h2>Home</h2>
            <div className="nbc-list">
              <button className="nbc-row" onClick={() => visit({ label: "Q3 Plan", to: "doc" })}>
                <Icon name="file" size={15} /> Q3 Plan
              </button>
              <button className="nbc-row" onClick={() => visit({ label: "Search results", to: "search" })}>
                <Icon name="search" size={15} /> Search “plan”
              </button>
            </div>
          </>
        )}
        {page === "search" && (
          <>
            <h2>Search results for “plan”</h2>
            <div className="nbc-list">
              <button className="nbc-row" onClick={() => visit({ label: "Q3 Plan", to: "doc" })}>
                <Icon name="file" size={15} /> Q3 Plan
              </button>
              <button className="nbc-row" onClick={() => visit({ label: "Marketing", to: "404" })}>
                <Icon name="folder" size={15} /> Marketing
              </button>
            </div>
          </>
        )}
        {page === "404" && (
          <div className="nbc-404">
            <div className="nbc-404__code">404</div>
            <p>This page could not be found.</p>
          </div>
        )}
      </main>
      {note && <Note tone="bad">{note}</Note>}
    </Viewport>
  );
}

/* ── GOOD: hierarchy crumbs, middle collapse, sibling pickers ─ */

interface TNode {
  id: string;
  name: string;
  kind: "org" | "team" | "project" | "folder" | "doc";
  children?: TNode[];
}

const docs = (prefix: string, names: string[]): TNode[] => names.map((n, i) => ({ id: `${prefix}-d${i}`, name: n, kind: "doc" }));

const TREE: TNode = {
  id: "org",
  name: "Halcyon Labs",
  kind: "org",
  children: [
    {
      id: "mkt",
      name: "Marketing",
      kind: "team",
      children: [
        {
          id: "web",
          name: "Website relaunch",
          kind: "project",
          children: [
            {
              id: "assets",
              name: "Launch assets & press",
              kind: "folder",
              children: [
                { id: "q3", name: "Q3 Plan — launch narrative", kind: "doc" },
                ...docs("assets", ["Press release draft", "Launch checklist"]),
              ],
            },
            { id: "research", name: "Research", kind: "folder", children: docs("research", ["Interview notes", "Competitor teardown"]) },
            { id: "copy", name: "Copy drafts", kind: "folder", children: docs("copy", ["Homepage hero", "Pricing page"]) },
          ],
        },
        { id: "brand", name: "Brand refresh", kind: "project", children: docs("brand", ["Brand guidelines", "Logo explorations"]) },
        { id: "atlas", name: "Atlas launch", kind: "project", children: docs("atlas", ["Launch page hero copy", "Press kit download page"]) },
      ],
    },
    {
      id: "eng",
      name: "Engineering",
      kind: "team",
      children: [
        { id: "billing", name: "Billing v2", kind: "project", children: docs("billing", ["Proration spec", "Dunning emails"]) },
        { id: "infra", name: "Infra hardening", kind: "project", children: docs("infra", ["SSO rollout", "Rate limits"]) },
      ],
    },
    { id: "design", name: "Design", kind: "team", children: [{ id: "mobile", name: "Mobile onboarding", kind: "project", children: docs("mobile", ["Checklist flows"]) }] },
  ],
};

function pathTo(id: string, n: TNode = TREE, acc: TNode[] = []): TNode[] | null {
  const here = [...acc, n];
  if (n.id === id) return here;
  for (const c of n.children ?? []) {
    const r = pathTo(id, c, here);
    if (r) return r;
  }
  return null;
}

const KIND_ICON: Record<TNode["kind"], string> = { org: "home", team: "users", project: "layers", folder: "folder", doc: "file" };

/** Small accessible popup menu used by "…" and the sibling ▾ pickers. */
function CrumbMenu({
  label,
  trigger,
  items,
  currentId,
  onPick,
  className,
}: {
  label: string;
  trigger: ReactNode;
  items: TNode[];
  currentId?: string;
  onPick: (id: string) => void;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const wrap = useRef<HTMLSpanElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  const show = (i: number) => {
    setOpen(true);
    setActive(i);
    requestAnimationFrame(() => refs.current[i]?.focus());
  };
  const onKey = (e: KeyboardEvent) => {
    const n = items.length;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      const i = open ? (active + 1) % n : 0;
      show(i);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      show(open ? (active - 1 + n) % n : n - 1);
    } else if (e.key === "Home" && open) {
      e.preventDefault();
      show(0);
    } else if (e.key === "End" && open) {
      e.preventDefault();
      show(n - 1);
    } else if (e.key === "Escape" && open) {
      e.preventDefault();
      e.stopPropagation();
      setOpen(false);
      btn.current?.focus();
    } else if (e.key === "Tab") setOpen(false);
  };

  return (
    <span className={`nbc-mwrap ${className ?? ""}`} ref={wrap} onKeyDown={onKey}>
      <button
        ref={btn}
        className="nbc-mbtn"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={label}
        title={label}
        onClick={() => (open ? setOpen(false) : show(Math.max(0, items.findIndex((i) => i.id === currentId))))}
      >
        {trigger}
      </button>
      {open && (
        <div className="dk-menu nbc-menu" role="menu" aria-label={label}>
          {items.map((it, i) => (
            <button
              key={it.id}
              ref={(el) => {
                refs.current[i] = el;
              }}
              role="menuitem"
              tabIndex={-1}
              className="dk-menu__item"
              data-active={active === i}
              aria-current={it.id === currentId ? "page" : undefined}
              onPointerEnter={() => setActive(i)}
              onClick={() => {
                setOpen(false);
                onPick(it.id);
              }}
            >
              <Icon name={KIND_ICON[it.kind]} size={14} />
              <span className="dk-grow dk-truncate">{it.name}</span>
              {it.id === currentId && <Icon name="check" size={14} className="nbc-check" />}
            </button>
          ))}
        </div>
      )}
    </span>
  );
}

const ELLIPSIS_W = 44;

export function Good() {
  const [vp, setVp] = useState<Vp>("desktop");
  const [cur, setCur] = useState("q3");
  const [hidden, setHidden] = useState<number[]>([]);
  const [note, setNote] = useState<string | null>(null);
  const noteT = useRef<number | undefined>(undefined);
  const barRef = useRef<HTMLDivElement>(null);
  const measureRefs = useRef<(HTMLSpanElement | null)[]>([]);
  useEffect(() => () => window.clearTimeout(noteT.current), []);

  const path = pathTo(cur)!;
  const node = path[path.length - 1];
  const parent = path[path.length - 2];

  const go = (id: string, why?: string) => {
    setCur(id);
    if (why) {
      setNote(why);
      window.clearTimeout(noteT.current);
      noteT.current = window.setTimeout(() => setNote(null), 2600);
    }
  };

  // Collapse the middle of the trail when it doesn't fit, keeping root + current context.
  useLayoutEffect(() => {
    const bar = barRef.current;
    if (!bar) return;
    const compute = () => {
      const avail = bar.clientWidth;
      const widths = path.map((_, i) => measureRefs.current[i]?.offsetWidth ?? 0);
      const total = widths.reduce((a, b) => a + b, 0);
      if (total <= avail) return setHidden([]);
      const h: number[] = [];
      let w = total + ELLIPSIS_W;
      // Hide from just after the root toward the current page; the parent goes last.
      for (let i = 1; i < path.length - 1 && w > avail; i++) {
        h.push(i);
        w -= widths[i];
      }
      setHidden(h);
    };
    compute();
    const ro = new ResizeObserver(compute);
    ro.observe(bar);
    return () => ro.disconnect();
  }, [cur, vp, path.length]);

  const crumbInner = (n: TNode, i: number, measuring = false) => {
    const isCur = i === path.length - 1;
    const parentNode = path[i - 1];
    const siblings = parentNode?.children ?? [];
    return (
      <>
        {isCur ? (
          <span className="nbc-cur" aria-current="page">
            {n.name}
          </span>
        ) : (
          <a
            href="#"
            className="nbc-link"
            tabIndex={measuring ? -1 : undefined}
            onClick={(e) => {
              e.preventDefault();
              go(n.id);
            }}
          >
            {n.name}
          </a>
        )}
        {siblings.length > 1 &&
          (measuring ? (
            <span className="nbc-mbtn nbc-mbtn--ghost">
              <Icon name="chevron-down" size={12} />
            </span>
          ) : (
            <CrumbMenu
              label={`Switch ${n.kind}: ${siblings.length} in ${parentNode.name}`}
              trigger={<Icon name="chevron-down" size={12} />}
              items={siblings}
              currentId={n.id}
              onPick={(id) => go(id, id !== n.id ? `Jumped sideways to a sibling ${n.kind} — no trip up and back down.` : undefined)}
            />
          ))}
      </>
    );
  };

  const Sep = () => (
    <span className="nbc-sep" aria-hidden>
      <Icon name="chevron-right" size={12} />
    </span>
  );

  return (
    <Viewport vp={vp} setVp={setVp}>
      <AppHead />
      {vp === "phone" ? (
        parent ? (
          <nav className="nbc-mback" aria-label="Breadcrumb">
            <a
              href="#"
              onClick={(e) => {
                e.preventDefault();
                go(parent.id);
              }}
            >
              <Icon name="chevron-left" size={18} stroke={2} />
              <span className="dk-truncate">{parent.name}</span>
            </a>
          </nav>
        ) : (
          <div className="nbc-mback nbc-mback--empty" />
        )
      ) : (
        <nav className="nbc-trail" aria-label="Breadcrumb" ref={barRef}>
          {/* hidden measurer */}
          <div className="nbc-measure" aria-hidden>
            {path.map((n, i) => (
              <span
                key={n.id}
                className="nbc-crumb"
                ref={(el) => {
                  measureRefs.current[i] = el;
                }}
              >
                {i > 0 && <Sep />}
                {crumbInner(n, i, true)}
              </span>
            ))}
          </div>
          <ol className="nbc-ol">
            {path.map((n, i) => {
              if (hidden.includes(i)) {
                if (i !== hidden[0]) return null;
                return (
                  <li key="ellipsis" className="nbc-crumb">
                    <Sep />
                    <CrumbMenu
                      label={`Show ${hidden.length} hidden level${hidden.length > 1 ? "s" : ""}`}
                      trigger={<Icon name="more-h" size={16} stroke={2.2} />}
                      className="nbc-ellipsis"
                      items={hidden.map((h) => path[h])}
                      onPick={(id) => go(id)}
                    />
                  </li>
                );
              }
              return (
                <li key={n.id} className="nbc-crumb">
                  {i > 0 && <Sep />}
                  {crumbInner(n, i)}
                </li>
              );
            })}
          </ol>
        </nav>
      )}
      <main className="nbc-body" key={cur}>
        <h2 className="nbc-title">
          <Icon name={KIND_ICON[node.kind]} size={18} className="nbc-titleicon" />
          {node.name}
        </h2>
        {node.kind === "doc" ? (
          DOC_TEXT
        ) : (
          <div className="nbc-list">
            {(node.children ?? []).map((c) => (
              <button key={c.id} className="nbc-row nbc-row--good" onClick={() => go(c.id)}>
                <Icon name={KIND_ICON[c.kind]} size={15} />
                <span className="dk-grow dk-truncate">{c.name}</span>
                <Icon name="chevron-right" size={14} className="nbc-rowchev" />
              </button>
            ))}
          </div>
        )}
      </main>
      {note && <Note tone="good">{note}</Note>}
    </Viewport>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Click “Marketing” in each trail, then use a crumb’s ▾ to jump to a sibling. Switch to Phone to compare.",
  height: 440,
};
