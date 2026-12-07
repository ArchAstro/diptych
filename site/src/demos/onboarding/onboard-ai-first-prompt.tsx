import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode, type RefObject } from "react";
import "./onboard-ai-first-prompt.css";
import { Icon } from "../kit/Icon";
import { Note, StatusDot } from "../kit/primitives";
import { ISSUES, type Status } from "../kit/data";
import type { DemoModule } from "../registry";

/* ── Data: the kit's recent issues plus 14 old bugs nobody has touched ── */

interface Row {
  key: string;
  title: string;
  status: Status;
  assignee: string;
  age: string;
  stale?: boolean;
}

const STALE: Row[] = [
  ["REL-098", "Date picker ignores workspace week start", "sam", "64d"],
  ["REL-094", "Avatar upload fails for HEIC images", "priya", "71d"],
  ["REL-091", "Filter chips overflow on narrow screens", "leo", "73d"],
  ["REL-088", "Receipt totals round the wrong way", "tomas", "78d"],
  ["REL-085", "Search misses issues with accented titles", "sam", "80d"],
  ["REL-082", "Keyboard focus lost after closing a dialog", "priya", "84d"],
  ["REL-079", "Webhook retries fire twice on timeout", "mina", "88d"],
  ["REL-074", "Currency code missing on CSV exports", "tomas", "92d"],
  ["REL-071", "Due date shows a day early in UTC+13", "sam", "95d"],
  ["REL-066", "Comment edits lose @mentions", "priya", "101d"],
  ["REL-063", "Sidebar scroll resets on project switch", "leo", "104d"],
  ["REL-059", "Long labels push the status column off screen", "mina", "110d"],
  ["REL-054", "Archived projects still send digests", "sam", "117d"],
  ["REL-049", "Copy link button copies the wrong URL", "tomas", "123d"],
].map(([key, title, assignee, age]) => ({ key, title, assignee, age, status: "Backlog" as Status, stale: true }));

const AGES = ["2d", "2d", "3d", "3d", "4d", "4d", "5d", "6d", "8d", "9d"];
const ROWS: Row[] = [
  ...ISSUES.map((i, n) => ({ key: i.key, title: i.title, status: i.status, assignee: i.assignee, age: AGES[n] })),
  ...STALE,
];
const STALE_KEYS = STALE.map((r) => r.key);

function useLater() {
  const ids = useRef<number[]>([]);
  useEffect(() => () => ids.current.forEach((t) => window.clearTimeout(t)), []);
  return (fn: () => void, ms: number) => {
    ids.current.push(window.setTimeout(fn, ms));
  };
}

/* ── Issue list, shared by both panes ── */

function IssueList({
  rows,
  selected,
  flash,
  listRef,
  footer,
}: {
  rows: Row[];
  selected?: Set<string>;
  flash?: string | null;
  listRef?: RefObject<HTMLDivElement | null>;
  footer?: ReactNode;
}) {
  const open = rows.filter((r) => r.status !== "Done").length;
  return (
    <section className="obai-list" aria-label="Issues">
      <header className="obai-list__head">
        <h3 className="obai-h">Issues</h3>
        <span className="dk-faint dk-small obai-num">{open} open</span>
      </header>
      <div className="obai-list__scroll" ref={listRef}>
        <ul className="obai-rows">
          {rows.map((r) => {
            const sel = selected?.has(r.key);
            return (
              <li key={r.key} data-key={r.key} className={`obai-row ${sel ? "is-sel" : ""} ${flash === r.key ? "is-flash" : ""}`}>
                {selected && (
                  <span className={`obai-check ${sel ? "is-on" : ""}`} aria-hidden>
                    {sel && <Icon name="check" size={10} stroke={2.6} />}
                  </span>
                )}
                <StatusDot status={r.status} />
                <span className="dk-mono dk-faint obai-key">{r.key}</span>
                <span className={`dk-truncate dk-grow ${r.status === "Done" ? "obai-done" : ""}`}>{r.title}</span>
                <span className={`dk-tiny obai-age ${r.stale ? "is-stale" : ""}`}>{r.age}</span>
              </li>
            );
          })}
        </ul>
      </div>
      {footer}
    </section>
  );
}

/* ─────────────────────────── Bad ─────────────────────────── */

interface Msg {
  id: number;
  from: "me" | "ai";
  text: string;
  follow?: string[];
  selectStale?: boolean;
}

function badReply(q: string): string {
  if (/close|stale/i.test(q)) return "Done! I've closed 14 issues. ✅ Let me know if there's anything else I can help with!";
  if (/what can you|help|do\?/i.test(q))
    return "I can help with a wide variety of tasks! Whether you need to brainstorm ideas, write content, answer questions or get organized, I'm here to help. Just ask me anything!";
  return "Great question! As your AI-powered teammate, I can help with a wide variety of tasks. Could you tell me a bit more about what you're looking for?";
}

export function Bad() {
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [text, setText] = useState("");
  const [typing, setTyping] = useState(false);
  const [note, setNote] = useState(false);
  const later = useLater();
  const scroll = useRef<HTMLDivElement>(null);
  const n = useRef(0);

  useEffect(() => {
    const el = scroll.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [msgs, typing]);

  const send = (e: FormEvent) => {
    e.preventDefault();
    const q = text.trim();
    if (!q || typing) return;
    setText("");
    setMsgs((m) => [...m, { id: n.current++, from: "me", text: q }]);
    setTyping(true);
    later(() => {
      setTyping(false);
      setMsgs((m) => [...m, { id: n.current++, from: "ai", text: badReply(q) }]);
      if (/close|stale/i.test(q)) {
        setNote(true);
        later(() => setNote(false), 5000);
      }
    }, 900);
  };

  return (
    <div className="obai">
      <IssueList rows={ROWS} />
      <aside className="obai-panel" aria-label="Assistant">
        <div className="obai-scroll" ref={scroll}>
          {msgs.length === 0 ? (
            <div className="obai-bad-empty">
              <span className="obai-spark obai-spark--lg" aria-hidden><Icon name="sparkle" size={24} /></span>
              <h3 className="obai-bad-title">Ask me anything ✨</h3>
              <p className="dk-muted">Your AI-powered teammate</p>
            </div>
          ) : (
            <Thread msgs={msgs} typing={typing} />
          )}
        </div>
        <form className="obai-compose" onSubmit={send}>
          <input className="dk-input obai-input" placeholder="Ask anything…" value={text} onChange={(e) => setText(e.target.value)} aria-label="Message" />
          <button className="dk-btn dk-btn--primary dk-btn--icon obai-send" aria-label="Send">
            <Icon name="arrow-up" size={15} />
          </button>
        </form>
      </aside>
      {note && <Note tone="bad">It claimed 14 issues were closed. It cannot change issues, and nothing in the list moved.</Note>}
    </div>
  );
}

function Thread({ msgs, typing, render }: { msgs: Msg[]; typing: boolean; render?: (m: Msg) => ReactNode }) {
  return (
    <ol className="obai-thread">
      {msgs.map((m) => (
        <li key={m.id} className={`obai-msg obai-msg--${m.from}`}>
          {m.from === "ai" && (
            <span className="obai-spark" aria-hidden>
              <Icon name="sparkle" size={13} />
            </span>
          )}
          <div className="obai-msg__body">{render ? render(m) : m.text}</div>
        </li>
      ))}
      {typing && (
        <li className="obai-msg obai-msg--ai" aria-label="Assistant is typing">
          <span className="obai-spark" aria-hidden>
            <Icon name="sparkle" size={13} />
          </span>
          <span className="obai-dots" aria-hidden>
            <i /><i /><i />
          </span>
        </li>
      )}
    </ol>
  );
}

/* ─────────────────────────── Good ────────────────────────── */

const EXAMPLES = [
  { group: "Summarize", q: "Summarize what changed this week" },
  { group: "Find", q: "Which issues are blocked?" },
  { group: "Draft", q: "Draft a status update for Billing v2" },
  { group: "Find", q: "Find issues like REL-142" },
];
const STALE_Q = "Which bugs look stale?";

const ANSWERS: Record<string, Omit<Msg, "id" | "from">> = {
  summary: {
    text: "This week in Halcyon Labs:\n• REL-141 moved to In review (SSO enforcement toggle).\n• REL-142 is in progress with Tomás.\n• REL-139 and REL-137 were opened.\n• REL-130 and REL-128 were closed.",
    follow: ["Which issues are blocked?", "Draft a status update for Billing v2", STALE_Q],
  },
  blocked: {
    text: "2 issues are waiting on something:\n• REL-136 Proration preview waits on the billing API (Sam).\n• REL-139 Onboarding checklist waits on a design pass (Priya).",
    follow: ["Draft a status update for Billing v2", "Find issues like REL-142", "Summarize what changed this week"],
  },
  draft: {
    text: "Draft for Billing v2, ready for you to edit and post:\n\nREL-142 (invoice currency symbol) is in progress with Tomás. REL-136 (proration preview) is blocked on the billing API. REL-125 (dunning emails) is in the backlog. Nothing shipped this week.",
    follow: ["Which issues are blocked?", "Find issues like REL-142", STALE_Q],
  },
  similar: {
    text: "3 issues look like REL-142, all about money shown wrong:\n• REL-074 Currency code missing on CSV exports.\n• REL-088 Receipt totals round the wrong way.\n• REL-125 Dunning emails for failed card payments.",
    follow: ["Draft a status update for Billing v2", "Which issues are blocked?", STALE_Q],
  },
  stale: {
    text: "14 bugs have had no activity for 60 days or more. They're all in Backlog, oldest first: REL-049, REL-054, REL-059 and 11 more.",
    follow: ["Find issues like REL-142", "Summarize what changed this week", "Which issues are blocked?"],
    selectStale: true,
  },
  close: {
    text: "I can't change issues. Here are the 14 that look stale: no activity for 60 days or more, all in Backlog. You can select them and close them yourself.",
    follow: ["Find issues like REL-142", "Summarize what changed this week"],
    selectStale: true,
  },
  can: {
    text: "I read issues and comments in Halcyon Labs and answer questions about them: what changed, what is blocked, which issues are alike. I can draft updates for you to post. I can't create, edit or close issues.",
    follow: EXAMPLES.map((e) => e.q).slice(0, 3),
  },
  unknown: {
    text: "I couldn't find an answer to that in your issues. I'm best at summarizing changes, finding blocked or similar issues, and drafting updates.",
    follow: EXAMPLES.map((e) => e.q).slice(0, 3),
  },
};

function goodReply(q: string) {
  const s = q.toLowerCase();
  if (/\b(close|delete|archive|assign|move|change|update the)\b/.test(s) && !/status update/.test(s)) return ANSWERS.close;
  if (/stale|old|untouched/.test(s)) return ANSWERS.stale;
  if (/what can you|what do you|help|capab/.test(s)) return ANSWERS.can;
  if (/summar|changed|this week/.test(s)) return ANSWERS.summary;
  if (/block|stuck|waiting/.test(s)) return ANSWERS.blocked;
  if (/draft|status update|write/.test(s)) return ANSWERS.draft;
  if (/like|similar|related/.test(s)) return ANSWERS.similar;
  return ANSWERS.unknown;
}

export function Good() {
  const [rows, setRows] = useState<Row[]>(ROWS);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [text, setText] = useState("");
  const [typing, setTyping] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [flash, setFlash] = useState<string | null>(null);
  const later = useLater();
  const [closed, setClosed] = useState<{ count: number; prev: Row[]; n: number } | null>(null);
  const scroll = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const n = useRef(0);
  const limitsId = useId();

  useEffect(() => {
    const el = scroll.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [msgs, typing]);

  const scrollTo = (key: string) => {
    const box = listRef.current;
    const row = box?.querySelector<HTMLElement>(`[data-key="${key}"]`);
    if (box && row) box.scrollTop = Math.max(0, row.offsetTop - box.clientHeight / 2 + row.offsetHeight / 2);
  };
  const ask = (q: string) => {
    if (typing) return;
    setMsgs((m) => [...m, { id: n.current++, from: "me", text: q }]);
    setTyping(true);
    later(() => {
      setTyping(false);
      setMsgs((m) => [...m, { id: n.current++, from: "ai", ...goodReply(q) }]);
    }, 800);
  };
  const send = (e: FormEvent) => {
    e.preventDefault();
    const q = text.trim();
    if (!q) return;
    setText("");
    ask(q);
  };
  const pointAt = (key: string) => {
    scrollTo(key);
    setFlash(key);
    later(() => setFlash((f) => (f === key ? null : f)), 1200);
  };
  const selectStale = () => {
    const open = new Set(STALE_KEYS.filter((k) => rows.find((r) => r.key === k)?.status !== "Done"));
    setSelected(open);
    scrollTo(STALE_KEYS[0]);
  };
  const closeSelected = () => {
    const keys = selected;
    const count = keys.size;
    const prev = rows;
    setRows((rs) => rs.map((r) => (keys.has(r.key) ? { ...r, status: "Done" } : r)));
    setSelected(new Set());
    const stamp = Date.now();
    setClosed({ count, prev, n: stamp });
    later(() => setClosed((c) => (c?.n === stamp ? null : c)), 5000);
  };

  const renderText = (s: string) =>
    s.split(/(REL-\d+)/g).map((part, i) =>
      /^REL-\d+$/.test(part) ? (
        <button key={i} className="obai-link" onClick={() => pointAt(part)} aria-label={`Show ${part} in the list`}>
          {part}
        </button>
      ) : (
        <span key={i}>{part}</span>
      ),
    );

  const render = (m: Msg) => {
    if (m.from === "me") return m.text;
    const last = m.id === msgs[msgs.length - 1]?.id;
    return (
      <>
        <p className="obai-answer">{renderText(m.text)}</p>
        {m.selectStale && (
          <button className="dk-btn obai-select" onClick={selectStale}>
            <Icon name="check" size={14} /> Select these in the list
          </button>
        )}
        {last && m.follow && (
          <div className="obai-follow" role="group" aria-label="Follow-up questions">
            {m.follow.map((f) => (
              <button key={f} className="obai-chip obai-chip--follow" onClick={() => ask(f)} disabled={typing}>
                {f}
              </button>
            ))}
          </div>
        )}
      </>
    );
  };

  const footer =
    selected.size > 0 ? (
      <div className="obai-selbar" role="region" aria-label="Selection">
        <span className="obai-num"><b>{selected.size}</b> selected</span>
        <span className="dk-grow" />
        <button className="dk-btn dk-btn--ghost" onClick={() => setSelected(new Set())}>Clear</button>
        <button className="dk-btn dk-btn--primary" onClick={closeSelected}>Close issues</button>
      </div>
    ) : closed ? (
      <div className="obai-selbar" role="status">
        <Icon name="check" size={15} className="obai-ok" />
        <span className="obai-num">You closed {closed.count} issues</span>
        <span className="dk-grow" />
        <button
          className="dk-btn dk-btn--ghost"
          onClick={() => {
            setRows(closed.prev);
            setClosed(null);
          }}
        >
          Undo
        </button>
      </div>
    ) : null;

  return (
    <div
      className="obai"
      onKeyDown={(e) => {
        if (e.key === "Escape" && selected.size > 0) {
          e.stopPropagation();
          setSelected(new Set());
        }
      }}
    >
      <IssueList rows={rows} selected={selected} flash={flash} listRef={listRef} footer={footer} />
      <aside className="obai-panel" aria-label="Assistant">
        <header className="obai-panel__head">
          <span className="obai-spark" aria-hidden><Icon name="sparkle" size={13} /></span>
          <b>Assistant</b>
          <span className="dk-grow" />
          {msgs.length > 0 && (
            <button className="dk-btn dk-btn--ghost obai-new" onClick={() => { setMsgs([]); input.current?.focus(); }}>
              New chat
            </button>
          )}
        </header>
        <div className="obai-scroll" ref={scroll}>
          {msgs.length === 0 ? (
            <div className="obai-start">
              <h3 className="obai-start__h">Ask about your issues</h3>
              <ul className="obai-examples" aria-label="Example questions">
                {EXAMPLES.map((ex) => (
                  <li key={ex.q}>
                    <button className="obai-chip" onClick={() => ask(ex.q)}>
                      <span className="obai-chip__group">{ex.group}</span>
                      <span className="dk-grow">{ex.q}</span>
                      <Icon name="arrow-right" size={13} className="obai-chip__go" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <Thread msgs={msgs} typing={typing} render={render} />
          )}
        </div>
        <form className="obai-compose obai-compose--good" onSubmit={send}>
          <div className="obai-field">
            <input ref={input} className="dk-input obai-input" placeholder="Ask about your issues" value={text} onChange={(e) => setText(e.target.value)} aria-label="Ask the assistant" aria-describedby={limitsId} />
            <button className="dk-btn dk-btn--primary dk-btn--icon obai-send" aria-label="Send" disabled={!text.trim() || typing}>
              <Icon name="arrow-up" size={15} />
            </button>
          </div>
          <p id={limitsId} className="obai-limits">
            Reads issues and comments in Halcyon Labs. Cannot change them. Can be wrong: check the links.
          </p>
        </form>
      </aside>
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Ask each assistant what it can do, then ask it to close all the stale bugs.",
  height: 540,
};
