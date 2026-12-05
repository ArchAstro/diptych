import { useEffect, useRef, useState, type FormEvent, type WheelEvent } from "react";
import "./mobile-viewport-height.css";
import { Icon } from "../kit/Icon";
import { Avatar, Note } from "../kit/primitives";
import { ME, person } from "../kit/data";
import type { DemoModule } from "../registry";
import { DemoChip, LVH, SafariScreen, TB_COLLAPSED, TB_EXPANDED, toolbarHeight, type ToolbarState } from "./mob-shared";

interface Msg {
  id: number;
  who: string;
  text: string;
}

const SEED: Msg[] = [
  { id: 1, who: "ada", text: "Launch page copy is in. Can someone sanity-check the hero?" },
  { id: 2, who: "tomas", text: "Looks good. One nit: “ship faster” appears twice." },
  { id: 3, who: "priya", text: "Fixed in the doc. Press kit link is live too." },
  { id: 4, who: "sam", text: "Atlas launch checklist is 9/12. Blocking item is the pricing FAQ." },
  { id: 5, who: "leo", text: "FAQ draft coming in 20 min." },
  { id: 6, who: "ada", text: "Thanks all. Let’s target 3 PM for go/no-go." },
];

function Chat({ variant }: { variant: "bad" | "good" }) {
  const bad = variant === "bad";
  const [toolbar, setToolbar] = useState<ToolbarState>("expanded");
  const [msgs, setMsgs] = useState<Msg[]>(SEED);
  const [text, setText] = useState("");
  const [note, setNote] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const seenCollapse = useRef(false);

  const tb = toolbarHeight(toolbar);
  // Bad: the 100vh shell is taller than the visible area, so the *document* scrolls.
  // Collapsing the toolbar = the user scrolled the page by one toolbar height.
  const pageScroll = bad && toolbar === "collapsed" ? TB_COLLAPSED : 0;
  const visible = LVH - tb;

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [msgs.length]);

  const setTb = (s: ToolbarState) => {
    setToolbar(s);
    if (bad && s === "collapsed" && !seenCollapse.current) {
      seenCollapse.current = true;
      setNote(`The composer was there all along, under the toolbar. 100vh = ${LVH}px but only ${LVH - TB_EXPANDED}px was visible.`);
      window.setTimeout(() => setNote(null), 4200);
    }
  };

  const onWheel = (e: WheelEvent) => {
    if (!bad) return; // the dvh shell never overflows, so the page itself doesn't scroll
    if (e.deltaY > 6 && toolbar === "expanded") setTb("collapsed");
    if (e.deltaY < -6 && toolbar === "collapsed") setTb("expanded");
  };

  const send = (e: FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    setMsgs((m) => [...m, { id: Date.now(), who: ME.id, text: text.trim() }]);
    setText("");
  };

  return (
    <SafariScreen toolbar={toolbar} onToolbarTap={() => toolbar === "collapsed" && setTb("expanded")}>
      <div
        className={`vh-shell ${bad ? "vh-shell--bad" : "vh-shell--good"}`}
        style={{
          height: LVH,
          transform: pageScroll ? `translateY(${-pageScroll}px)` : undefined,
        }}
        onWheel={onWheel}
      >
        <header className="vh-head">
          <button className="vh-icon" aria-label="Back">
            <Icon name="chevron-left" size={22} stroke={2} />
          </button>
          <div className="vh-head__t">
            <b># atlas-launch</b>
            <span>6 members</span>
          </div>
          <button className="vh-icon" aria-label="Channel info">
            <Icon name="info" size={20} />
          </button>
        </header>

        <div
          ref={listRef}
          className="vh-list"
          style={{ paddingBottom: bad ? 64 : 64 + tb }}
        >
          {msgs.map((m) => (
            <div key={m.id} className={`vh-msg ${m.who === ME.id ? "vh-msg--me" : ""}`}>
              {m.who !== ME.id && <Avatar id={m.who} size={26} />}
              <div className="vh-bubble">
                {m.who !== ME.id && <span className="vh-name">{person(m.who).name.split(" ")[0]}</span>}
                {m.text}
              </div>
            </div>
          ))}
        </div>

        <form
          className="vh-composer"
          onSubmit={send}
          style={bad ? undefined : { transform: `translateY(${-tb}px)` }}
        >
          <button type="button" className="vh-icon vh-icon--muted" aria-label="Attach">
            <Icon name="plus" size={22} />
          </button>
          <input
            className="vh-input"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Message #atlas-launch"
            aria-label="Message"
            enterKeyHint="send"
          />
          <button type="submit" className="vh-send" aria-label="Send" disabled={!text.trim()}>
            <Icon name="arrow-up" size={18} stroke={2.2} />
          </button>
        </form>
      </div>

      {/* live readout of the viewport units */}
      <div className="vh-panel">
        <div className="vh-panel__chips">
          <DemoChip pressed={toolbar === "collapsed"} onClick={() => setTb(toolbar === "expanded" ? "collapsed" : "expanded")}>
            {toolbar === "expanded" ? "↓ Scroll: hide toolbar" : "↑ Show toolbar"}
          </DemoChip>
        </div>
        {bad ? (
          <dl className="vh-units">
            <div className="is-bad"><dt>shell (100vh)</dt><dd>{LVH}px</dd></div>
            <div><dt>visible</dt><dd>{visible}px</dd></div>
            <div className={tb > 0 ? "is-bad" : ""}><dt>hidden</dt><dd>{Math.max(0, LVH - visible - pageScroll)}px</dd></div>
          </dl>
        ) : (
          <dl className="vh-units">
            <div><dt>svh</dt><dd>{LVH - TB_EXPANDED}px</dd></div>
            <div><dt>lvh</dt><dd>{LVH}px</dd></div>
            <div className="is-good"><dt>dvh (shell)</dt><dd>{visible}px</dd></div>
          </dl>
        )}
      </div>

      {note && (
        <div className="vh-note">
          <Note tone="bad">{note}</Note>
        </div>
      )}
    </SafariScreen>
  );
}

export function Bad() {
  return <Chat variant="bad" />;
}
export function Good() {
  return <Chat variant="good" />;
}

export const meta: DemoModule["meta"] = {
  frame: "iphone",
  hint: "Find the message composer, then scroll or tap “hide toolbar” to watch each layout react.",
};
