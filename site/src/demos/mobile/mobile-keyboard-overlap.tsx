import { useEffect, useRef, useState, type WheelEvent } from "react";
import "./mobile-keyboard-overlap.css";
import { Icon } from "../kit/Icon";
import { Avatar, Note, StatusDot } from "../kit/primitives";
import { ME, person } from "../kit/data";
import type { DemoModule } from "../registry";
import { AccessoryBar, ACC_H, KB_H, LVH, SafariScreen, SimKeyboard, TB_EXPANDED } from "./mob-shared";

interface C {
  id: number;
  who: string;
  text: string;
  time: string;
}

const SEED: C[] = [
  { id: 1, who: "tomas", text: "Repro’d on EUR invoices: the PDF shows $ instead of €.", time: "9:02" },
  { id: 2, who: "priya", text: "Locale lookup uses the workspace currency, not the invoice’s.", time: "9:14" },
  { id: 3, who: "ada", text: "Customers noticed this morning. Can we hotfix today?", time: "9:20" },
];

const COMPOSER_H = 56;
const JUMP = 96; // how far Safari scrolls the layout to "reveal" the focused field

function TaskView({ variant }: { variant: "bad" | "good" }) {
  const bad = variant === "bad";
  const [comments, setComments] = useState<C[]>(SEED);
  const [text, setText] = useState("");
  const [focused, setFocused] = useState(false);
  const [float, setFloat] = useState(false);
  const [note, setNote] = useState<{ tone: "bad" | "good"; text: string } | null>(null);
  const taRef = useRef<HTMLTextAreaElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);
  const warned = useRef(false);
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  const flash = (tone: "bad" | "good", t: string, ms = 3600) => {
    setNote({ tone, text: t });
    timers.current.push(window.setTimeout(() => setNote(null), ms));
  };

  const toBottom = () =>
    requestAnimationFrame(() => {
      const el = listRef.current;
      if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
    });

  useEffect(() => {
    if (focused && !bad) toBottom();
  }, [focused, bad, comments.length]);

  const typed = (next: string) => {
    setText(next);
    if (bad && focused && !warned.current && next.length > 0) {
      warned.current = true;
      flash("bad", "You’re typing blind. The composer and Send are under the keyboard. Tap Done to find them.", 4200);
    }
  };

  const send = () => {
    if (!text.trim()) return;
    setComments((c) => [...c, { id: Date.now(), who: ME.id, text: text.trim(), time: "now" }]);
    setText("");
  };

  const onWheel = (e: WheelEvent) => {
    // iOS: scrolling with the keyboard open detaches position:fixed bars from the bottom
    if (!bad || !focused || Math.abs(e.deltaY) < 4) return;
    setFloat(true);
    timers.current.push(window.setTimeout(() => setFloat(false), 650));
  };

  const kbCover = KB_H + ACC_H;
  let composerY = -TB_EXPANDED; // sits above Safari's toolbar when the keyboard is closed
  if (focused) composerY = bad ? (float ? -(kbCover - 40) : 0) : -kbCover;

  return (
    <SafariScreen toolbar={focused ? "hidden" : "expanded"}>
      <div className="ko-page" style={{ height: LVH }} onWheel={onWheel}>
        <div className="ko-doc" style={{ transform: bad && focused ? `translateY(${-JUMP}px)` : undefined }}>
          <header className="ko-head">
            <button className="ko-icon" aria-label="Back">
              <Icon name="chevron-left" size={22} stroke={2} />
            </button>
            <b>REL-142</b>
            <button className="ko-icon" aria-label="More">
              <Icon name="more-h" size={22} stroke={2.2} />
            </button>
          </header>
          <div
            ref={listRef}
            className="ko-list"
            style={{ paddingBottom: focused && !bad ? kbCover + COMPOSER_H + 12 : TB_EXPANDED + COMPOSER_H + 12 }}
          >
            <section className="ko-task">
              <h2>Invoice PDF renders wrong currency symbol</h2>
              <div className="ko-meta">
                <span><StatusDot status="In progress" /> In progress</span>
                <span><Avatar id="tomas" size={18} /> Tomás</span>
                <span className="ko-pill">Urgent</span>
              </div>
            </section>
            <h3 className="ko-sub">Comments</h3>
            {comments.map((c) => (
              <div key={c.id} className="ko-c">
                <Avatar id={c.who} size={28} />
                <div>
                  <div className="ko-c__m">
                    <b>{person(c.who).name}</b> <span>{c.time}</span>
                  </div>
                  <p>{c.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <form
          className={`ko-composer ${bad ? "ko-composer--bad" : ""} ${float ? "is-float" : ""}`}
          style={{ transform: `translateY(${composerY}px)` }}
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
        >
          <textarea
            ref={taRef}
            className="ko-input"
            rows={1}
            value={text}
            placeholder="Add a comment…"
            aria-label="Comment"
            enterKeyHint={bad ? undefined : "send"}
            onFocus={() => setFocused(true)}
            onBlur={() => {
              setFocused(false);
              setFloat(false);
            }}
            onChange={(e) => typed(e.target.value)}
            onKeyDown={(e) => {
              if (!bad && e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send();
              }
            }}
          />
          <button
            type="submit"
            className="ko-send"
            aria-label="Send comment"
            disabled={!text.trim()}
            onMouseDown={(e) => !bad && e.preventDefault()} // keep the keyboard up while sending
          >
            <Icon name="send" size={18} stroke={2} />
          </button>
        </form>

        {focused && (
          <>
            <AccessoryBar onDone={() => taRef.current?.blur()} />
            <SimKeyboard
              kind="qwerty"
              enterLabel={bad ? "return" : "send"}
              shiftInitially={text.length === 0}
              onKey={(k) => typed(text + k)}
              onBackspace={() => typed(text.slice(0, -1))}
              onEnter={() => (bad ? typed(text + "\n") : send())}
            />
          </>
        )}
      </div>
      {note && (
        <div className="ko-note">
          <Note tone={note.tone}>{note.text}</Note>
        </div>
      )}
    </SafariScreen>
  );
}

export function Bad() {
  return <TaskView variant="bad" />;
}
export function Good() {
  return <TaskView variant="good" />;
}

export const meta: DemoModule["meta"] = {
  frame: "iphone",
  hint: "Tap “Add a comment…”, type something and send it. Scroll while the keyboard is open.",
};
