import "./data-filter-mobile.css";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Icon } from "../kit/Icon";
import { Avatar, Note } from "../kit/primitives";
import { PEOPLE, ME, type Person } from "../kit/data";
import type { DemoModule } from "../registry";

/* ── deterministic CRM deals ───────────────────────────────────────── */

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const EXTRA_OWNERS: Person[] = [
  { id: "ines", name: "Inès Laurent", initials: "IL", hue: 10, role: "Member", email: "ines@halcyon.test" },
  { id: "kofi", name: "Kofi Boateng", initials: "KB", hue: 170, role: "Member", email: "kofi@halcyon.test" },
  { id: "hana", name: "Hana Sato", initials: "HS", hue: 240, role: "Member", email: "hana@halcyon.test" },
  { id: "ben", name: "Ben Carter", initials: "BC", hue: 95, role: "Member", email: "ben@halcyon.test" },
  { id: "zara", name: "Zara Khan", initials: "ZK", hue: 310, role: "Member", email: "zara@halcyon.test" },
  { id: "luca", name: "Luca Moretti", initials: "LM", hue: 45, role: "Member", email: "luca@halcyon.test" },
];
const OWNERS = [ME, ...PEOPLE.filter((p) => p.id !== ME.id), ...EXTRA_OWNERS];
const owner = (id: string) => OWNERS.find((o) => o.id === id)!;

const STAGES = ["Lead", "Qualified", "Proposal", "Negotiation", "Closed won"] as const;
type Stage = (typeof STAGES)[number];
interface Deal {
  id: number;
  name: string;
  stage: Stage;
  owner: string;
  amount: number;
  close: number; // days from today
}
const COMPANIES = [
  "Northwind", "Acme Robotics", "Bluebird Health", "Cobalt & Finch", "Driftwood", "Evergreen Dental", "Foxglove",
  "Granite Logistics", "Harbor Analytics", "Ironleaf", "Juniper Schools", "Kestrel Air", "Lumen Optics", "Marigold Foods",
  "Nimbus", "Oakridge Clinics", "Pinecrest", "Quartz Legal", "Redwood", "Saltmarsh Media", "Tidewater", "Vantage Payroll",
];
const KINDS = ["Annual renewal", "Expansion", "Pilot", "Enterprise plan", "Seat add-on", "Multi-year"];

const DEALS: Deal[] = (() => {
  const r = mulberry32(2323);
  const out: Deal[] = [];
  for (let i = 0; i < 64; i++) {
    out.push({
      id: i,
      name: `${COMPANIES[Math.floor(r() * COMPANIES.length)]} · ${KINDS[Math.floor(r() * KINDS.length)]}`,
      stage: STAGES[Math.min(4, Math.floor(r() * r() * 5.6 + r() * 1.5))],
      owner: r() < 0.3 ? ME.id : OWNERS[Math.floor(r() * OWNERS.length)].id,
      amount: Math.round(Math.exp(7.8 + r() * 4.4) / 100) * 100,
      close: Math.floor(r() * 100) - 12,
    });
  }
  return out.sort((a, b) => a.close - b.close);
})();

const TODAY = Date.UTC(2026, 11, 5);
const closeLabel = (d: number) =>
  new Date(TODAY + d * 864e5).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
const money = (n: number) => "$" + n.toLocaleString("en-US");
const kfmt = (n: number) => (n >= 1000 ? `$${Math.round(n / 1000)}k` : `$${n}`);
const DAYS_LEFT_IN_MONTH = 26; // Dec 5 → Dec 31

function DealRow({ d }: { d: Deal }) {
  const o = owner(d.owner);
  return (
    <li className="dfm-deal">
      <div className="dfm-deal__main">
        <span className="dfm-deal__name">{d.name}</span>
        <span className="dfm-deal__meta">
          <span className={`dfm-stage dfm-stage--${d.stage.split(" ")[0].toLowerCase()}`}>{d.stage}</span>
          <span>·</span>
          <span className="dk-truncate">{o.id === ME.id ? "Me" : o.name.split(" ")[0]}</span>
        </span>
      </div>
      <div className="dfm-deal__side">
        <span className="dfm-deal__amt">{money(d.amount)}</span>
        <span className={`dfm-deal__date${d.close < 0 ? " is-late" : ""}`}>{closeLabel(d.close)}</span>
      </div>
    </li>
  );
}

/* ── Bad ─────────────────────────────────────────────────────────────── */

type BadF = { stage: string[]; owner: string[]; amount: string[]; close: string[] };
const BAD_AMOUNTS: Record<string, (n: number) => boolean> = {
  "Under $10k": (n) => n < 10000,
  "$10k – $50k": (n) => n >= 10000 && n <= 50000,
  "Over $50k": (n) => n > 50000,
};
const BAD_CLOSE: Record<string, (d: number) => boolean> = {
  "This month": (d) => d <= DAYS_LEFT_IN_MONTH,
  "Next month": (d) => d > DAYS_LEFT_IN_MONTH && d <= DAYS_LEFT_IN_MONTH + 31,
};

export function Bad() {
  const [f, setF] = useState<BadF>({ stage: [], owner: [], amount: [], close: [] });
  const [shown, setShown] = useState<BadF>(f);
  const [drawer, setDrawer] = useState(false);
  const [loading, setLoading] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  const rows = useMemo(
    () =>
      DEALS.filter(
        (d) =>
          (!shown.stage.length || shown.stage.includes(d.stage)) &&
          (!shown.owner.length || shown.owner.includes(d.owner)) &&
          (!shown.amount.length || shown.amount.some((k) => BAD_AMOUNTS[k](d.amount))) &&
          (!shown.close.length || shown.close.some((k) => BAD_CLOSE[k](d.close))),
      ),
    [shown],
  );

  const tap = (k: keyof BadF, v: string) => {
    const next = { ...f, [k]: f[k].includes(v) ? f[k].filter((x) => x !== v) : [...f[k], v] };
    setF(next);
    setLoading(true);
    // Slow connection: every tap refetches, then the drawer re-renders from the top.
    timers.current.push(
      window.setTimeout(() => {
        setShown(next);
        setLoading(false);
        const hadScroll = (bodyRef.current?.scrollTop ?? 0) > 40;
        if (bodyRef.current) bodyRef.current.scrollTop = 0;
        if (hadScroll) setNote("Every tap refetched the list and the drawer jumped back to the top.");
        timers.current.push(window.setTimeout(() => setNote(null), 3000));
      }, 1100),
    );
  };

  const any = Object.values(f).some((a) => a.length);
  const groups: { k: keyof BadF; label: string; opts: { v: string; label: string }[] }[] = [
    { k: "stage", label: "Stage", opts: STAGES.map((s) => ({ v: s, label: s })) },
    { k: "owner", label: "Owner", opts: OWNERS.map((o) => ({ v: o.id, label: o.name })) },
    { k: "amount", label: "Amount", opts: Object.keys(BAD_AMOUNTS).map((v) => ({ v, label: v })) },
    { k: "close", label: "Close date", opts: Object.keys(BAD_CLOSE).map((v) => ({ v, label: v })) },
  ];

  return (
    <div className="dfm-root dfm-bad">
      <div className="dfm-bad__head">
        <b>Deals</b>
        <button className="dfm-bad__icon" aria-label="Filters" onClick={() => setDrawer(true)}>
          <Icon name="filter" size={18} />
          {any && <span className="dfm-bad__dot" />}
        </button>
      </div>
      <div className="dfm-listwrap">
        <ul className="dfm-list">{rows.map((d) => <DealRow key={d.id} d={d} />)}</ul>
        {rows.length === 0 && !loading && <div className="dfm-bad__none">No deals</div>}
        {loading && (
          <div className="dfm-bad__loading">
            <span className="dfm-spin" />
          </div>
        )}
      </div>
      {drawer && (
        <>
          <div className="dfm-bad__scrim" onClick={() => setDrawer(false)} />
          <div className="dfm-bad__drawer">
            <div className="dfm-bad__dhead">
              <span>Filter</span>
              <button onClick={() => setDrawer(false)} aria-label="Close">
                <Icon name="x" size={16} />
              </button>
            </div>
            <div className="dfm-bad__dbody" ref={bodyRef}>
              {loading && <div className="dfm-bad__dload"><span className="dfm-spin" /></div>}
              {groups.map((g) => (
                <div key={g.k}>
                  <div className="dfm-bad__gh">{g.label}</div>
                  {g.opts.map((o) => (
                    <label key={o.v} className="dfm-bad__opt">
                      <input type="checkbox" checked={f[g.k].includes(o.v)} onChange={() => tap(g.k, o.v)} />
                      {o.label}
                    </label>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </>
      )}
      {note && <Note tone="bad">{note}</Note>}
    </div>
  );
}

/* ── Good ────────────────────────────────────────────────────────────── */

type ClosePreset = "any" | "month" | "30" | "custom";
interface GoodF {
  stage: Stage[];
  owner: string[];
  min: string;
  max: string;
  close: ClosePreset;
  from: string;
  to: string;
}
const EMPTY: GoodF = { stage: [], owner: [], min: "", max: "", close: "any", from: "", to: "" };
const num = (s: string) => {
  const n = Number(s.replace(/[^0-9.]/g, ""));
  return s.trim() && Number.isFinite(n) ? n : null;
};
const dayOf = (iso: string) => (iso ? Math.round((Date.parse(iso) - TODAY) / 864e5) : null);
const CLOSE_LABEL: Record<ClosePreset, string> = { any: "Any time", month: "This month", "30": "Next 30 days", custom: "Custom" };

function filterDeals(f: GoodF) {
  const lo = num(f.min);
  const hi = num(f.max);
  const from = dayOf(f.from);
  const to = dayOf(f.to);
  return DEALS.filter(
    (d) =>
      (!f.stage.length || f.stage.includes(d.stage)) &&
      (!f.owner.length || f.owner.includes(d.owner)) &&
      (lo === null || d.amount >= lo) &&
      (hi === null || d.amount <= hi) &&
      (f.close === "any" ||
        (f.close === "month" && d.close >= -4 && d.close <= DAYS_LEFT_IN_MONTH) ||
        (f.close === "30" && d.close >= 0 && d.close <= 30) ||
        (f.close === "custom" && (from === null || d.close >= from) && (to === null || d.close <= to))),
  );
}
function chipsOf(f: GoodF): { key: string; label: string; clear: (f: GoodF) => GoodF }[] {
  const out: { key: string; label: string; clear: (f: GoodF) => GoodF }[] = [];
  if (f.stage.length) out.push({ key: "stage", label: `Stage: ${f.stage.join(", ")}`, clear: (x) => ({ ...x, stage: [] }) });
  if (f.owner.length)
    out.push({
      key: "owner",
      label: `Owner: ${f.owner.map((id) => (id === ME.id ? "Me" : owner(id).name.split(" ")[0])).join(", ")}`,
      clear: (x) => ({ ...x, owner: [] }),
    });
  const lo = num(f.min);
  const hi = num(f.max);
  if (lo !== null || hi !== null)
    out.push({
      key: "amount",
      label: `Amount: ${lo !== null && hi !== null ? `${kfmt(lo)}–${kfmt(hi)}` : lo !== null ? `≥ ${kfmt(lo)}` : `≤ ${kfmt(hi!)}`}`,
      clear: (x) => ({ ...x, min: "", max: "" }),
    });
  if (f.close !== "any") out.push({ key: "close", label: `Close: ${CLOSE_LABEL[f.close]}`, clear: (x) => ({ ...x, close: "any", from: "", to: "" }) });
  return out;
}

export function Good() {
  const [applied, setApplied] = useState<GoodF>(EMPTY);
  const [draft, setDraft] = useState<GoodF>(EMPTY);
  const [sheet, setSheet] = useState(false);
  const [loading, setLoading] = useState(false);
  const [openSec, setOpenSec] = useState<Record<string, boolean>>({ stage: true, owner: true, amount: false, close: false });
  const [ownerQ, setOwnerQ] = useState("");
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const rows = useMemo(() => filterDeals(applied), [applied]);
  const preview = useMemo(() => filterDeals(draft).length, [draft]);
  const chips = chipsOf(applied);
  const draftChips = chipsOf(draft);

  const commit = (f: GoodF) => {
    setApplied(f);
    setLoading(true); // one fetch per apply, not per tap
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setLoading(false), 650);
  };
  const openSheet = () => {
    setDraft(applied);
    setOwnerQ("");
    setSheet(true);
  };
  const toggle = <K extends "stage" | "owner">(k: K, v: GoodF[K][number]) =>
    setDraft((d) => {
      const arr = d[k] as string[];
      return { ...d, [k]: arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v] };
    });

  // Plain render helper (not a component) so inputs inside keep focus across renders.
  const section = (id: string, title: string, summary: string, children: ReactNode) => (
    <section className="dfm-sec">
      <button className="dfm-sec__head" aria-expanded={openSec[id]} onClick={() => setOpenSec((s) => ({ ...s, [id]: !s[id] }))}>
        <span className="dfm-sec__title">{title}</span>
        <span className="dfm-sec__sum">{summary}</span>
        <Icon name="chevron-down" size={16} className="dfm-sec__chev" />
      </button>
      {openSec[id] && <div className="dfm-sec__body">{children}</div>}
    </section>
  );

  const ownersShown = OWNERS.filter((o) => !ownerQ || o.name.toLowerCase().includes(ownerQ.toLowerCase()) || (o.id === ME.id && "me".includes(ownerQ.toLowerCase())));

  return (
    <div className="dfm-root dfm-good">
      <div className="dfm-good__head">
        <h1>Deals</h1>
        <span className="dfm-good__count">{loading ? "…" : `${rows.length} deals`}</span>
      </div>
      <div className="dfm-strip">
        <button className={`dfm-filterbtn${chips.length ? " is-on" : ""}`} onClick={openSheet}>
          <Icon name="filter" size={15} /> Filter{chips.length ? ` · ${chips.length}` : ""}
        </button>
        <div className="dfm-chips" role="list" aria-label="Applied filters">
          {chips.map((c) => (
            <span key={c.key} role="listitem" className="dfm-chip">
              {c.label}
              <button aria-label={`Remove ${c.label}`} onClick={() => commit(c.clear(applied))}>
                <Icon name="x" size={12} stroke={2.2} />
              </button>
            </span>
          ))}
        </div>
      </div>
      <div className="dfm-listwrap">
        {loading ? (
          <ul className="dfm-list" aria-busy="true">
            {Array.from({ length: 6 }, (_, i) => (
              <li key={i} className="dfm-deal dfm-skel">
                <div className="dfm-deal__main">
                  <span className="dfm-skel__bar" style={{ width: `${70 - (i % 3) * 12}%` }} />
                  <span className="dfm-skel__bar dfm-skel__bar--sm" />
                </div>
              </li>
            ))}
          </ul>
        ) : rows.length ? (
          <ul className="dfm-list">{rows.map((d) => <DealRow key={d.id} d={d} />)}</ul>
        ) : (
          <div className="dfm-empty">
            <b>No deals match</b>
            <button className="dfm-linkbtn" onClick={() => commit(EMPTY)}>
              Clear filters
            </button>
          </div>
        )}
      </div>

      {sheet && (
        <div className="dfm-sheet" role="dialog" aria-label="Filter deals">
          <div className="dfm-sheet__head">
            <button className="dfm-sheet__icon" aria-label="Close without applying" onClick={() => setSheet(false)}>
              <Icon name="x" size={20} />
            </button>
            <h2>Filters</h2>
            <button className="dfm-sheet__reset" disabled={!draftChips.length} onClick={() => setDraft(EMPTY)}>
              Reset
            </button>
          </div>
          <div className="dfm-sheet__body">
            {section("stage", "Stage", draft.stage.length ? `${draft.stage.length} selected` : "Any", <>
              {STAGES.map((s) => (
                <label key={s} className="dfm-check">
                  <input type="checkbox" checked={draft.stage.includes(s)} onChange={() => toggle("stage", s)} />
                  <span className={`dfm-stage dfm-stage--${s.split(" ")[0].toLowerCase()}`}>{s}</span>
                  <span className="dfm-check__n">{DEALS.filter((d) => d.stage === s).length}</span>
                </label>
              ))}
            </>)}
            {section("owner", "Owner", draft.owner.length ? `${draft.owner.length} selected` : "Anyone", <>
              <div className="dfm-search">
                <Icon name="search" size={15} />
                <input placeholder="Search 12 owners" value={ownerQ} onChange={(e) => setOwnerQ(e.target.value)} aria-label="Search owners" />
              </div>
              {ownersShown.map((o) => (
                <label key={o.id} className="dfm-check">
                  <input type="checkbox" checked={draft.owner.includes(o.id)} onChange={() => toggle("owner", o.id)} />
                  <Avatar p={o} size={22} />
                  <span>{o.id === ME.id ? `Me (${o.name})` : o.name}</span>
                </label>
              ))}
              {!ownersShown.length && <div className="dfm-none">No owners match “{ownerQ}”</div>}
            </>)}
            {section("amount", "Amount", draftChips.find((c) => c.key === "amount")?.label.replace("Amount: ", "") ?? "Any", <>
              <div className="dfm-range">
                <label>
                  <span>Min</span>
                  <span className="dfm-money">
                    $<input inputMode="numeric" placeholder="0" value={draft.min} onChange={(e) => setDraft({ ...draft, min: e.target.value })} />
                  </span>
                </label>
                <span className="dfm-range__dash">–</span>
                <label>
                  <span>Max</span>
                  <span className="dfm-money">
                    $<input inputMode="numeric" placeholder="No max" value={draft.max} onChange={(e) => setDraft({ ...draft, max: e.target.value })} />
                  </span>
                </label>
              </div>
            </>)}
            {section("close", "Close date", CLOSE_LABEL[draft.close], <>
              <div className="dfm-presets" role="radiogroup" aria-label="Close date">
                {(["any", "month", "30", "custom"] as ClosePreset[]).map((p) => (
                  <button key={p} role="radio" aria-checked={draft.close === p} className="dfm-preset" onClick={() => setDraft({ ...draft, close: p })}>
                    {CLOSE_LABEL[p]}
                  </button>
                ))}
              </div>
              {draft.close === "custom" && (
                <div className="dfm-range">
                  <label>
                    <span>From</span>
                    <input type="date" className="dfm-date" value={draft.from} onChange={(e) => setDraft({ ...draft, from: e.target.value })} />
                  </label>
                  <label>
                    <span>To</span>
                    <input type="date" className="dfm-date" value={draft.to} onChange={(e) => setDraft({ ...draft, to: e.target.value })} />
                  </label>
                </div>
              )}
            </>)}
          </div>
          <div className="dfm-sheet__foot">
            <button
              className="dfm-apply"
              disabled={preview === 0}
              onClick={() => {
                commit(draft);
                setSheet(false);
              }}
            >
              {preview === 0 ? "No deals match" : `Show ${preview} deal${preview === 1 ? "" : "s"}`}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Filter to Proposal deals owned by Leo or Luca (scroll the owners), then close the filters.",
};
