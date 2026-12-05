import { useEffect, useRef, useState, type DragEvent, type ReactNode } from "react";
import "./collab-view-as.css";
import { Icon } from "../kit/Icon";
import { Avatar, Note, StatusDot, useToast } from "../kit/primitives";
import { ISSUES, ME, person } from "../kit/data";
import type { DemoModule } from "../registry";

/* Shared mock: Relay support console + Priya's board */

type Col = "Todo" | "In progress" | "Done";
const COLS: Col[] = ["Todo", "In progress", "Done"];
interface Card {
  key: string;
  title: string;
  col: Col;
}
const START: Card[] = [
  { key: "REL-139", title: ISSUES.find((i) => i.key === "REL-139")!.title, col: "Todo" },
  { key: "REL-137", title: ISSUES.find((i) => i.key === "REL-137")!.title, col: "Todo" },
  { key: "REL-142", title: ISSUES.find((i) => i.key === "REL-142")!.title, col: "In progress" },
  { key: "REL-130", title: ISSUES.find((i) => i.key === "REL-130")!.title, col: "Done" },
];
interface Act {
  id: number;
  text: ReactNode;
  tone?: "support";
}
const CUSTOMERS = [
  { id: "priya", org: "Halcyon Labs", plan: "Business", ticket: "Board won't save column order" },
  { id: "leo", org: "Brandt Studio", plan: "Free", ticket: "Can't see shared project" },
  { id: "tomas", org: "Halcyon Labs", plan: "Business", ticket: "Invoice currency wrong" },
];
const PRIYA = person("priya");

function Console({ onEnter, verb }: { onEnter: (id: string) => void; verb: string }) {
  return (
    <div className="va-console">
      <header className="va-console__head">
        <Icon name="shield" size={16} />
        <b>Relay Support console</b>
        <span className="dk-grow" />
        <span className="dk-small dk-muted">{ME.name.split(" ")[0]} · Support</span>
      </header>
      <div className="va-console__body">
        <div className="dk-small dk-muted va-console__lbl">Open tickets</div>
        {CUSTOMERS.map((c) => {
          const p = person(c.id);
          return (
            <div key={c.id} className="va-cust">
              <Avatar p={p} size={28} />
              <div className="dk-grow" style={{ minWidth: 0 }}>
                <div className="dk-truncate">
                  <b>{p.name}</b> <span className="dk-faint">· {c.org}</span>
                </div>
                <div className="dk-tiny dk-muted dk-truncate">“{c.ticket}”</div>
              </div>
              <button className="dk-btn" onClick={() => c.id === "priya" && onEnter(c.id)} disabled={c.id !== "priya"}>
                {verb}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Board({
  cards,
  canWrite,
  onMove,
  onBlocked,
  activity,
}: {
  cards: Card[];
  canWrite: boolean;
  onMove: (key: string, col: Col) => void;
  onBlocked: (x: number, y: number) => void;
  activity: Act[];
}) {
  const [over, setOver] = useState<Col | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const blocked = (e: { clientX: number; clientY: number }) => {
    const r = rootRef.current!.getBoundingClientRect();
    onBlocked(Math.min(Math.max(e.clientX - r.left, 115), r.width - 115), e.clientY - r.top);
  };
  return (
    <div className="va-app" ref={rootRef}>
      <header className="va-app__head">
        <span className="va-ws">H</span>
        <b>Halcyon Labs</b>
        <Icon name="chevron-right" size={12} className="dk-faint" />
        <span className="dk-muted">My board</span>
        <span className="dk-grow" />
        <button
          className={`dk-btn va-new ${canWrite ? "" : "is-ro"}`}
          aria-disabled={!canWrite}
          onClick={(e) => !canWrite && blocked(e)}
        >
          <Icon name="plus" size={14} /> New issue
        </button>
        <Avatar p={PRIYA} size={24} />
      </header>
      <div className="va-board">
        {COLS.map((c) => (
          <div
            key={c}
            className={`va-col ${over === c ? "is-over" : ""}`}
            onDragOver={(e: DragEvent) => {
              if (!canWrite) return;
              e.preventDefault();
              setOver(c);
            }}
            onDragLeave={() => setOver((o) => (o === c ? null : o))}
            onDrop={(e: DragEvent) => {
              e.preventDefault();
              setOver(null);
              const k = e.dataTransfer.getData("text/plain");
              if (k) onMove(k, c);
            }}
          >
            <div className="va-col__head">
              <StatusDot status={c} /> {c} <span className="dk-faint">{cards.filter((x) => x.col === c).length}</span>
            </div>
            {cards
              .filter((x) => x.col === c)
              .map((card) => (
                <div
                  key={card.key}
                  className={`va-card ${canWrite ? "" : "is-ro"}`}
                  draggable={canWrite}
                  onDragStart={(e) => e.dataTransfer.setData("text/plain", card.key)}
                  onMouseDown={(e) => !canWrite && blocked(e)}
                >
                  <div className="dk-tiny dk-faint dk-mono">{card.key}</div>
                  <div className="va-card__t">{card.title}</div>
                </div>
              ))}
          </div>
        ))}
      </div>
      <div className="va-activity">
        <div className="dk-tiny dk-faint va-activity__h">Activity</div>
        {activity.length === 0 && <div className="dk-tiny dk-faint">No recent activity</div>}
        {activity.slice(0, 3).map((a) => (
          <div key={a.id} className={`va-act ${a.tone === "support" ? "va-act--support" : ""}`}>
            {a.text}
          </div>
        ))}
      </div>
    </div>
  );
}

function useCards() {
  const [cards, setCards] = useState(START);
  const move = (key: string, col: Col) => {
    const c = cards.find((x) => x.key === key);
    if (!c || c.col === col) return null;
    setCards((cs) => cs.map((x) => (x.key === key ? { ...x, col } : x)));
    return c;
  };
  return { cards, move };
}

/* ── BAD ──────────────────────────────────────────────────── */

export function Bad() {
  const [mode, setMode] = useState<"console" | "loading" | "app">("console");
  const { cards, move } = useCards();
  const [acts, setActs] = useState<Act[]>([]);
  const [note, setNote] = useState(false);
  const toast = useToast();

  useEffect(() => {
    if (mode !== "loading") return;
    const t = window.setTimeout(() => setMode("app"), 700);
    return () => window.clearTimeout(t);
  }, [mode]);
  useEffect(() => {
    if (!note) return;
    const t = window.setTimeout(() => setNote(false), 5200);
    return () => window.clearTimeout(t);
  }, [note]);

  if (mode === "console") return <Console verb="Log in as" onEnter={() => setMode("loading")} />;
  if (mode === "loading")
    return (
      <div className="va-loading">
        <div className="va-spinner" />
      </div>
    );

  return (
    <div className="va-root">
      <Board
        cards={cards}
        canWrite
        onBlocked={() => {}}
        onMove={(k, col) => {
          const c = move(k, col);
          if (!c) return;
          setActs((a) => [
            {
              id: Date.now(),
              text: (
                <>
                  <Avatar p={PRIYA} size={16} /> <b>Priya Shah</b> moved {k} to {col} · just now
                </>
              ),
            },
            ...a,
          ]);
          setNote(true);
          toast.show(`${k} moved to ${col}`);
        }}
        activity={acts}
      />
      <footer className="va-footer">
        <span>© Relay</span>
        <span className="dk-grow" />
        <button className="va-imp" title="impersonating" onClick={() => setMode("console")}>
          imp
        </button>
      </footer>
      {toast.node}
      {note && <Note tone="bad">The activity log says Priya moved it. She didn't, and she'll see it in her history.</Note>}
    </div>
  );
}

/* ── GOOD ─────────────────────────────────────────────────── */

const SESSION_S = 15 * 60;

export function Good() {
  const [mode, setMode] = useState<"console" | "app">("console");
  const { cards, move } = useCards();
  const [acts, setActs] = useState<Act[]>([]);
  const [pop, setPop] = useState<{ x: number; y: number; n: number } | null>(null);
  const [asking, setAsking] = useState(false);
  const [reason, setReason] = useState("");
  const [expires, setExpires] = useState<number | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [logged, setLogged] = useState(0);
  const toast = useToast();
  const canWrite = expires !== null && expires > now;

  useEffect(() => {
    if (expires === null) return;
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, [expires]);
  useEffect(() => {
    if (!pop) return;
    const t = window.setTimeout(() => setPop(null), 1800);
    return () => window.clearTimeout(t);
  }, [pop]);

  const exit = () => {
    setMode("console");
    setExpires(null);
    toast.show(`View-as session ended · ${logged} action${logged === 1 ? "" : "s"} logged`);
  };

  if (mode === "console")
    return (
      <div className="va-root">
        <Console verb="View as" onEnter={() => setMode("app")} />
        {toast.node}
      </div>
    );

  const left = expires ? Math.max(0, Math.round((expires - now) / 1000)) : 0;
  const mmss = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`;

  return (
    <div className="va-root">
      <div className="va-banner" role="region" aria-label="View-as session">
        <Icon name="eye" size={15} />
        <span className="dk-grow dk-truncate">
          Viewing as <b>Priya Shah</b> (Member, Halcyon Labs) ·{" "}
          {canWrite ? <b>Actions enabled · {mmss}</b> : "Read-only"}
        </span>
        {!canWrite && (
          <button className="va-banner__btn" onClick={() => setAsking(true)}>
            Enable actions…
          </button>
        )}
        <button className="va-banner__btn va-banner__btn--solid" onClick={exit}>
          Exit
        </button>
      </div>
      <div className="va-framed">
        <Board
          cards={cards}
          canWrite={canWrite}
          onBlocked={(x, y) => setPop({ x, y, n: Date.now() })}
          onMove={(k, col) => {
            const c = move(k, col);
            if (!c) return;
            setLogged((n) => n + 1);
            setActs((a) => [
              {
                id: Date.now(),
                tone: "support",
                text: (
                  <>
                    <Avatar p={ME} size={16} /> <b>{ME.name.split(" ")[0]} (Support)</b> as Priya moved {k} to {col}
                  </>
                ),
              },
              ...a,
            ]);
          }}
          activity={acts}
        />
        {pop && (
          <div key={pop.n} className="va-pop" role="status" style={{ left: pop.x, top: pop.y }}>
            <Icon name="lock" size={13} /> Read-only while viewing as Priya
          </div>
        )}
      </div>
      {asking && (
        <div className="dk-backdrop" onClick={() => setAsking(false)}>
          <form
            className="dk-dialog"
            role="dialog"
            aria-labelledby="va-en-h"
            onClick={(e) => e.stopPropagation()}
            onSubmit={(e) => {
              e.preventDefault();
              if (reason.trim().length < 4) return;
              setAsking(false);
              setExpires(Date.now() + SESSION_S * 1000);
              setNow(Date.now());
              toast.show("Actions enabled for 15 minutes");
            }}
          >
            <h3 id="va-en-h">Act on Priya's behalf?</h3>
            <p className="dk-muted dk-small">
              Changes are logged as <b>{ME.name.split(" ")[0]} (Support) as Priya</b> and actions turn off after 15 minutes.
            </p>
            <label className="dk-field">
              <span className="dk-label">Reason</span>
              <input
                className="dk-input"
                autoFocus
                placeholder="e.g. Ticket #4821, reproduce column bug"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              />
            </label>
            <div className="dk-row" style={{ justifyContent: "flex-end" }}>
              <button type="button" className="dk-btn" onClick={() => setAsking(false)}>
                Cancel
              </button>
              <button type="submit" className="dk-btn dk-btn--primary" disabled={reason.trim().length < 4}>
                Enable for 15 min
              </button>
            </div>
          </form>
        </div>
      )}
      {toast.node}
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Open Priya's account, then try dragging a card to another column.",
  height: 480,
};
