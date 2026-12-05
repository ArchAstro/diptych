import { useEffect, useRef, useState } from "react";
import "./collab-live-list-updates.css";
import { Icon } from "../kit/Icon";
import { Avatar, Note } from "../kit/primitives";
import type { DemoModule } from "../registry";

type TStatus = "Open" | "Pending" | "Closed";
interface Ticket {
  id: number;
  subject: string;
  customer: string;
  status: TStatus;
  agent: string;
  /** Good only: highlight until this time */
  hl?: number;
  flash?: number;
  closedBy?: string;
}

const INITIAL: Ticket[] = [
  { id: 899, subject: "Can't export invoices to CSV", customer: "Northwind", status: "Open", agent: "priya" },
  { id: 897, subject: "Refund for order #881", customer: "Juniper & Co", status: "Open", agent: "tomas" },
  { id: 895, subject: "Two-factor code never arrives", customer: "Kestrel Bio", status: "Open", agent: "sam" },
  { id: 893, subject: "Change billing email", customer: "Oakline", status: "Open", agent: "priya" },
  { id: 890, subject: "API returns 429 on bulk import", customer: "Fathom Data", status: "Pending", agent: "mina" },
  { id: 888, subject: "Cancel subscription at renewal", customer: "Lumen Dental", status: "Open", agent: "tomas" },
  { id: 885, subject: "Seat count wrong after downgrade", customer: "Brightpath", status: "Open", agent: "sam" },
  { id: 882, subject: "Workspace stuck on “Migrating”", customer: "Halberd", status: "Pending", agent: "mina" },
];
const INCOMING: Omit<Ticket, "id">[] = [
  { subject: "Password reset link expired", customer: "Cobalt Labs", status: "Open", agent: "priya" },
  { subject: "Duplicate charge on card", customer: "Marigold", status: "Open", agent: "tomas" },
  { subject: "SSO login loops back to sign-in", customer: "Vantage", status: "Open", agent: "mina" },
  { subject: "Where is my receipt?", customer: "Pinecrest", status: "Open", agent: "sam" },
  { subject: "Add a second admin", customer: "Oakline", status: "Open", agent: "priya" },
  { subject: "Webhook retries flooding endpoint", customer: "Fathom Data", status: "Open", agent: "mina" },
  { subject: "Upgrade to annual plan", customer: "Tidewater", status: "Open", agent: "tomas" },
  { subject: "Mobile app crashes on launch", customer: "Kestrel Bio", status: "Open", agent: "sam" },
];
const TARGET = 897;

/** Random-ish recurring timer that is always cleaned up. */
function useEvery(fn: () => void, min: number, max: number) {
  const cb = useRef(fn);
  cb.current = fn;
  useEffect(() => {
    let t: number;
    const loop = () => {
      t = window.setTimeout(() => {
        cb.current();
        loop();
      }, min + Math.random() * (max - min));
    };
    loop();
    return () => window.clearTimeout(t);
  }, [min, max]);
}

function Detail({ t, onBack }: { t: Ticket; onBack: () => void }) {
  return (
    <div className="ll-detail" role="dialog" aria-label={`Ticket #${t.id}`}>
      <button className="dk-btn dk-btn--ghost ll-back" onClick={onBack} autoFocus>
        <Icon name="arrow-left" size={15} /> Queue
      </button>
      <div className="dk-tiny dk-faint dk-mono">#{t.id} · {t.customer}</div>
      <h3 className="ll-detail__h">{t.subject}</h3>
      <div className="ll-msg">
        Hi, {t.subject.toLowerCase()}. Could someone take a look today? Thanks!
      </div>
    </div>
  );
}

function RowBody({ t }: { t: Ticket }) {
  return (
    <>
      <Avatar id={t.agent} size={24} />
      <div className="ll-main">
        <div className="ll-subj dk-truncate">{t.subject}</div>
        <div className="dk-tiny dk-faint dk-truncate">
          #{t.id} · {t.customer}
        </div>
      </div>
      {t.closedBy ? (
        <span className="ll-closedby">Closed by {t.closedBy}</span>
      ) : (
        <span key={t.flash} className={`dk-badge ${t.status === "Pending" ? "dk-badge--warn" : "dk-badge--accent"} ${t.flash ? "ll-flash" : ""}`}>
          {t.status}
        </span>
      )}
    </>
  );
}

/* ── BAD ──────────────────────────────────────────────────── */

export function Bad() {
  const [list, setList] = useState(INITIAL);
  const [open, setOpen] = useState<Ticket | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const next = useRef(0);
  const hovered = useRef<number | null>(null);
  const shift = useRef<{ at: number; aimed: number | null }>({ at: 0, aimed: null });

  useEffect(() => {
    if (!note) return;
    const t = window.setTimeout(() => setNote(null), 5200);
    return () => window.clearTimeout(t);
  }, [note]);

  // New tickets go straight to the top.
  useEvery(
    () => {
      const base = INCOMING[next.current % INCOMING.length];
      const id = 902 + next.current;
      next.current += 1;
      shift.current = { at: Date.now(), aimed: hovered.current };
      setList((l) => [{ ...base, id }, ...l].slice(0, 30));
    },
    1500,
    2600,
  );
  // Others close tickets / change status: rows vanish or re-sort, no trace.
  useEvery(
    () => {
      shift.current = { at: Date.now(), aimed: hovered.current };
      setList((l) => {
        if (l.length < 6) return l;
        let victim = 2 + Math.floor(Math.random() * Math.min(5, l.length - 2));
        if (l[victim].id === TARGET) victim = victim + 1 < l.length ? victim + 1 : victim - 1;
        if (Math.random() < 0.5) return l.filter((_, i) => i !== victim);
        // Status flips to Pending and the row sinks to the Pending group.
        const t = { ...l[victim], status: "Pending" as TStatus };
        const rest = l.filter((_, i) => i !== victim);
        return [...rest.filter((x) => x.status === "Open"), t, ...rest.filter((x) => x.status !== "Open")];
      });
    },
    4200,
    6000,
  );

  const click = (t: Ticket) => {
    const s = shift.current;
    if (Date.now() - s.at < 900 && s.aimed !== null && s.aimed !== t.id) {
      const aimed = list.find((x) => x.id === s.aimed);
      setNote(`You aimed at “${aimed?.subject ?? `#${s.aimed}`}”. The list shifted under the pointer and opened #${t.id} instead.`);
    }
    setOpen(t);
  };

  return (
    <div className="ll-root">
      <header className="ll-head">
        <b>Support queue</b>
        <span className="ll-live">
          <span className="ll-live__dot" /> Live
        </span>
        <span className="dk-grow" />
        <span className="dk-small dk-faint">{list.length} open</span>
      </header>
      <div className="ll-list" role="list">
        {list.map((t) => (
          <button
            key={t.id}
            role="listitem"
            className={`ll-row ${t.id === TARGET ? "is-target" : ""}`}
            onMouseEnter={() => (hovered.current = t.id)}
            onMouseLeave={() => (hovered.current === t.id ? (hovered.current = null) : null)}
            onClick={() => click(t)}
          >
            <RowBody t={t} />
          </button>
        ))}
      </div>
      {open && <Detail t={open} onBack={() => setOpen(null)} />}
      {note && <Note tone="bad">{note}</Note>}
    </div>
  );
}

/* ── GOOD ─────────────────────────────────────────────────── */

export function Good() {
  const [list, setList] = useState(INITIAL);
  const [buffer, setBuffer] = useState<Ticket[]>([]);
  const [open, setOpen] = useState<Ticket | null>(null);
  const [pointerIn, setPointerIn] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const next = useRef(0);
  const pointerRef = useRef(false);
  pointerRef.current = pointerIn;
  const tick = useRef(0);

  // New tickets: buffer unless the user is at the top and idle.
  useEvery(
    () => {
      const base = INCOMING[next.current % INCOMING.length];
      const t: Ticket = { ...base, id: 902 + next.current, hl: Date.now() + 1000 };
      next.current += 1;
      const atTop = (listRef.current?.scrollTop ?? 0) < 4;
      if (atTop && !pointerRef.current && !open) setList((l) => [t, ...l]);
      else setBuffer((b) => [t, ...b]);
    },
    1500,
    2600,
  );

  // Teammates: status changes update in place; closes are explained.
  useEvery(
    () => {
      tick.current += 1;
      const now = Date.now();
      setList((l) => {
        const candidates = l.map((t, i) => ({ t, i })).filter(({ t, i }) => i >= 1 && i <= 6 && !t.closedBy && t.id !== TARGET);
        if (!candidates.length) return l;
        const { i } = candidates[Math.floor(Math.random() * candidates.length)];
        return l.map((t, j) => {
          if (j !== i) return t;
          if (tick.current % 2 === 0) return { ...t, closedBy: "Tomás", flash: now };
          return { ...t, status: t.status === "Open" ? "Pending" : "Open", flash: now };
        });
      });
    },
    4200,
    6000,
  );

  // Closed rows collapse after 5 s, but only once the pointer has left the list.
  useEffect(() => {
    const t = window.setInterval(() => {
      if (pointerRef.current) return;
      const cutoff = Date.now() - 5000;
      setList((l) => (l.some((x) => x.closedBy && (x.flash ?? 0) < cutoff) ? l.filter((x) => !(x.closedBy && (x.flash ?? 0) < cutoff)) : l));
    }, 400);
    return () => window.clearInterval(t);
  }, []);

  const showNew = () => {
    const now = Date.now();
    setList((l) => [...buffer.map((t) => ({ ...t, hl: now + 1000 })), ...l]);
    setBuffer([]);
    listRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  };

  const now = Date.now();
  return (
    <div className="ll-root">
      <header className="ll-head">
        <b>Support queue</b>
        <span className="ll-live">
          <span className="ll-live__dot" /> Live
        </span>
        <span className="dk-grow" />
        <span className="dk-small dk-faint">{list.filter((t) => !t.closedBy).length + buffer.length} open</span>
      </header>
      <div className="ll-listwrap">
        {buffer.length > 0 && (
          <button className="ll-pill" onClick={showNew}>
            <Icon name="arrow-up" size={13} stroke={2} /> {buffer.length} new ticket{buffer.length === 1 ? "" : "s"}
          </button>
        )}
        <div
          className="ll-list"
          role="list"
          ref={listRef}
          onMouseEnter={() => setPointerIn(true)}
          onMouseLeave={() => setPointerIn(false)}
        >
          {list.map((t) => (
            <button
              key={t.id}
              role="listitem"
              className={`ll-row ${t.id === TARGET ? "is-target" : ""} ${t.hl && t.hl > now ? "ll-new" : ""} ${t.closedBy ? "is-closed" : ""}`}
              onClick={() => !t.closedBy && setOpen(t)}
              aria-disabled={!!t.closedBy}
            >
              <RowBody t={t} />
            </button>
          ))}
        </div>
      </div>
      {open && <Detail t={open} onBack={() => setOpen(null)} />}
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Try to open “Refund for order #881” while new tickets keep arriving.",
  height: 480,
};
