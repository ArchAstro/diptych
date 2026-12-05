import "./data-pagination.css";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent as RKeyboardEvent } from "react";
import { Icon } from "../kit/Icon";
import { Avatar, Note, useToast } from "../kit/primitives";
import { PEOPLE, person } from "../kit/data";
import type { DemoModule } from "../registry";

/* ── deterministic 18,400 audit events ──────────────────────────────── */

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const TYPES = [
  "user.login", "user.login", "user.login", "issue.deleted", "member.invited", "role.changed",
  "api_token.created", "sso.updated", "export.started", "billing.plan_changed", "project.archived",
] as const;
type EvType = (typeof TYPES)[number];
const TYPE_LIST = [...new Set(TYPES)] as EvType[];
interface Ev {
  n: number;
  t: number;
  actor: string; // person id or "system"
  type: EvType;
  target: string;
  ip: string;
}
const NOW = Date.UTC(2026, 11, 5, 16, 42, 13);
const TOTAL = 18400;

const EVENTS: Ev[] = (() => {
  const r = mulberry32(18400);
  const out: Ev[] = [];
  let t = NOW;
  for (let i = 0; i < TOTAL; i++) {
    t -= Math.floor(r() * r() * 1500 + 20) * 1000;
    const type = TYPES[Math.floor(r() * TYPES.length)];
    const actor = type === "export.started" && r() < 0.5 ? "system" : r() < 0.08 ? "system" : PEOPLE[Math.floor(r() * PEOPLE.length)].id;
    const p = PEOPLE[Math.floor(r() * PEOPLE.length)];
    const target =
      type === "user.login" ? (r() < 0.7 ? "Web · Chrome 131" : "iOS app 4.2") :
      type === "issue.deleted" ? `REL-${Math.floor(r() * 900 + 100)}` :
      type === "member.invited" ? `${["kai", "rosa", "elif", "joon", "maya"][Math.floor(r() * 5)]}@halcyon.test` :
      type === "role.changed" ? `${p.name} → ${r() < 0.5 ? "Admin" : "Member"}` :
      type === "api_token.created" ? `token “${["ci-deploy", "zapier", "metrics", "backup"][Math.floor(r() * 4)]}”` :
      type === "sso.updated" ? "SAML configuration" :
      type === "export.started" ? "Issues CSV" :
      type === "billing.plan_changed" ? "Team → Business" : `Project “${["Atlas launch", "Billing v2", "Mobile onboarding"][Math.floor(r() * 3)]}”`;
    out.push({
      n: i,
      t,
      actor,
      type,
      target,
      ip: actor === "system" ? "—" : `10.${Math.floor(r() * 30)}.${Math.floor(r() * 255)}.${Math.floor(r() * 255)}`,
    });
  }
  return out;
})();

const actorName = (a: string) => (a === "system" ? "System" : person(a).name);
const fmtTime = (t: number) =>
  new Date(t).toLocaleString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false, timeZone: "UTC" }) + " UTC";
const n = (x: number) => x.toLocaleString("en-US");

function ActorCell({ a }: { a: string }) {
  return (
    <span className="dpg-actor">
      {a === "system" ? <span className="dpg-sys"><Icon name="settings" size={12} /></span> : <Avatar id={a} size={18} />}
      <span className="dk-truncate">{actorName(a)}</span>
    </span>
  );
}

/* ── Bad: infinite scroll, no landmarks ─────────────────────────────── */

export function Bad() {
  const [loaded, setLoaded] = useState(50);
  const [loading, setLoading] = useState(false);
  const [detail, setDetail] = useState<Ev | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const lastPos = useRef(0);
  const scrollRef = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  const onScroll = () => {
    const el = scrollRef.current;
    if (!el || loading) return;
    if (el.scrollHeight - el.scrollTop - el.clientHeight < 420) {
      setLoading(true);
      timers.current.push(
        window.setTimeout(() => {
          setLoaded((l) => l + 50);
          setLoading(false);
        }, 650),
      );
    }
  };

  if (detail) {
    return (
      <div className="dpg-root dpg-bad">
        <div className="dpg-bad__head">
          <button
            className="dpg-bad__back"
            onClick={() => {
              const was = lastPos.current;
              setDetail(null);
              setLoaded(50);
              if (was > 20) {
                setNote(`Back reset the list to the top. You were ${was} events down; scroll to find your place again.`);
                timers.current.push(window.setTimeout(() => setNote(null), 3800));
              }
            }}
          >
            <Icon name="arrow-left" size={15} /> Back
          </button>
        </div>
        <div className="dpg-bad__detail">
          <h3>{detail.type}</h3>
          <dl>
            <dt>Time</dt>
            <dd>{fmtTime(detail.t)}</dd>
            <dt>Actor</dt>
            <dd>{actorName(detail.actor)}</dd>
            <dt>Target</dt>
            <dd>{detail.target}</dd>
            <dt>IP</dt>
            <dd>{detail.ip}</dd>
          </dl>
        </div>
      </div>
    );
  }

  return (
    <div className="dpg-root dpg-bad">
      <div className="dpg-bad__head">
        <b>Audit log</b>
      </div>
      <div className="dpg-bad__scroll" ref={scrollRef} onScroll={onScroll}>
        {EVENTS.slice(0, loaded).map((e, i) => (
          <button
            key={e.n}
            className="dpg-bad__row"
            onClick={() => {
              lastPos.current = i;
              setDetail(e);
            }}
          >
            <span className="dpg-bad__type">{e.type}</span>
            <span className="dk-truncate">{actorName(e.actor)} · {e.target}</span>
            <span className="dpg-bad__time">{new Date(e.t).toISOString().slice(5, 16).replace("T", " ")}</span>
          </button>
        ))}
        <div className="dpg-bad__loader">{loading ? <span className="dpg-spin" /> : null}</div>
        <footer className="dpg-bad__footer">
          <button className="dk-btn" onClick={() => setNote("You reached the footer! (Most people never do.)")}>
            <Icon name="download" size={14} /> Export CSV
          </button>
          <span className="dk-faint dk-small">Relay · Halcyon Labs</span>
        </footer>
      </div>
      {note && <Note tone="bad">{note}</Note>}
    </div>
  );
}

/* ── Good: filter-first, paginated, URL-addressable ─────────────────── */

const RANGES = [
  { id: "1d", label: "Last 24 hours", days: 1 },
  { id: "7d", label: "Last 7 days", days: 7 },
  { id: "30d", label: "Last 30 days", days: 30 },
  { id: "all", label: "All time", days: 0 },
];
const SIZES = [25, 50, 100];
const SIZE_KEY = "diptych.data-pagination.size";

interface Loc {
  page: number;
  range: string;
  actor: string;
  type: string;
  event: number | null;
}
const START: Loc = { page: 1, range: "all", actor: "any", type: "any", event: null };

function readSize() {
  try {
    const v = Number(window.localStorage.getItem(SIZE_KEY));
    if (SIZES.includes(v)) return v;
  } catch {
    /* ignore */
  }
  return 50;
}

function pageList(cur: number, last: number): (number | "…")[] {
  const set = new Set([1, 2, last, cur - 1, cur, cur + 1].filter((p) => p >= 1 && p <= last));
  if (cur <= 3) [3].forEach((p) => p <= last && set.add(p));
  const arr = [...set].sort((a, b) => a - b);
  const out: (number | "…")[] = [];
  arr.forEach((p, i) => {
    if (i && p - arr[i - 1] > 1) out.push("…");
    out.push(p);
  });
  return out;
}

function Dropdown({ label, icon, value, options, onChange }: { label: string; icon: string; value: string; options: { id: string; label: string }[]; onChange: (id: string) => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("pointerdown", onDown);
    return () => window.removeEventListener("pointerdown", onDown);
  }, [open]);
  const cur = options.find((o) => o.id === value)!;
  const isDefault = value === options[0].id;
  return (
    <div className="dpg-dd" ref={ref} onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          e.stopPropagation();
          setOpen(false);
        }
      }}>
      <button className={`dpg-dd__btn${isDefault ? "" : " is-set"}`} aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen(!open)}>
        <Icon name={icon} size={13} />
        <span className="dpg-dd__label">{isDefault ? label : cur.label}</span>
        <Icon name="chevron-down" size={12} />
      </button>
      {open && (
        <div className="dk-menu dpg-dd__menu" role="listbox" aria-label={label}>
          {options.map((o) => (
            <button
              key={o.id}
              role="option"
              aria-selected={o.id === value}
              className="dk-menu__item"
              onClick={() => {
                onChange(o.id);
                setOpen(false);
              }}
            >
              <span className="dk-grow dk-truncate">{o.label}</span>
              {o.id === value && <Icon name="check" size={14} />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function Good() {
  const [size, setSize] = useState(readSize);
  const [hist, setHist] = useState<{ stack: Loc[]; i: number }>({ stack: [START], i: 0 });
  const [goto, setGoto] = useState("");
  const loc = hist.stack[hist.i];
  const scrollRef = useRef<HTMLDivElement>(null);
  const toast = useToast();

  useEffect(() => {
    try {
      window.localStorage.setItem(SIZE_KEY, String(size));
    } catch {
      /* ignore */
    }
  }, [size]);

  const nav = (patch: Partial<Loc>) =>
    setHist(({ stack, i }) => {
      const next = { ...stack[i], ...patch };
      return { stack: [...stack.slice(0, i + 1), next], i: i + 1 };
    });
  const back = () => setHist((h) => ({ ...h, i: Math.max(0, h.i - 1) }));
  const fwd = () => setHist((h) => ({ ...h, i: Math.min(h.stack.length - 1, h.i + 1) }));

  const filtered = useMemo(() => {
    const days = RANGES.find((r) => r.id === loc.range)!.days;
    const since = days ? NOW - days * 864e5 : 0;
    return EVENTS.filter((e) => e.t >= since && (loc.actor === "any" || e.actor === loc.actor) && (loc.type === "any" || e.type === loc.type));
  }, [loc.range, loc.actor, loc.type]);

  const last = Math.max(1, Math.ceil(filtered.length / size));
  const page = Math.min(loc.page, last);
  const rows = filtered.slice((page - 1) * size, page * size);
  const from = filtered.length ? (page - 1) * size + 1 : 0;
  const to = Math.min(filtered.length, page * size);
  const ev = loc.event !== null ? EVENTS[loc.event] : null;

  // New page → top of the table. Opening/closing the side panel never moves the list.
  const pageKey = `${page}|${size}|${loc.range}|${loc.actor}|${loc.type}`;
  useLayoutEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [pageKey]);

  const params = [
    page > 1 ? `page=${page}` : "",
    loc.range !== "all" ? `range=${loc.range}` : "",
    loc.actor !== "any" ? `actor=${loc.actor}` : "",
    loc.type !== "any" ? `type=${loc.type}` : "",
    loc.event !== null ? `event=evt_${(9_000_000 - loc.event).toString(36)}` : "",
  ].filter(Boolean);

  const onKey = (e: RKeyboardEvent) => {
    if (e.key === "Escape" && ev) nav({ event: null });
  };

  const submitGoto = () => {
    const p = parseInt(goto, 10);
    if (Number.isFinite(p)) nav({ page: Math.max(1, Math.min(last, p)), event: null });
    setGoto("");
  };

  return (
    <div className="dpg-root dpg-good" tabIndex={-1} onKeyDown={onKey}>
      <div className="dpg-urlbar">
        <button className="dpg-hist" aria-label="Back" disabled={hist.i === 0} onClick={back}>
          <Icon name="chevron-left" size={14} stroke={2} />
        </button>
        <button className="dpg-hist" aria-label="Forward" disabled={hist.i >= hist.stack.length - 1} onClick={fwd}>
          <Icon name="chevron-right" size={14} stroke={2} />
        </button>
        <span className="dpg-url dk-truncate">
          relay.app/halcyon/settings/audit{params.length ? "?" : ""}
          <span className="dpg-url__q">{params.join("&")}</span>
        </span>
      </div>

      <div className="dpg-toolbar">
        <Dropdown label="Date" icon="calendar" value={loc.range} options={RANGES.map((r) => ({ id: r.id, label: r.label })).reverse()} onChange={(v) => nav({ range: v, page: 1, event: null })} />
        <Dropdown label="Actor" icon="user" value={loc.actor} options={[{ id: "any", label: "Anyone" }, ...PEOPLE.map((p) => ({ id: p.id, label: p.name })), { id: "system", label: "System" }]} onChange={(v) => nav({ actor: v, page: 1, event: null })} />
        <Dropdown label="Event" icon="filter" value={loc.type} options={[{ id: "any", label: "All events" }, ...TYPE_LIST.map((t) => ({ id: t, label: t }))]} onChange={(v) => nav({ type: v, page: 1, event: null })} />
        <div className="dk-grow" />
        <button className="dk-btn dpg-sm" onClick={() => toast.show(`Exporting ${n(filtered.length)} events as CSV…`)}>
          <Icon name="download" size={14} /> <span className="dpg-hide-sm">Export</span> CSV
        </button>
      </div>

      <div className="dpg-body">
        <div className="dpg-scroll" ref={scrollRef}>
          {rows.length ? (
            <table className="dpg-table">
              <thead>
                <tr>
                  <th className="dpg-c-time">Time (UTC)</th>
                  <th className="dpg-c-actor">Actor</th>
                  <th>Event</th>
                  <th className="dpg-hide-sm">Target</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((e) => (
                  <tr key={e.n} className={loc.event === e.n ? "is-open" : undefined} onClick={() => nav({ event: e.n })} tabIndex={0} onKeyDown={(k) => k.key === "Enter" && nav({ event: e.n })}>
                    <td className="dpg-time">{fmtTime(e.t).replace(" UTC", "")}</td>
                    <td><ActorCell a={e.actor} /></td>
                    <td><code className="dpg-code">{e.type}</code></td>
                    <td className="dpg-hide-sm dk-muted">{e.target}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="dpg-empty">
              <b>No events match these filters</b>
              <button className="dk-btn" onClick={() => nav({ range: "all", actor: "any", type: "any", page: 1 })}>
                Clear filters
              </button>
            </div>
          )}
        </div>

        {ev && (
          <aside className="dpg-panel" aria-label="Event details">
            <div className="dpg-panel__head">
              <code className="dpg-code">{ev.type}</code>
              <button className="dpg-panel__x" aria-label="Close details" onClick={() => nav({ event: null })}>
                <Icon name="x" size={15} />
              </button>
            </div>
            <dl className="dpg-panel__dl">
              <dt>Time</dt>
              <dd>{fmtTime(ev.t)}</dd>
              <dt>Actor</dt>
              <dd><ActorCell a={ev.actor} /></dd>
              <dt>Target</dt>
              <dd>{ev.target}</dd>
              <dt>IP</dt>
              <dd className="dk-mono">{ev.ip}</dd>
              <dt>Event ID</dt>
              <dd className="dk-mono">evt_{(9_000_000 - ev.n).toString(36)}</dd>
            </dl>
            <p className="dpg-panel__hint">Close or press Back: you'll still be on page {page}.</p>
          </aside>
        )}
      </div>

      <div className="dpg-foot">
        <span className="dpg-range">
          <b>{n(from)}–{n(to)}</b> of {n(filtered.length)}
        </span>
        <label className="dpg-size">
          <span className="dpg-hide-sm">Rows</span>
          <select
            value={size}
            onChange={(e) => {
              const s = Number(e.target.value);
              const firstRow = (page - 1) * size;
              setSize(s);
              nav({ page: Math.floor(firstRow / s) + 1 });
            }}
            aria-label="Rows per page"
          >
            {SIZES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </label>
        <div className="dk-grow" />
        <nav className="dpg-pages" aria-label="Pagination">
          <button className="dpg-pg" aria-label="Previous page" disabled={page <= 1} onClick={() => nav({ page: page - 1, event: null })}>
            <Icon name="chevron-left" size={14} stroke={2} />
          </button>
          {pageList(page, last).map((p, i) =>
            p === "…" ? (
              <span key={`e${i}`} className="dpg-ell">…</span>
            ) : (
              <button key={p} className="dpg-pg" aria-current={p === page ? "page" : undefined} onClick={() => nav({ page: p, event: null })}>
                {n(p)}
              </button>
            ),
          )}
          <button className="dpg-pg" aria-label="Next page" disabled={page >= last} onClick={() => nav({ page: page + 1, event: null })}>
            <Icon name="chevron-right" size={14} stroke={2} />
          </button>
        </nav>
        <form
          className="dpg-goto dpg-hide-sm"
          onSubmit={(e) => {
            e.preventDefault();
            submitGoto();
          }}
        >
          <label htmlFor="dpg-goto">Go to</label>
          <input id="dpg-goto" inputMode="numeric" value={goto} onChange={(e) => setGoto(e.target.value.replace(/\D/g, ""))} placeholder={String(page)} />
        </form>
      </div>
      {toast.node}
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Scroll a few pages in, open an event, then go Back. Try to reach Export CSV on the left.",
  height: 500,
};
