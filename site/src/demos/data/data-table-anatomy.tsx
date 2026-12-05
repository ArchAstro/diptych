import "./data-table-anatomy.css";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent as RKeyboardEvent } from "react";
import { Icon } from "../kit/Icon";
import { Avatar, Note, useToast } from "../kit/primitives";
import { PEOPLE, person } from "../kit/data";
import type { DemoModule } from "../registry";

/* ── deterministic sample data: 200 invoices ─────────────────────────── */

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type InvStatus = "Paid" | "Open" | "Past due" | "Draft" | "Void";
interface Invoice {
  id: string;
  customer: string;
  email: string;
  cents: number;
  status: InvStatus;
  created: number;
  due: number;
  owner: string;
}

const CUSTOMERS = [
  "Northwind Traders", "Acme Robotics", "Bluebird Health", "Cobalt & Finch", "Driftwood Coffee", "Evergreen Dental",
  "Foxglove Studio", "Granite Logistics", "Harbor Analytics", "Ironleaf Capital", "Juniper Schools", "Kestrel Aviation",
  "Lumen Optics", "Marigold Foods", "Nimbus Cloudworks", "Oakridge Clinics", "Pinecrest Realty", "Quartz Legal",
  "Redwood Outfitters", "Saltmarsh Media", "Tidewater Energy", "Umber Architecture", "Vantage Payroll", "Willow & Vine",
  "Yarrow Biotech", "Zephyr Mobility", "Atlas Freight", "Beacon Insurance", "Cedar Grove Farms", "Delta Print Co.",
];
const STATUSES: InvStatus[] = ["Paid", "Paid", "Paid", "Paid", "Open", "Open", "Past due", "Draft", "Void"];
const ALNUM = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz0123456789";

const INVOICES: Invoice[] = (() => {
  const r = mulberry32(482190);
  const start = Date.UTC(2026, 8, 1);
  const span = Date.UTC(2026, 11, 5) - start;
  const out: Invoice[] = [];
  for (let i = 0; i < 200; i++) {
    const customer = CUSTOMERS[Math.floor(r() * CUSTOMERS.length)];
    let id = "in_1N";
    for (let k = 0; k < 14; k++) id += ALNUM[Math.floor(r() * ALNUM.length)];
    // Mix of whole-dollar, 10-cent and arbitrary amounts so the bad formatter shows ragged decimals.
    const dollars = Math.round(Math.exp(4 + r() * 5.6));
    const kind = r();
    const cents = kind < 0.4 ? dollars * 100 : kind < 0.7 ? dollars * 100 + Math.floor(r() * 9 + 1) * 10 : dollars * 100 + Math.floor(r() * 99);
    const created = start + Math.floor(r() * span);
    out.push({
      id,
      customer,
      email: "billing@" + customer.toLowerCase().replace(/[^a-z]+/g, "").slice(0, 12) + ".test",
      cents,
      status: STATUSES[Math.floor(r() * STATUSES.length)],
      created,
      due: created + 30 * 864e5,
      owner: PEOPLE[Math.floor(r() * PEOPLE.length)].id,
    });
  }
  return out;
})();

const TOTAL_CENTS = INVOICES.reduce((s, x) => s + x.cents, 0);

const usd = (cents: number) =>
  (cents / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
// The "bad" formatter: whatever Number#toLocaleString gives you, sometimes padded, sometimes not.
const sloppy = (inv: Invoice, i: number) =>
  "$" + (i % 5 === 0 ? usd(inv.cents) : (inv.cents / 100).toLocaleString("en-US", { maximumFractionDigits: 2 }));
const isoTime = (ms: number) => new Date(ms).toISOString().replace("T", " ").slice(0, 19);
const shortDate = (ms: number) =>
  new Date(ms).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

/* ── Bad ─────────────────────────────────────────────────────────────── */

type BadKey = "id" | "created" | "customer" | "cents" | "status" | "due" | "currency" | "owner";
const BAD_COLS: { key: BadKey; label: string }[] = [
  { key: "id", label: "Invoice ID" },
  { key: "created", label: "Created" },
  { key: "customer", label: "Customer" },
  { key: "cents", label: "Amount" },
  { key: "status", label: "Status" },
  { key: "due", label: "Due" },
  { key: "currency", label: "Currency" },
  { key: "owner", label: "Owner" },
];

export function Bad() {
  const [sort, setSort] = useState<{ key: BadKey; asc: boolean }>({ key: "id", asc: true });
  const [note, setNote] = useState<string | null>(null);
  const t = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(t.current), []);

  const rows = useMemo(() => {
    const k = sort.key;
    const val = (x: Invoice): string | number =>
      k === "currency" ? "usd" : k === "owner" ? person(x.owner).email : k === "cents" ? x.cents : (x[k] as string | number);
    return INVOICES.map((x, i) => ({ x, i })).sort((a, b) => {
      const va = val(a.x);
      const vb = val(b.x);
      const c = va < vb ? -1 : va > vb ? 1 : 0;
      return sort.asc ? c : -c;
    });
  }, [sort]);

  const clickSort = (key: BadKey) => {
    setSort((s) => ({ key, asc: s.key === key ? !s.asc : true }));
    setNote("Sorted… by which column? Every header shows the same arrow.");
    window.clearTimeout(t.current);
    t.current = window.setTimeout(() => setNote(null), 2600);
  };

  return (
    <div className="dta-root dta-bad">
      <div className="dta-bad__bar">
        <b>Invoices</b>
      </div>
      <div className="dta-bad__scroll">
        <table className="dta-bad__table">
          <thead>
            <tr>
              {BAD_COLS.map((c) => (
                <th key={c.key} onClick={() => clickSort(c.key)}>
                  {c.label} <span className="dta-bad__arrows">⇅</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(({ x, i }) => (
              <tr key={x.id}>
                <td>{x.id}</td>
                <td>{isoTime(x.created)}</td>
                <td>{x.customer}</td>
                <td>{sloppy(x, i)}</td>
                <td>{x.status.toLowerCase()}</td>
                <td>{isoTime(x.due)}</td>
                <td>usd</td>
                <td>{person(x.owner).email}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {note && <Note tone="bad">{note}</Note>}
    </div>
  );
}

/* ── Good ────────────────────────────────────────────────────────────── */

type Density = "compact" | "default" | "comfortable";
const DENSITY: { id: Density; label: string; h: number }[] = [
  { id: "compact", label: "Compact", h: 32 },
  { id: "default", label: "Default", h: 40 },
  { id: "comfortable", label: "Comfortable", h: 48 },
];
const DENSITY_KEY = "diptych.data-table-anatomy.density";

type GoodKey = "customer" | "cents" | "status" | "created" | "due" | "owner";
const GOOD_COLS: { key: GoodKey; label: string; num?: boolean; firstDir: "asc" | "desc" }[] = [
  { key: "customer", label: "Customer", firstDir: "asc" },
  { key: "cents", label: "Amount (USD)", num: true, firstDir: "desc" },
  { key: "status", label: "Status", firstDir: "asc" },
  { key: "created", label: "Created", firstDir: "desc" },
  { key: "due", label: "Due", firstDir: "desc" },
  { key: "owner", label: "Owner", firstDir: "asc" },
];
const STATUS_BADGE: Record<InvStatus, string> = {
  Paid: "dk-badge--success",
  Open: "dk-badge--accent",
  "Past due": "dk-badge--danger",
  Draft: "",
  Void: "dta-void",
};

function readDensity(): Density {
  try {
    const v = window.localStorage.getItem(DENSITY_KEY);
    if (v === "compact" || v === "default" || v === "comfortable") return v;
  } catch {
    /* storage unavailable */
  }
  return "default";
}

export function Good() {
  const [density, setDensity] = useState<Density>(readDensity);
  const [sort, setSort] = useState<{ key: GoodKey; dir: "asc" | "desc" }>({ key: "created", dir: "desc" });
  const [scrolledX, setScrolledX] = useState(false);
  const [menu, setMenu] = useState<{ inv: Invoice; top: number; left: number } | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const toast = useToast();

  useEffect(() => {
    try {
      window.localStorage.setItem(DENSITY_KEY, density);
    } catch {
      /* ignore */
    }
  }, [density]);

  useEffect(() => {
    if (!menu) return;
    const onDown = (e: PointerEvent) => {
      if (!(e.target as HTMLElement).closest(".dta-rowmenu")) setMenu(null);
    };
    window.addEventListener("pointerdown", onDown);
    return () => window.removeEventListener("pointerdown", onDown);
  }, [menu]);

  const rows = useMemo(() => {
    const k = sort.key;
    const val = (x: Invoice): string | number => (k === "owner" ? person(x.owner).name : x[k]);
    const arr = [...INVOICES].sort((a, b) => {
      const va = val(a);
      const vb = val(b);
      const c = typeof va === "number" && typeof vb === "number" ? va - vb : String(va).localeCompare(String(vb));
      return sort.dir === "asc" ? c : -c;
    });
    return arr;
  }, [sort]);

  const clickSort = (key: GoodKey, firstDir: "asc" | "desc") =>
    setSort((s) => (s.key === key ? { key, dir: s.dir === "asc" ? "desc" : "asc" } : { key, dir: firstDir }));

  const openMenu = (inv: Invoice, btn: HTMLElement) => {
    const root = rootRef.current!.getBoundingClientRect();
    const b = btn.getBoundingClientRect();
    const menuH = 170;
    const below = b.bottom - root.top + 4;
    const top = below + menuH > root.height ? b.top - root.top - menuH - 4 : below;
    setMenu({ inv, top, left: Math.max(8, b.right - root.left - 200) });
  };

  const act = (label: string) => {
    if (menu) toast.show(`${label} · ${menu.inv.customer}`);
    setMenu(null);
  };

  const onKey = (e: RKeyboardEvent) => {
    if (e.key === "Escape" && menu) setMenu(null);
  };

  const h = DENSITY.find((d) => d.id === density)!.h;

  return (
    <div className="dta-root dta-good" ref={rootRef} tabIndex={-1} onKeyDown={onKey}>
      <div className="dta-good__bar">
        <h3 className="dta-good__title">Invoices</h3>
        <span className="dta-good__count">{INVOICES.length}</span>
        <div className="dk-grow" />
        <div className="dta-seg" role="radiogroup" aria-label="Row density">
          {DENSITY.map((d) => (
            <button
              key={d.id}
              role="radio"
              aria-checked={density === d.id}
              className="dta-seg__btn"
              onClick={() => setDensity(d.id)}
              title={`${d.label} · ${d.h}px rows`}
            >
              <DensityGlyph d={d.id} />
              <span className="dta-seg__label">{d.label}</span>
            </button>
          ))}
        </div>
        <button className="dk-btn" onClick={() => toast.show("Exporting 200 invoices as CSV…")}>
          <Icon name="download" size={15} /> Export
        </button>
      </div>

      <div
        className={`dta-good__scroll${scrolledX ? " is-scrolled-x" : ""}`}
        style={{ ["--dta-row" as string]: `${h}px` }}
        onScroll={(e) => setScrolledX(e.currentTarget.scrollLeft > 2)}
        tabIndex={0}
        role="region"
        aria-label="Invoices table"
      >
        <table className="dta-good__table" aria-rowcount={INVOICES.length + 1}>
          <colgroup>
            <col style={{ width: 196 }} />
            <col style={{ width: 128 }} />
            <col style={{ width: 104 }} />
            <col style={{ width: 112 }} />
            <col style={{ width: 112 }} />
            <col style={{ width: 72 }} />
            <col style={{ width: 176 }} />
            <col style={{ width: 44 }} />
          </colgroup>
          <thead>
            <tr>
              {GOOD_COLS.map((c, i) => {
                const active = sort.key === c.key;
                return (
                  <th
                    key={c.key}
                    className={`${i === 0 ? "dta-freeze" : ""}${c.num ? " dta-num" : ""}`}
                    aria-sort={active ? (sort.dir === "asc" ? "ascending" : "descending") : "none"}
                  >
                    <button className={`dta-sort${active ? " is-active" : ""}`} onClick={() => clickSort(c.key, c.firstDir)}>
                      <span>{c.label}</span>
                      <span className="dta-sort__icon" aria-hidden>
                        {active ? (
                          <Icon name="arrow-up" size={12} stroke={2} className={sort.dir === "desc" ? "dta-flip" : undefined} />
                        ) : (
                          <Icon name="sort" size={12} stroke={1.8} />
                        )}
                      </span>
                    </button>
                  </th>
                );
              })}
              <th>Invoice</th>
              <th aria-label="Actions" />
            </tr>
          </thead>
          <tbody>
            {rows.map((x) => (
              <tr key={x.id} className={menu?.inv.id === x.id ? "is-menu" : undefined}>
                <td className="dta-freeze">
                  <div className="dta-cust">
                    <span className="dta-cust__name">{x.customer}</span>
                    {density === "comfortable" && <span className="dta-cust__email">{x.email}</span>}
                  </div>
                </td>
                <td className="dta-num dta-amt">{usd(x.cents)}</td>
                <td>
                  <span className={`dk-badge ${STATUS_BADGE[x.status]}`}>{x.status}</span>
                </td>
                <td className="dta-date">{shortDate(x.created)}</td>
                <td className={`dta-date${x.status === "Past due" ? " dta-overdue" : ""}`}>{shortDate(x.due)}</td>
                <td>
                  <Avatar id={x.owner} size={density === "compact" ? 20 : 22} />
                </td>
                <td className="dta-id dk-mono">{x.id}</td>
                <td className="dta-actions">
                  <button
                    className="dta-more"
                    aria-label={`Actions for ${x.customer} invoice`}
                    aria-haspopup="menu"
                    aria-expanded={menu?.inv.id === x.id}
                    onClick={(e) => (menu?.inv.id === x.id ? setMenu(null) : openMenu(x, e.currentTarget))}
                  >
                    <Icon name="more-h" size={16} stroke={2.2} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td className="dta-freeze">
                <span className="dk-muted">Total · {INVOICES.length} invoices</span>
              </td>
              <td className="dta-num dta-total">${usd(TOTAL_CENTS)}</td>
              <td colSpan={6} />
            </tr>
          </tfoot>
        </table>
      </div>

      {menu && (
        <div className="dk-menu dta-rowmenu" role="menu" style={{ top: menu.top, left: menu.left }}>
          <button className="dk-menu__item" role="menuitem" onClick={() => act("Opened invoice")}>
            <Icon name="eye" size={15} /> View invoice
          </button>
          <button className="dk-menu__item" role="menuitem" onClick={() => act("Copied invoice ID")}>
            <Icon name="copy" size={15} /> Copy invoice ID
          </button>
          <button className="dk-menu__item" role="menuitem" onClick={() => act("Downloading PDF")}>
            <Icon name="download" size={15} /> Download PDF
          </button>
          <div className="dk-menu__sep" />
          <button className="dk-menu__item dk-menu__item--danger" role="menuitem" onClick={() => act("Voided invoice")}>
            <Icon name="x" size={15} /> Void invoice…
          </button>
        </div>
      )}
      {toast.node}
    </div>
  );
}

function DensityGlyph({ d }: { d: Density }) {
  const gap = d === "compact" ? 3 : d === "default" ? 4.5 : 6;
  const lines = [0, 1, 2].map((i) => 4 + i * gap);
  return (
    <svg width="14" height="14" viewBox="0 0 16 18" aria-hidden className="dta-seg__glyph">
      {lines.map((y) => (
        <line key={y} x1="2" x2="14" y1={y} y2={y} stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      ))}
    </svg>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Find Northwind Traders and compare amounts, then scroll down and right. Click Amount to sort.",
  height: 480,
};
