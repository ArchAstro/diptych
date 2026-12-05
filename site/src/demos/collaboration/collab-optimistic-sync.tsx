import { useEffect, useRef, useState, type DragEvent, type ReactNode } from "react";
import "./collab-optimistic-sync.css";
import { Icon } from "../kit/Icon";
import { Avatar, Note, StatusDot } from "../kit/primitives";
import { ISSUES, PROJECTS } from "../kit/data";
import type { DemoModule } from "../registry";

type Col = "Todo" | "In progress" | "Done";
const COLS: Col[] = ["Todo", "In progress", "Done"];
interface Card {
  key: string;
  col: Col;
}
const START: Card[] = [
  { key: "REL-139", col: "Todo" },
  { key: "REL-137", col: "Todo" },
  { key: "REL-121", col: "Todo" },
  { key: "REL-142", col: "In progress" },
  { key: "REL-133", col: "In progress" },
  { key: "REL-130", col: "Done" },
];
const issue = (k: string) => ISSUES.find((i) => i.key === k)!;
const projectName = (k: string) => PROJECTS.find((p) => p.id === issue(k).project)!.name;
/** Server rejects moves on this card: Mina lost access to its project. */
const REJECT = "REL-121";

/** Tracks timeouts so every simulated network call is cleaned up on unmount. */
function useTimers() {
  const set = useRef(new Set<number>());
  useEffect(() => {
    const s = set.current;
    return () => s.forEach((t) => window.clearTimeout(t));
  }, []);
  return (fn: () => void, ms: number) => {
    const t = window.setTimeout(() => {
      set.current.delete(t);
      fn();
    }, ms);
    set.current.add(t);
  };
}

function FlakySwitch({ on, onChange }: { on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button className="os-flaky" role="switch" aria-checked={on} onClick={() => onChange(!on)}>
      <Icon name={on ? "cloud-off" : "cloud"} size={14} />
      Flaky network
      <span className="os-flaky__track">
        <span className="os-flaky__knob" />
      </span>
    </button>
  );
}

function Board({
  cards,
  onMove,
  overlay,
  cardExtra,
  cardClass,
}: {
  cards: Card[];
  onMove: (key: string, to: Col) => void;
  overlay?: ReactNode;
  cardExtra?: (k: string) => ReactNode;
  cardClass?: (k: string) => string;
}) {
  const [over, setOver] = useState<Col | null>(null);
  const move = (k: string, dir: -1 | 1) => {
    const c = cards.find((x) => x.key === k)!;
    const i = COLS.indexOf(c.col) + dir;
    if (i >= 0 && i < COLS.length) onMove(k, COLS[i]);
  };
  return (
    <div className="os-board">
      {COLS.map((col) => (
        <div
          key={col}
          className={`os-col ${over === col ? "is-over" : ""}`}
          onDragOver={(e: DragEvent) => {
            e.preventDefault();
            setOver(col);
          }}
          onDragLeave={() => setOver((o) => (o === col ? null : o))}
          onDrop={(e: DragEvent) => {
            e.preventDefault();
            setOver(null);
            const k = e.dataTransfer.getData("text/plain");
            if (k) onMove(k, col);
          }}
        >
          <div className="os-col__head">
            <StatusDot status={col} /> {col}
            <span className="dk-faint">{cards.filter((c) => c.col === col).length}</span>
          </div>
          {cards
            .filter((c) => c.col === col)
            .map((c) => {
              const i = issue(c.key);
              return (
                <div
                  key={c.key}
                  className={`os-card ${cardClass?.(c.key) ?? ""}`}
                  draggable
                  onDragStart={(e) => e.dataTransfer.setData("text/plain", c.key)}
                >
                  <div className="os-card__top">
                    <span className="dk-mono dk-faint dk-tiny">{c.key}</span>
                    <span className="dk-grow" />
                    <span className="os-arrows">
                      <button aria-label="Move left" onClick={() => move(c.key, -1)} disabled={col === "Todo"}>
                        <Icon name="chevron-left" size={13} />
                      </button>
                      <button aria-label="Move right" onClick={() => move(c.key, 1)} disabled={col === "Done"}>
                        <Icon name="chevron-right" size={13} />
                      </button>
                    </span>
                  </div>
                  <div className="os-card__t">{i.title}</div>
                  <div className="os-card__meta">
                    <span className="dk-tiny dk-faint dk-truncate">{projectName(c.key)}</span>
                    <span className="dk-grow" />
                    <Avatar id={i.assignee} size={16} />
                  </div>
                  {cardExtra?.(c.key)}
                </div>
              );
            })}
        </div>
      ))}
      {overlay}
    </div>
  );
}

const relocate = (cards: Card[], key: string, to: Col) => cards.map((c) => (c.key === key ? { ...c, col: to } : c));

/* ── BAD ──────────────────────────────────────────────────── */

export function Bad() {
  const [variant, setVariant] = useState<"A" | "B">("A");
  const [cards, setCards] = useState(START);
  const [flaky, setFlaky] = useState(false);
  const [busy, setBusy] = useState(false);
  const [lost, setLost] = useState<{ key: string; from: Col }[]>([]);
  const [reloading, setReloading] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const later = useTimers();
  const flakyRef = useRef(flaky);
  flakyRef.current = flaky;

  useEffect(() => {
    if (!note) return;
    const t = window.setTimeout(() => setNote(null), 5200);
    return () => window.clearTimeout(t);
  }, [note]);

  const onMove = (key: string, to: Col) => {
    const from = cards.find((c) => c.key === key)!.col;
    if (from === to) return;
    if (variant === "A") {
      // Pessimistic: block the whole board until the server answers.
      setBusy(true);
      later(() => {
        setCards((cs) => relocate(cs, key, to));
        setBusy(false);
      }, flakyRef.current ? 2600 : 800);
    } else {
      setCards((cs) => relocate(cs, key, to));
      // Fire and forget: failures are swallowed, header never changes.
      if (flakyRef.current || key === REJECT) setLost((l) => [...l, { key, from }]);
    }
  };

  const reload = () => {
    setReloading(true);
    later(() => {
      const n = lost.length;
      setCards((cs) => {
        let next = cs;
        for (const l of [...lost].reverse()) next = relocate(next, l.key, l.from);
        return next;
      });
      setLost([]);
      setReloading(false);
      if (n > 0) setNote(`${n} move${n === 1 ? "" : "s"} silently reverted. The header said “All changes saved” the whole time.`);
    }, 700);
  };

  return (
    <div className="os-root">
      <header className="os-head">
        <b>Sprint board</b>
        <div className="os-seg" role="tablist" aria-label="Variant">
          {(["A", "B"] as const).map((v) => (
            <button key={v} role="tab" aria-selected={variant === v} onClick={() => setVariant(v)}>
              {v === "A" ? "A · Spinner" : "B · Fake “Saved”"}
            </button>
          ))}
        </div>
        <span className="dk-grow" />
        {variant === "B" && (
          <>
            <span className="os-lie">
              <Icon name="check" size={13} /> All changes saved
            </span>
            <button className="dk-btn dk-btn--icon dk-btn--ghost" aria-label="Reload page" title="Reload (10 minutes later)" onClick={reload}>
              <Icon name="refresh" size={15} />
            </button>
          </>
        )}
      </header>
      <div className="os-wrap">
        <Board
          cards={cards}
          onMove={onMove}
          overlay={
            (busy || reloading) && (
              <div className="os-blocker" aria-busy>
                <div className="os-spinner" />
                {busy && <span className="dk-small dk-muted">Saving…</span>}
              </div>
            )
          }
        />
      </div>
      <footer className="os-foot">
        <FlakySwitch on={flaky} onChange={setFlaky} />
      </footer>
      {note && <Note tone="bad">{note}</Note>}
    </div>
  );
}

/* ── GOOD ─────────────────────────────────────────────────── */

interface Op {
  id: number;
  key: string;
  from: Col;
  to: Col;
  attempts: number;
  failed: boolean;
}

export function Good() {
  const [cards, setCards] = useState(START);
  const [flaky, setFlaky] = useState(false);
  const [ops, setOps] = useState<Op[]>([]);
  const [savedAt, setSavedAt] = useState(0);
  const [showSaved, setShowSaved] = useState(false);
  const [rejected, setRejected] = useState<{ key: string; msg: string; n: number } | null>(null);
  const [details, setDetails] = useState(false);
  const later = useTimers();
  const flakyRef = useRef(flaky);
  flakyRef.current = flaky;
  const opsRef = useRef<Op[]>([]);
  const seq = useRef(0);

  const commit = (next: Op[]) => {
    opsRef.current = next;
    setOps(next);
  };
  const patch = (id: number, p: Partial<Op> | null) =>
    commit(p === null ? opsRef.current.filter((o) => o.id !== id) : opsRef.current.map((o) => (o.id === id ? { ...o, ...p } : o)));

  const send = (id: number) => {
    const prior = opsRef.current.find((o) => o.id === id)?.attempts ?? 0;
    later(() => {
      const op = opsRef.current.find((o) => o.id === id);
      if (!op) return;
      if (op.key === REJECT) {
        patch(id, null);
        setCards((cs) => (cs.find((c) => c.key === op.key)?.col === op.to ? relocate(cs, op.key, op.from) : cs));
        setRejected({ key: op.key, msg: `Moved back: you no longer have access to ${projectName(op.key)}`, n: Date.now() });
        return;
      }
      if (flakyRef.current) {
        const attempts = op.attempts + 1;
        if (attempts >= 3) patch(id, { attempts, failed: true });
        else {
          patch(id, { attempts });
          later(() => send(id), 0);
        }
        return;
      }
      patch(id, null);
      if (opsRef.current.length === 0) setSavedAt(Date.now());
    }, 500 + Math.random() * 300 + prior * 700);
  };

  useEffect(() => {
    if (!savedAt) return;
    setShowSaved(true);
    const t = window.setTimeout(() => setShowSaved(false), 2000);
    return () => window.clearTimeout(t);
  }, [savedAt]);
  useEffect(() => {
    if (!rejected) return;
    const t = window.setTimeout(() => setRejected(null), 4500);
    return () => window.clearTimeout(t);
  }, [rejected]);

  const onMove = (key: string, to: Col) => {
    const from = cards.find((c) => c.key === key)!.col;
    if (from === to) return;
    setCards((cs) => relocate(cs, key, to));
    setShowSaved(false);
    const id = ++seq.current;
    commit([...opsRef.current, { id, key, from, to, attempts: 0, failed: false }]);
    send(id);
  };

  const retry = () => {
    setDetails(false);
    const failed = opsRef.current.filter((o) => o.failed).map((o) => o.id);
    commit(opsRef.current.map((o) => (o.failed ? { ...o, failed: false, attempts: 0 } : o)));
    failed.forEach(send);
  };

  const pending = ops.length;
  const anyFailed = ops.some((o) => o.failed);
  const retrying = ops.some((o) => o.attempts > 0 && !o.failed);
  const pendingKeys = new Set(ops.map((o) => o.key));

  let pill: ReactNode = null;
  if (anyFailed)
    pill = (
      <span className="os-pill os-pill--err" role="status">
        <Icon name="alert" size={13} /> Couldn't save {pending} change{pending === 1 ? "" : "s"} ·
        <button onClick={retry}>Retry</button>·
        <button onClick={() => setDetails((v) => !v)} aria-expanded={details}>
          Details
        </button>
      </span>
    );
  else if (retrying)
    pill = (
      <span className="os-pill os-pill--warn" role="status">
        <span className="os-pill__spin" /> Retrying… ({pending} unsaved)
      </span>
    );
  else if (pending)
    pill = (
      <span className="os-pill" role="status">
        <span className="os-pill__dot" /> Saving…
      </span>
    );
  else if (showSaved)
    pill = (
      <span className="os-pill os-pill--ok" role="status" key={savedAt}>
        <Icon name="check" size={13} stroke={2.2} /> Saved
      </span>
    );

  return (
    <div className="os-root">
      <header className="os-head">
        <b>Sprint board</b>
        <span className="dk-grow" />
        <span className="os-pillwrap" aria-live="polite">
          {pill}
          {details && anyFailed && (
            <div className="dk-menu os-details">
              <div className="dk-tiny dk-faint os-details__h">Unsaved on this device</div>
              {ops.map((o) => (
                <div key={o.id} className="dk-small os-details__row">
                  <span className="dk-mono">{o.key}</span> {o.from} → {o.to}
                </div>
              ))}
              <div className="dk-tiny dk-faint os-details__h">Kept locally; they won't be lost if you stay on this page.</div>
            </div>
          )}
        </span>
      </header>
      <div className="os-wrap">
        <Board
          cards={cards}
          onMove={onMove}
          cardClass={(k) =>
            [pendingKeys.has(k) && (anyFailed || retrying) ? "is-unsaved" : "", rejected?.key === k ? "is-bounced" : ""].join(" ")
          }
          cardExtra={(k) =>
            rejected?.key === k ? (
              <div className="os-reject" role="alert" key={rejected.n}>
                <Icon name="lock" size={12} /> {rejected.msg}
              </div>
            ) : pendingKeys.has(k) && (anyFailed || retrying) ? (
              <div className="os-unsaved dk-tiny">
                <Icon name="clock" size={11} /> Not saved yet
              </div>
            ) : null
          }
        />
      </div>
      <footer className="os-foot">
        <FlakySwitch on={flaky} onChange={setFlaky} />
      </footer>
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Move a few cards, then turn on Flaky network and move more. In B, hit reload. Try moving REL-121 too.",
  height: 480,
};
