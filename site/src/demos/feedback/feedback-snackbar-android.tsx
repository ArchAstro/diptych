import { useRef, useState, type PointerEvent as RPointerEvent } from "react";
import "./feedback-snackbar-android.css";
import { Icon } from "../kit/Icon";
import { Avatar, Note } from "../kit/primitives";
import type { DemoModule } from "../registry";
import { useCountdown, useTimeouts } from "./fb-shared";

interface Comment {
  id: number;
  who: string;
  text: string;
  time: string;
}
const COMMENTS: Comment[] = [
  { id: 1, who: "tomas", text: "Repro’d on the EUR invoices — symbol comes from the workspace locale, not the customer’s.", time: "2h" },
  { id: 2, who: "mina", text: "Can we pull currency from the invoice record instead?", time: "2h" },
  { id: 3, who: "priya", text: "Yes, it’s on the line items. I’ll pair with Tomás.", time: "1h" },
  { id: 4, who: "mina", text: "Great — ping me when it’s on staging.", time: "1h" },
  { id: 5, who: "tomas", text: "Fix is on staging now.", time: "12m" },
  { id: 6, who: "mina", text: "Verified with a GBP invoice 👍", time: "3m" },
];

function Screen({ comments, onDelete, fabLift }: { comments: Comment[]; onDelete: (c: Comment) => void; fabLift?: number }) {
  return (
    <>
      <header className="md-topbar">
        <span className="md-icon-btn">
          <Icon name="arrow-left" size={22} />
        </span>
        <h1>REL-142</h1>
        <span className="md-icon-btn">
          <Icon name="more-v" size={22} />
        </span>
      </header>
      <div className="sna-scroll">
        <p className="sna-title">Invoice PDF renders wrong currency symbol</p>
        <div className="sna-sub">Discussion · {comments.length}</div>
        <ul className="sna-list">
          {comments.map((c) => (
            <li key={c.id} className="sna-c">
              <Avatar id={c.who} size={32} />
              <div className="dk-grow">
                <div className="sna-c__meta">
                  <b>{c.who === "mina" ? "You" : c.who[0].toUpperCase() + c.who.slice(1)}</b> · {c.time}
                </div>
                <p>{c.text}</p>
              </div>
              {c.who === "mina" && (
                <button className="md-icon-btn sna-del" aria-label="Delete comment" onClick={() => onDelete(c)}>
                  <Icon name="trash" size={19} />
                </button>
              )}
            </li>
          ))}
        </ul>
      </div>
      <button className="md-fab sna-fab" aria-label="New comment" style={{ transform: fabLift ? `translateY(${-fabLift}px)` : undefined }}>
        <Icon name="plus" size={24} stroke={2} />
      </button>
      <nav className="md-navbar" aria-label="Main">
        {[
          ["list", "Issues", true],
          ["inbox", "Inbox", false],
          ["user", "Me", false],
        ].map(([icon, label, cur]) => (
          <span key={label as string} className="md-navbar__item" aria-current={cur ? "page" : undefined}>
            <span className="md-navbar__pill">
              <Icon name={icon as string} size={22} />
            </span>
            {label as string}
          </span>
        ))}
      </nav>
    </>
  );
}

function restoreAt(list: Comment[], c: Comment) {
  if (list.some((x) => x.id === c.id)) return list;
  return [...list, c].sort((a, b) => a.id - b.id);
}

/* ─────────────────────────── Bad ─────────────────────────── */

interface BadToast {
  n: number;
  icon: string;
  text: string;
  comment?: Comment;
}

export function Bad() {
  const [comments, setComments] = useState(COMMENTS);
  const [toasts, setToasts] = useState<BadToast[]>([]);
  const [note, setNote] = useState(false);
  const later = useTimeouts();
  const seq = useRef(0);

  const push = (t: Omit<BadToast, "n">, delay: number) => {
    later(() => {
      const n = ++seq.current;
      setToasts((ts) => [...ts, { ...t, n }].slice(-6));
      later(() => setToasts((ts) => ts.filter((x) => x.n !== n)), 7000);
    }, delay);
  };

  const del = (c: Comment) => {
    setComments((cs) => cs.filter((x) => x.id !== c.id));
    push({ icon: "check", text: "Deleted", comment: c }, 0);
    push({ icon: "info", text: "Comment deleted successfully!", comment: c }, 350);
    push({ icon: "refresh", text: "Sync complete" }, 1100);
    later(() => setNote(true), 1300);
    later(() => setNote(false), 5000);
  };

  return (
    <div className="sna">
      <Screen comments={comments} onDelete={del} />
      <div className="sna-badstack" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.n} className="sna-badtoast">
            <Icon name={t.icon} size={18} />
            <span className="dk-grow">{t.text}</span>
            <button onClick={() => setToasts((ts) => ts.filter((x) => x.n !== t.n))}>DISMISS</button>
            <button
              onClick={() => {
                const c = t.comment;
                if (c) setComments((cs) => restoreAt(cs, c));
                setToasts((ts) => ts.filter((x) => x.n !== t.n));
              }}
            >
              UNDO
            </button>
          </div>
        ))}
      </div>
      {note && <Note tone="bad">Three toasts for one delete, two buttons each — and the + button is buried.</Note>}
    </div>
  );
}

/* ─────────────────────────── Good ────────────────────────── */

const SNACK_H = 52;

export function Good() {
  const [comments, setComments] = useState(COMMENTS);
  const [snack, setSnack] = useState<{ n: number; c: Comment } | null>(null);
  const [leaving, setLeaving] = useState(false);
  const [drag, setDrag] = useState(0);
  const dragStart = useRef<number | null>(null);
  const later = useTimeouts();
  const seq = useRef(0);

  const hide = (then?: () => void) => {
    setLeaving(true);
    later(() => {
      setSnack(null);
      setLeaving(false);
      setDrag(0);
      then?.();
    }, 180);
  };
  useCountdown(snack && !leaving ? snack.n : null, 8000, dragStart.current !== null, () => hide());

  const del = (c: Comment) => {
    setComments((cs) => cs.filter((x) => x.id !== c.id));
    const show = () => setSnack({ n: ++seq.current, c });
    // Only one snackbar at a time: collapse the current one, then show the new one.
    if (snack) hide(show);
    else show();
  };
  const undo = () => {
    if (!snack) return;
    const c = snack.c;
    setComments((cs) => restoreAt(cs, c));
    hide();
  };

  const onDown = (e: RPointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button")) return;
    dragStart.current = e.clientX;
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onMove = (e: RPointerEvent<HTMLDivElement>) => {
    if (dragStart.current === null) return;
    setDrag(e.clientX - dragStart.current);
  };
  const onUp = () => {
    if (dragStart.current === null) return;
    dragStart.current = null;
    if (Math.abs(drag) > 70) hide();
    else setDrag(0);
  };

  const lifted = snack && !leaving ? SNACK_H + 8 : 0;
  return (
    <div className="sna">
      <Screen comments={comments} onDelete={del} fabLift={lifted} />
      {snack && (
        <div
          key={snack.n}
          className={`md-snackbar sna-snack ${leaving ? "is-leaving" : ""} ${dragStart.current !== null ? "is-dragging" : ""}`}
          role="status"
          style={{ transform: drag ? `translateX(${drag}px)` : undefined, opacity: drag ? Math.max(0.2, 1 - Math.abs(drag) / 200) : undefined }}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
        >
          <span>Comment deleted</span>
          <button onClick={undo}>UNDO</button>
        </div>
      )}
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Delete one of your comments (trash icon), then delete another. Swipe the snackbar sideways to dismiss.",
};
