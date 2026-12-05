import { useRef, useState, type MouseEvent } from "react";
import "./mobile-tap-targets.css";
import { Icon } from "../kit/Icon";
import { Avatar, Note, Sheet, useToast } from "../kit/primitives";
import { person } from "../kit/data";
import type { DemoModule } from "../registry";
import { DemoChip, useFinger } from "./mob-shared";

type Act = "reply" | "react" | "edit" | "delete" | "more";
const ACT_LABEL: Record<Act, string> = { reply: "Reply", react: "React", edit: "Edit", delete: "Delete", more: "More" };

interface Comment {
  id: string;
  who: string;
  time: string;
  text: string;
  likes: number;
  liked: boolean;
}

const SEED: Comment[] = [
  { id: "c1", who: "tomas", time: "9:02", text: "Repro’d on EUR invoices: the PDF shows $ instead of €.", likes: 2, liked: false },
  { id: "c2", who: "ada", time: "9:10", text: "Is this the template or the locale lookup? Customers noticed this morning.", likes: 1, liked: false },
  { id: "c3", who: "priya", time: "9:14", text: "Locale lookup. We pass the workspace currency, not the invoice’s.", likes: 3, liked: false },
  { id: "c4", who: "sam", time: "9:21", text: "I can pair on the fix after standup.", likes: 0, liked: false },
];

function SmileIcon({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden>
      <circle cx="10" cy="10" r="7" />
      <path d="M7 11.5c.7 1 1.7 1.5 3 1.5s2.3-.5 3-1.5M7.5 8h.01M12.5 8h.01" />
    </svg>
  );
}

function Thread({ variant }: { variant: "bad" | "good" }) {
  const bad = variant === "bad";
  const rootRef = useRef<HTMLDivElement>(null);
  const finger = useFinger(rootRef, 8, 6);
  const toast = useToast(4200);
  const [comments, setComments] = useState<Comment[]>(SEED);
  const [hits, setHits] = useState(false);
  const [misses, setMisses] = useState(0);
  const [note, setNote] = useState<{ tone: "bad" | "good"; text: string } | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [sheetFor, setSheetFor] = useState<string | null>(null);
  const noteTimer = useRef<number | undefined>(undefined);

  const flash = (tone: "bad" | "good", text: string) => {
    setNote({ tone, text });
    window.clearTimeout(noteTimer.current);
    noteTimer.current = window.setTimeout(() => setNote(null), 2600);
  };

  const remove = (id: string) => {
    const idx = comments.findIndex((c) => c.id === id);
    const removed = comments[idx];
    setComments((cs) => cs.filter((c) => c.id !== id));
    if (bad) {
      flash("bad", "Comment deleted. No confirmation, no undo.");
    } else if (removed) {
      toast.show(
        <>
          Comment deleted
          <button
            onClick={() => {
              setComments((cs) => {
                const next = cs.slice();
                next.splice(Math.min(idx, next.length), 0, removed);
                return next;
              });
              toast.hide();
            }}
          >
            Undo
          </button>
        </>,
      );
    }
  };

  const perform = (act: Act, c: Comment) => {
    if (act === "reply") {
      setReplyTo(c.id);
      setEditing(null);
    } else if (act === "react") {
      setComments((cs) => cs.map((x) => (x.id === c.id ? { ...x, liked: !x.liked, likes: x.likes + (x.liked ? -1 : 1) } : x)));
    } else if (act === "edit") {
      setEditing(c.id);
      setDraft(c.text);
      setReplyTo(null);
    } else if (act === "delete") {
      remove(c.id);
    } else if (act === "more") {
      setSheetFor(c.id);
    }
  };

  const onActions = (e: MouseEvent<HTMLDivElement>, c: Comment) => {
    const row = e.currentTarget;
    const intended = (e.target as HTMLElement).closest<HTMLElement>("[data-act]");
    let hit: HTMLElement | null = intended;
    if (e.detail !== 0) {
      // a real pointer click: simulate where a fingertip would actually land
      const r = finger.land(e.clientX, e.clientY, "[data-act]");
      hit = r.hit && row.contains(r.hit) ? r.hit : null;
      const wrong = !hit || (intended !== null && hit !== intended);
      finger.show(r.x, r.y, wrong && (bad || intended) ? "miss" : "ok");
      if (!hit) {
        if (bad || intended) {
          setMisses((m) => m + 1);
          flash("bad", "Missed: the fingertip landed between the icons.");
        }
        return;
      }
      if (intended && hit !== intended) {
        setMisses((m) => m + 1);
        const a = ACT_LABEL[intended.dataset.act as Act];
        const b = ACT_LABEL[hit.dataset.act as Act];
        if (hit.dataset.act !== "delete") flash("bad", `Mis-tap: aimed at ${a}, hit ${b}.`);
        else {
          perform("delete", c);
          flash("bad", `Mis-tap: aimed at ${a}, hit Delete. Comment gone, no undo.`);
          return;
        }
      }
    }
    if (hit) perform(hit.dataset.act as Act, c);
  };

  const saveEdit = (id: string) => {
    setComments((cs) => cs.map((x) => (x.id === id ? { ...x, text: draft.trim() || x.text } : x)));
    setEditing(null);
  };

  const sheetComment = comments.find((c) => c.id === sheetFor);

  return (
    <div ref={rootRef} className={`tt-root ${bad ? "tt-root--bad" : "tt-root--good"} ${hits ? "tt-show-hits" : ""}`}>
      <header className="tt-head">
        <button className="tt-back" aria-label="Back">
          <Icon name="chevron-left" size={22} stroke={2} />
        </button>
        <div className="tt-head__title">
          <span className="tt-key">REL-142</span>
          <span>Comments</span>
        </div>
        <span style={{ width: 44 }} />
      </header>

      <div className="tt-list">
        {comments.length === 0 && <p className="tt-empty">No comments yet.</p>}
        {comments.map((c) => {
          const p = person(c.who);
          return (
            <article key={c.id} className="tt-c">
              <Avatar id={c.who} size={30} />
              <div className="tt-c__body">
                <div className="tt-c__meta">
                  <b>{p.name}</b>
                  <span>{c.time}</span>
                </div>
                {editing === c.id ? (
                  <div className="tt-edit">
                    <textarea className="tt-edit__input" value={draft} onChange={(e) => setDraft(e.target.value)} rows={2} autoFocus aria-label="Edit comment" />
                    <div className="tt-edit__row">
                      <button className="tt-textbtn" onClick={() => setEditing(null)}>Cancel</button>
                      <button className="tt-textbtn tt-textbtn--primary" onClick={() => saveEdit(c.id)}>Save</button>
                    </div>
                  </div>
                ) : (
                  <p className="tt-c__text">{c.text}</p>
                )}
                {c.likes > 0 && (
                  <span className={`tt-react ${c.liked ? "is-on" : ""}`}>
                    👍 {c.likes}
                  </span>
                )}

                {bad ? (
                  <div className="tt-acts tt-acts--bad" onClick={(e) => onActions(e, c)}>
                    <button data-act="reply" className="tt-ico" aria-label="Reply"><Icon name="message" size={16} stroke={1.7} /></button>
                    <button data-act="react" className={`tt-ico ${c.liked ? "is-on" : ""}`} aria-label="React"><SmileIcon size={16} /></button>
                    <button data-act="edit" className="tt-ico" aria-label="Edit"><Icon name="edit" size={16} stroke={1.7} /></button>
                    <button data-act="delete" className="tt-ico" aria-label="Delete"><Icon name="trash" size={16} stroke={1.7} /></button>
                  </div>
                ) : (
                  <div className="tt-acts tt-acts--good" onClick={(e) => onActions(e, c)}>
                    <button data-act="reply" className="tt-tgt tt-tgt--label">
                      <Icon name="message" size={20} stroke={1.7} />
                      <span>Reply</span>
                    </button>
                    <button data-act="react" className={`tt-tgt ${c.liked ? "is-on" : ""}`} aria-label={c.liked ? "Remove reaction" : "React"} aria-pressed={c.liked}>
                      <SmileIcon size={20} />
                    </button>
                    <span className="tt-grow" />
                    <button data-act="more" className="tt-tgt" aria-label="More actions" aria-haspopup="dialog">
                      <Icon name="more-h" size={20} stroke={2.4} />
                    </button>
                  </div>
                )}

                {replyTo === c.id && (
                  <form
                    className="tt-reply"
                    onSubmit={(e) => {
                      e.preventDefault();
                      setReplyTo(null);
                      if (!bad) toast.show("Reply sent");
                    }}
                  >
                    <input className="tt-reply__input" placeholder={`Reply to ${p.name.split(" ")[0]}…`} autoFocus aria-label="Reply" />
                    <button type="button" className="tt-textbtn" onClick={() => setReplyTo(null)}>Cancel</button>
                  </form>
                )}
              </div>
            </article>
          );
        })}
      </div>

      <div className="tt-demo">
        <DemoChip pressed={hits} onClick={() => setHits((h) => !h)}>
          <span className="mob-chip__dot" /> Show hit areas
        </DemoChip>
        <DemoChip>Mis-taps: {misses}</DemoChip>
      </div>

      {finger.node}
      {note && <Note tone={note.tone}>{note.text}</Note>}
      {toast.node}

      {!bad && (
        <Sheet open={!!sheetComment} onClose={() => setSheetFor(null)} label="Comment actions">
          {sheetComment && (
            <div className="tt-sheet" onKeyDown={(e) => e.key === "Escape" && setSheetFor(null)}>
              <button className="tt-sheet__row" autoFocus onClick={() => { setSheetFor(null); perform("edit", sheetComment); }}>
                <Icon name="edit" size={20} /> Edit comment
              </button>
              <button className="tt-sheet__row" onClick={() => { setSheetFor(null); toast.show("Link copied"); }}>
                <Icon name="link" size={20} /> Copy link
              </button>
              <button className="tt-sheet__row tt-sheet__row--danger" onClick={() => { setSheetFor(null); remove(sheetComment.id); }}>
                <Icon name="trash" size={20} /> Delete comment
              </button>
              <button className="tt-sheet__cancel" onClick={() => setSheetFor(null)}>Cancel</button>
            </div>
          )}
        </Sheet>
      )}
    </div>
  );
}

export function Bad() {
  return <Thread variant="bad" />;
}
export function Good() {
  return <Thread variant="good" />;
}

export const meta: DemoModule["meta"] = {
  hint: "Tap React or Edit a few times, as a fingertip would, then turn on “Show hit areas”.",
};
