import { useEffect, useRef, useState, type MouseEvent } from "react";
import "./mobile-data-table.css";
import { Icon } from "../kit/Icon";
import { Avatar, Note, Sheet } from "../kit/primitives";
import { person } from "../kit/data";
import type { DemoModule } from "../registry";
import { useFinger } from "./mob-shared";

type InvStatus = "Paid" | "Open" | "Overdue" | "Draft";
interface Invoice {
  no: string;
  client: string;
  amount: number;
  status: InvStatus;
  issued: string;
  due: string;
  owner: string;
}

const INVOICES: Invoice[] = [
  { no: "INV-2048", client: "Northwind Co.", amount: 12400, status: "Overdue", issued: "2027-01-20", due: "2027-02-19", owner: "tomas" },
  { no: "INV-2047", client: "Kestrel Labs", amount: 3250.5, status: "Open", issued: "2027-02-01", due: "2027-03-03", owner: "sam" },
  { no: "INV-2046", client: "Bluebird Health", amount: 48900, status: "Paid", issued: "2027-01-28", due: "2027-02-27", owner: "ada" },
  { no: "INV-2045", client: "Orchard & Pine", amount: 980, status: "Open", issued: "2027-02-03", due: "2027-03-05", owner: "tomas" },
  { no: "INV-2044", client: "Lumen Freight", amount: 7615.2, status: "Overdue", issued: "2027-01-12", due: "2027-02-11", owner: "priya" },
  { no: "INV-2043", client: "Cobalt Studio", amount: 2200, status: "Draft", issued: "2027-02-06", due: "2027-03-08", owner: "leo" },
  { no: "INV-2042", client: "Fernway", amount: 15300, status: "Paid", issued: "2027-01-05", due: "2027-02-04", owner: "sam" },
  { no: "INV-2041", client: "Tidepool AI", amount: 5420, status: "Open", issued: "2027-02-08", due: "2027-03-10", owner: "mina" },
  { no: "INV-2040", client: "Juniper Legal", amount: 1875, status: "Paid", issued: "2026-12-29", due: "2027-01-28", owner: "ada" },
  { no: "INV-2039", client: "Mistral Bakery", amount: 640, status: "Overdue", issued: "2026-12-20", due: "2027-01-19", owner: "priya" },
];

const money = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2 });
const short = (iso: string) => new Date(iso + "T12:00:00Z").toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

const STATUS_META: Record<InvStatus, { icon: string; cls: string; dot: string }> = {
  Paid: { icon: "check", cls: "is-paid", dot: "#1f9d61" },
  Open: { icon: "clock", cls: "is-open", dot: "#4655e6" },
  Overdue: { icon: "alert", cls: "is-overdue", dot: "#d93a2b" },
  Draft: { icon: "edit", cls: "is-draft", dot: "#8a909b" },
};

function Detail({ inv, onClose }: { inv: Invoice | null; onClose: () => void }) {
  return (
    <Sheet open={!!inv} onClose={onClose} label={inv ? `Invoice ${inv.no}` : "Invoice"}>
      {inv && (
        <div className="dt-detail">
          <div className="dt-detail__top">
            <div>
              <small>{inv.no}</small>
              <b>{inv.client}</b>
            </div>
            <span className="dt-detail__amt">{money(inv.amount)}</span>
          </div>
          <dl>
            <div><dt>Status</dt><dd><StatusPill s={inv.status} /></dd></div>
            <div><dt>Issued</dt><dd>{short(inv.issued)}</dd></div>
            <div><dt>Due</dt><dd>{short(inv.due)}</dd></div>
            <div><dt>Owner</dt><dd><Avatar id={inv.owner} size={20} /> {person(inv.owner).name}</dd></div>
          </dl>
          <button className="dt-close" onClick={onClose} autoFocus>Done</button>
        </div>
      )}
    </Sheet>
  );
}

function StatusPill({ s }: { s: InvStatus }) {
  const m = STATUS_META[s];
  return (
    <span className={`dt-pill ${m.cls}`}>
      <Icon name={m.icon} size={13} stroke={2} /> {s}
    </span>
  );
}

/* ── Bad: the desktop table, shrunk ──────────────────────────────── */
export function Bad() {
  const rootRef = useRef<HTMLDivElement>(null);
  const vpRef = useRef<HTMLDivElement>(null);
  const finger = useFinger(rootRef, 4, 7);
  const [zoom, setZoom] = useState(1);
  const [open, setOpen] = useState<Invoice | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);
  const flash = (s: string) => {
    setNote(s);
    timers.current.push(window.setTimeout(() => setNote(null), 3400));
  };

  // trackpad pinch = ctrl + wheel
  useEffect(() => {
    const vp = vpRef.current;
    if (!vp) return;
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey) return;
      e.preventDefault();
      setZoom((z) => Math.max(1, Math.min(3, z * Math.exp(-e.deltaY * 0.01))));
    };
    vp.addEventListener("wheel", onWheel, { passive: false });
    return () => vp.removeEventListener("wheel", onWheel);
  }, []);

  const pending = useRef<number | undefined>(undefined);

  const onRowClick = (e: MouseEvent<HTMLTableSectionElement>) => {
    const aimed = (e.target as HTMLElement).closest<HTMLElement>("[data-row]");
    if (!aimed) return;
    const { clientX, clientY, detail } = e;
    if (detail >= 2) return; // part of a double-tap (zoom)
    window.clearTimeout(pending.current);
    // wait to see if this is a double-tap, like Safari does
    pending.current = window.setTimeout(() => {
      const r = finger.land(clientX, clientY, "[data-row]");
      const hit = r.hit ?? aimed;
      finger.show(r.x, r.y, hit === aimed ? "ok" : "miss");
      const inv = INVOICES.find((i) => i.no === hit.dataset.row)!;
      setOpen(inv);
      if (hit !== aimed) flash(`Opened ${hit.dataset.row}. You aimed for ${aimed.dataset.row}: rows are 20px tall.`);
    }, 280);
    timers.current.push(pending.current);
  };

  const onDouble = (e: MouseEvent<HTMLDivElement>) => {
    window.clearTimeout(pending.current);
    const vp = vpRef.current;
    if (!vp) return;
    if (zoom > 1.05) {
      setZoom(1);
      return;
    }
    const rect = vp.getBoundingClientRect();
    const x = e.clientX - rect.left + vp.scrollLeft;
    const y = e.clientY - rect.top + vp.scrollTop;
    const z = 2.2;
    setZoom(z);
    requestAnimationFrame(() => {
      vp.scrollLeft = x * z - rect.width / 2;
      vp.scrollTop = y * z - rect.height / 2;
    });
    flash("Zoomed in. Now pan sideways and down to read one row.");
  };

  return (
    <div ref={rootRef} className="dt-root">
      <header className="dt-head">
        <b>Invoices</b>
        <span className="dt-sub">Halcyon Labs · Billing</span>
      </header>
      <div ref={vpRef} className="dt-vp" onDoubleClick={onDouble}>
        <div className="dt-zoom" style={{ width: `${zoom * 100}%`, fontSize: 9 * zoom }}>
          <table className="dt-tbl" style={{ ["--z" as string]: zoom }}>
            <thead>
              <tr>
                <th>Number</th>
                <th>Client</th>
                <th className="dt-num">Amount</th>
                <th>St.</th>
                <th>Issued</th>
                <th>Due</th>
                <th>Owner</th>
              </tr>
            </thead>
            <tbody onClick={onRowClick}>
              {INVOICES.map((i) => (
                <tr key={i.no} data-row={i.no}>
                  <td>{i.no}</td>
                  <td>{i.client}</td>
                  <td className="dt-num">{money(i.amount)}</td>
                  <td>
                    <span className="dt-dot" style={{ background: STATUS_META[i.status].dot }} title={i.status} />
                  </td>
                  <td>{i.issued}</td>
                  <td>{i.due}</td>
                  <td>{person(i.owner).name}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {finger.node}
      <Detail inv={open} onClose={() => setOpen(null)} />
      {note && <Note tone="bad">{note}</Note>}
    </div>
  );
}

/* ── Good: reflow to cards ───────────────────────────────────────── */
const FILTERS = ["All", "Overdue", "Open", "Paid", "Draft"] as const;
type Filter = (typeof FILTERS)[number];

export function Good() {
  const [filter, setFilter] = useState<Filter>("All");
  const [sort, setSort] = useState<"due" | "amount" | "client">("due");
  const [open, setOpen] = useState<Invoice | null>(null);

  const rows = INVOICES.filter((i) => filter === "All" || i.status === filter).sort((a, b) =>
    sort === "amount" ? b.amount - a.amount : sort === "client" ? a.client.localeCompare(b.client) : a.due.localeCompare(b.due),
  );
  const total = rows.reduce((s, i) => s + i.amount, 0);

  return (
    <div className="dt-root dt-root--good">
      <header className="dt-head">
        <b>Invoices</b>
        <span className="dt-sub">{rows.length} · {money(total)}</span>
      </header>
      <div className="dt-scroll">
        <div className="dt-controls">
          <div className="dt-chips" role="radiogroup" aria-label="Filter by status">
            {FILTERS.map((f) => (
              <button key={f} role="radio" aria-checked={filter === f} className="dt-chip" onClick={() => setFilter(f)}>
                {f}
              </button>
            ))}
          </div>
          <label className="dt-sort">
            <Icon name="sort" size={16} />
            <span className="dt-sort__lbl">Sort</span>
            <select value={sort} onChange={(e) => setSort(e.target.value as typeof sort)} aria-label="Sort invoices">
              <option value="due">Due date</option>
              <option value="amount">Amount</option>
              <option value="client">Client</option>
            </select>
          </label>
        </div>
        <ul className="dt-cards">
          {rows.map((i) => (
            <li key={i.no}>
              <button className="dt-card" onClick={() => setOpen(i)} aria-label={`${i.client}, ${money(i.amount)}, ${i.status}, due ${short(i.due)}`}>
                <span className="dt-card__l1">
                  <b>{i.client}</b>
                  <span className="dt-amt">{money(i.amount)}</span>
                </span>
                <span className="dt-card__l2">
                  <StatusPill s={i.status} />
                  <span className={i.status === "Overdue" ? "dt-due is-late" : "dt-due"}>Due {short(i.due)}</span>
                  <span className="dt-wide">{i.no} · {person(i.owner).name}</span>
                </span>
              </button>
            </li>
          ))}
          {rows.length === 0 && <li className="dt-empty">No {filter.toLowerCase()} invoices.</li>}
        </ul>
      </div>
      <Detail inv={open} onClose={() => setOpen(null)} />
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  frame: "phone-web",
  hint: "Open Lumen Freight’s invoice. On Don’t, double-tap to zoom and pan to read it.",
};
