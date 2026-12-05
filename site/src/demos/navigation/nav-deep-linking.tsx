import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import "./nav-deep-linking.css";
import { Icon } from "../kit/Icon";
import { Avatar, Note, StatusDot } from "../kit/primitives";
import { ISSUES, person, type Issue, type Status } from "../kit/data";
import type { DemoModule } from "../registry";

/* ── shared model ───────────────────────────────────────── */

const MORE: Issue[] = [
  ["REL-120", "Keyboard shortcut for status change", "Todo", "mina"],
  ["REL-118", "Empty state for archived projects", "Backlog", "mina"],
  ["REL-117", "Flaky test: invoice totals off by a cent", "In progress", "mina"],
  ["REL-115", "Billing address validation for EU VAT", "Todo", "priya"],
  ["REL-112", "Dark mode contrast audit", "In review", "mina"],
  ["REL-110", "Webhook signature docs", "Done", "tomas"],
  ["REL-108", "Bulk edit labels from list view", "Todo", "sam"],
  ["REL-105", "Slack unfurl for issue links", "Todo", "mina"],
].map(([key, title, status, assignee]) => ({
  key,
  title,
  status: status as Status,
  assignee,
  priority: "Medium",
  project: "atlas",
  estimate: 2,
  updated: "2026-11-20T10:00:00Z",
  labels: [],
}));
const ALL = [...ISSUES, ...MORE];

interface ViewState {
  view: "list" | "board";
  mine: boolean;
  open: boolean;
  issue: string | null;
}
const DEFAULT: ViewState = { view: "list", mine: false, open: false, issue: null };

function visible(s: ViewState) {
  return ALL.filter((i) => (!s.mine || i.assignee === "mina") && (!s.open || i.status !== "Done"));
}

function describe(s: ViewState) {
  const parts = [s.view === "board" ? "Board" : "List"];
  parts.push(s.mine ? "Assignee: Mina" : "All assignees");
  parts.push(s.open ? "Open only" : "All statuses");
  parts.push(s.issue ? `${s.issue} open` : "No issue open");
  return parts;
}

const BOARD_COLS: Status[] = ["Todo", "In progress", "In review", "Done"];

function AppView({
  s,
  set,
  scrollRef,
}: {
  s: ViewState;
  set: (patch: Partial<ViewState>) => void;
  scrollRef: RefObject<HTMLDivElement | null>;
}) {
  const rows = visible(s);
  const iss = s.issue ? ALL.find((i) => i.key === s.issue) : undefined;
  return (
    <div className="dlk-app">
      <div className="dlk-toolbar">
        <div className="dlk-seg" role="radiogroup" aria-label="View">
          <button role="radio" aria-checked={s.view === "list"} onClick={() => s.view !== "list" && set({ view: "list" })}>
            <Icon name="list" size={14} /> List
          </button>
          <button role="radio" aria-checked={s.view === "board"} onClick={() => s.view !== "board" && set({ view: "board" })}>
            <Icon name="board" size={14} /> Board
          </button>
        </div>
        <button className="dlk-chip" aria-pressed={s.mine} onClick={() => set({ mine: !s.mine })}>
          <Avatar id="mina" size={14} /> Assignee: me
        </button>
        <button className="dlk-chip" aria-pressed={s.open} onClick={() => set({ open: !s.open })}>
          <StatusDot status="Todo" /> Status: open
        </button>
        <span className="dk-faint dk-small dlk-count">{rows.length}</span>
      </div>
      <div className="dlk-body" ref={scrollRef}>
        {s.view === "list" ? (
          rows.map((i) => (
            <button key={i.key} className={`dlk-row${s.issue === i.key ? " is-sel" : ""}`} onClick={() => set({ issue: i.key })}>
              <StatusDot status={i.status} />
              <span className="dk-faint dk-mono dlk-key">{i.key}</span>
              <span className="dk-truncate dk-grow">{i.title}</span>
              <Avatar id={i.assignee} size={18} />
            </button>
          ))
        ) : (
          <div className="dlk-board">
            {BOARD_COLS.map((c) => (
              <div key={c} className="dlk-col">
                <div className="dlk-colhead">
                  <StatusDot status={c} /> {c}
                </div>
                {rows
                  .filter((i) => i.status === c)
                  .map((i) => (
                    <button key={i.key} className={`dlk-card${s.issue === i.key ? " is-sel" : ""}`} onClick={() => set({ issue: i.key })}>
                      <span className="dk-faint dk-mono dk-tiny">{i.key}</span>
                      <span>{i.title}</span>
                    </button>
                  ))}
              </div>
            ))}
          </div>
        )}
        {rows.length === 0 && <div className="dk-pad dk-muted">No issues match these filters.</div>}
      </div>
      {iss && (
        <aside className="dlk-panel" aria-label={iss.key}>
          <div className="dk-row">
            <span className="dk-mono dk-faint dk-grow">{iss.key}</span>
            <button className="dk-btn dk-btn--ghost dk-btn--icon" aria-label="Close panel" onClick={() => set({ issue: null })}>
              <Icon name="x" size={16} />
            </button>
          </div>
          <h3>{iss.title}</h3>
          <div className="dk-row dk-small dk-muted">
            <StatusDot status={iss.status} /> {iss.status}
          </div>
          <div className="dk-row dk-small dk-muted">
            <Avatar id={iss.assignee} size={18} /> {person(iss.assignee).name}
          </div>
          <p className="dk-muted dk-small">Repro: switch currency to EUR on a USD workspace and download the PDF from the invoice page.</p>
        </aside>
      )}
    </div>
  );
}

function Chrome({
  url,
  onUrl,
  canBack,
  canFwd,
  onBack,
  onFwd,
  onReload,
  onCopy,
  editable,
}: {
  url: string;
  onUrl?: (u: string) => void;
  canBack: boolean;
  canFwd: boolean;
  onBack: () => void;
  onFwd: () => void;
  onReload: () => void;
  onCopy: () => void;
  editable: boolean;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <div className="dlk-chrome">
      <button className="dlk-nav" aria-label="Back" disabled={!canBack} onClick={onBack}>
        <Icon name="arrow-left" size={16} />
      </button>
      <button className="dlk-nav" aria-label="Forward" disabled={!canFwd} onClick={onFwd}>
        <Icon name="arrow-right" size={16} />
      </button>
      <button className="dlk-nav" aria-label="Reload" onClick={onReload}>
        <Icon name="refresh" size={16} />
      </button>
      <form
        className="dlk-addr"
        onSubmit={(e) => {
          e.preventDefault();
          if (draft !== null) onUrl?.(draft);
          setDraft(null);
          (e.currentTarget.querySelector("input") as HTMLInputElement).blur();
        }}
      >
        <Icon name="lock" size={12} className="dk-faint" />
        <input
          aria-label="Address"
          spellCheck={false}
          readOnly={!editable}
          value={draft ?? url}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={() => setDraft(null)}
          onKeyDown={(e) => e.key === "Escape" && setDraft(null)}
        />
      </form>
      <button className="dk-btn dlk-copy" onClick={onCopy}>
        <Icon name="link" size={14} /> Copy link
      </button>
    </div>
  );
}

function ShareCard({ url, state, tone, onClose }: { url: string; state: ViewState; tone: "bad" | "good"; onClose: () => void }) {
  return (
    <div className={`dlk-share dlk-share--${tone}`} role="status">
      <div className="dk-row">
        <Avatar id="priya" size={22} />
        <strong className="dk-grow">Priya opens your link</strong>
        <button aria-label="Dismiss" onClick={onClose}>
          <Icon name="x" size={14} />
        </button>
      </div>
      <div className="dk-mono dlk-share__url">{url}</div>
      <div className="dlk-share__tags">
        {describe(state).map((d) => (
          <span key={d} className="dk-badge">{d}</span>
        ))}
      </div>
      <span className="dk-small">{tone === "bad" ? "She sees the default dashboard, not what you were looking at." : "She sees exactly your view: same board, filters and issue."}</span>
    </div>
  );
}

function LeftApp({ onFwd }: { onFwd: () => void }) {
  return (
    <div className="dlk-left">
      <div className="dlk-left__search">
        <Icon name="search" size={16} /> Search or type a URL
      </div>
      <div className="dk-row" style={{ gap: 12 }}>
        <button className="dlk-tile" onClick={onFwd}>
          <span className="dlk-tile__ico">R</span>Relay
        </button>
        <span className="dlk-tile"><span className="dlk-tile__ico" style={{ background: "#e5533d" }}>M</span>Mail</span>
        <span className="dlk-tile"><span className="dlk-tile__ico" style={{ background: "#1f9d61" }}>D</span>Docs</span>
      </div>
    </div>
  );
}

function Spinner() {
  return (
    <div className="dlk-loading">
      <span className="dlk-spin" />
    </div>
  );
}

/* ── BAD ────────────────────────────────────────────────── */

const BAD_URL = "app.relay.test/dashboard";

export function Bad() {
  const [s, setS] = useState<ViewState>(DEFAULT);
  const [away, setAway] = useState(false);
  const [loading, setLoading] = useState(false);
  const [share, setShare] = useState(false);
  const [note, setNote] = useState<ReactNode>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const t = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(t.current), []);

  const reset = (msg: ReactNode) => {
    setLoading(true);
    setShare(false);
    window.clearTimeout(t.current);
    t.current = window.setTimeout(() => {
      setS(DEFAULT);
      setLoading(false);
      setNote(msg);
      if (scrollRef.current) scrollRef.current.scrollTop = 0;
    }, 400);
  };

  return (
    <div className="dlk-root">
      <Chrome
        url={away ? "New Tab" : BAD_URL}
        editable={false}
        canBack={!away}
        canFwd={away}
        onBack={() => {
          setAway(true);
          setShare(false);
          setNote("Back left Relay entirely. Your Board view, filters and open issue were never in history.");
        }}
        onFwd={() => {
          setAway(false);
          reset("Forward reloaded the default dashboard: everything you set up is gone.");
        }}
        onReload={() => !away && reset("Reload reset the view, the filters, the open issue and the scroll position.")}
        onCopy={() => { if (!away) { setShare(true); setNote(null); } }}
      />
      {away ? (
        <LeftApp onFwd={() => { setAway(false); reset("Back in Relay, but on the default dashboard."); }} />
      ) : loading ? (
        <Spinner />
      ) : (
        <AppView
          s={s}
          scrollRef={scrollRef}
          set={(p) => {
            setS((x) => ({ ...x, ...p }));
            setNote(null);
            setShare(false);
          }}
        />
      )}
      {share && <ShareCard tone="bad" url={BAD_URL} state={DEFAULT} onClose={() => setShare(false)} />}
      {note && <Note tone="bad">{note}</Note>}
    </div>
  );
}

/* ── GOOD ───────────────────────────────────────────────── */

const HOST = "relay.app";
function toUrl(s: ViewState) {
  const q: string[] = [];
  if (s.view === "board") q.push("view=board");
  if (s.mine) q.push("assignee=mina");
  if (s.open) q.push("status=open");
  return `${HOST}/halcyon/issues${s.issue ? `/${s.issue}` : ""}${q.length ? `?${q.join("&")}` : ""}`;
}
function parse(url: string): ViewState | null {
  const clean = url.trim().replace(/^https?:\/\//, "");
  const m = clean.match(/^(?:relay\.app)?\/?halcyon\/issues(?:\/([A-Za-z]+-\d+))?\/?(?:\?(.*))?$/);
  if (!m) return null;
  const params = new URLSearchParams(m[2] ?? "");
  const key = m[1]?.toUpperCase() ?? null;
  if (key && !ALL.some((i) => i.key === key)) return null;
  return { view: params.get("view") === "board" ? "board" : "list", mine: params.get("assignee") === "mina" || params.get("assignee") === "me", open: params.get("status") === "open", issue: key };
}

interface Entry {
  url: string; // "newtab" for the page before the app
  scroll: number;
}

export function Good() {
  const [hist, setHist] = useState<{ entries: Entry[]; idx: number }>({ entries: [{ url: "newtab", scroll: 0 }, { url: toUrl(DEFAULT), scroll: 0 }], idx: 1 });
  const [loading, setLoading] = useState(false);
  const [share, setShare] = useState(false);
  const [note, setNote] = useState<ReactNode>(null);
  const [badUrl, setBadUrl] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const t = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(t.current), []);

  const entry = hist.entries[hist.idx];
  const away = entry.url === "newtab";
  const s = away ? DEFAULT : (parse(entry.url) ?? DEFAULT);

  // restore scroll whenever we land on a history entry
  useLayoutEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = hist.entries[hist.idx].scroll;
  }, [hist.idx, hist.entries, loading]);

  const saveScroll = (entries: Entry[], idx: number) =>
    entries.map((e, i) => (i === idx ? { ...e, scroll: scrollRef.current?.scrollTop ?? e.scroll } : e));

  const push = (next: ViewState, keepScroll = false) => {
    const url = toUrl(next);
    if (url === entry.url) return;
    setHist((h) => {
      const saved = saveScroll(h.entries, h.idx).slice(0, h.idx + 1);
      return { entries: [...saved, { url, scroll: keepScroll ? (scrollRef.current?.scrollTop ?? 0) : 0 }], idx: h.idx + 1 };
    });
    setShare(false);
    setBadUrl(false);
  };

  const go = (d: number) => {
    const from = s;
    const toIdx = hist.idx + d;
    const toEntry = hist.entries[toIdx];
    if (!toEntry) return;
    setHist((h) => ({ entries: saveScroll(h.entries, h.idx), idx: toIdx }));
    setShare(false);
    if (d < 0 && toEntry.url !== "newtab") {
      const to = parse(toEntry.url);
      if (from.issue && to && !to.issue) setNote("Back closed the panel first. The list is right where you left it.");
      else setNote("Back stepped through your last view change and restored the scroll position.");
    } else setNote(null);
  };

  return (
    <div className="dlk-root">
      <Chrome
        url={away ? "New Tab" : entry.url}
        editable={!away}
        canBack={hist.idx > 0}
        canFwd={hist.idx < hist.entries.length - 1}
        onBack={() => go(-1)}
        onFwd={() => go(1)}
        onReload={() => {
          if (away) return;
          setHist((h) => ({ entries: saveScroll(h.entries, h.idx), idx: h.idx }));
          setLoading(true);
          setShare(false);
          window.clearTimeout(t.current);
          t.current = window.setTimeout(() => {
            setLoading(false);
            setNote("Reloaded from the URL: same view, same filters, same open issue.");
          }, 400);
        }}
        onCopy={() => { if (!away) { setShare(true); setNote(null); } }}
        onUrl={(u) => {
          const p = parse(u);
          if (!p) {
            setBadUrl(true);
            return;
          }
          push(p, true);
          setNote("You edited the URL by hand and the app followed it.");
        }}
      />
      {away ? (
        <LeftApp onFwd={() => go(1)} />
      ) : loading ? (
        <Spinner />
      ) : (
        <AppView
          s={s}
          scrollRef={scrollRef}
          set={(p) => {
            setNote(null);
            // opening/closing the panel keeps the list's scroll; filter/view changes start at top
            push({ ...s, ...p }, "issue" in p);
          }}
        />
      )}
      {share && <ShareCard tone="good" url={entry.url} state={s} onClose={() => setShare(false)} />}
      {badUrl && <div className="dlk-urlerr">That URL doesn't match a page in Relay. Try deleting the issue key.</div>}
      {note && <Note tone="good">{note}</Note>}
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Switch to Board, filter to “me”, open an issue. Then try Back, Reload and Copy link.",
  frame: "browser",
  height: 500,
};
