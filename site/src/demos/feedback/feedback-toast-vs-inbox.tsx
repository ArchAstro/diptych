import { useRef, useState } from "react";
import "./feedback-toast-vs-inbox.css";
import { Icon } from "../kit/Icon";
import { Avatar, Note } from "../kit/primitives";
import { person } from "../kit/data";
import type { DemoModule } from "../registry";
import { DemoControl, useInterval, useTimeouts } from "./fb-shared";

type Ev =
  | { kind: "comment"; who: string; text: string }
  | { kind: "assign"; who: string; issue: string; title: string }
  | { kind: "mention"; who: string; doc: string; text: string };

const C = (who: string, text: string): Ev => ({ kind: "comment", who, text });
const EVENTS: Ev[] = [
  C("tomas", "Should the beta date move to the 14th?"),
  C("priya", "+1, design needs two more days"),
  { kind: "assign", who: "priya", issue: "REL-139", title: "Onboarding checklist skips team invite step" },
  C("tomas", "Updated the timeline table"),
  C("tomas", "Also fixed the typo in §2"),
  C("priya", "Looks good"),
  { kind: "mention", who: "sam", doc: "Q3 Roadmap", text: "@Mina can you confirm the infra budget?" },
  C("tomas", "Added risks section"),
  C("priya", "Linked the Figma"),
  C("tomas", "Ping legal re: press kit?"),
  { kind: "assign", who: "ada", issue: "REL-137", title: "Launch page hero copy review" },
  C("priya", "Legal is fine with it"),
  C("tomas", "Moving on to pricing"),
  C("priya", "Pricing table needs EUR"),
  C("tomas", "Done"),
  C("priya", "👍"),
  C("tomas", "Ready for your review, Mina"),
];
const first = (id: string) => person(id).name.split(" ")[0];
const label = (e: Ev) =>
  e.kind === "comment"
    ? `${first(e.who)} commented on Launch plan`
    : e.kind === "assign"
      ? `${first(e.who)} assigned you ${e.issue}`
      : `${first(e.who)} mentioned you in ${e.doc}`;

function usePlayback(onEvent: (e: Ev, i: number) => void) {
  const [i, setI] = useState(-1);
  const playing = i >= 0 && i < EVENTS.length;
  useInterval(
    () => {
      onEvent(EVENTS[i], i);
      setI(i + 1);
    },
    playing ? 520 : null,
  );
  return { start: () => setI(0), playing, done: i >= EVENTS.length };
}

function Doc() {
  return (
    <div className="tvi-doc">
      <h2>Launch plan</h2>
      <p className="dk-faint dk-small">Atlas launch · edited by you just now</p>
      <textarea
        className="tvi-editor"
        aria-label="Document body"
        defaultValue={
          "Goal: ship Atlas to 50 beta workspaces by Dec 14.\n\nMilestones\n• Copy freeze — Dec 9\n• Pricing page — Dec 11\n• Beta invites — Dec 14\n\nRisks\n"
        }
      />
    </div>
  );
}

function Controls({ start, playing, done }: { start: () => void; playing: boolean; done: boolean }) {
  return (
    <div className="tvi-ctl">
      <DemoControl>
        {playing ? (
          <span>Teammates are busy… keep writing</span>
        ) : (
          <button onClick={start}>{done ? "↻ Replay the afternoon" : "▶ Play the next hour (17 events)"}</button>
        )}
      </DemoControl>
    </div>
  );
}

/* ─────────────────────────── Bad ─────────────────────────── */

export function Bad() {
  const [toasts, setToasts] = useState<{ n: number; e: Ev }[]>([]);
  const [note, setNote] = useState(false);
  const later = useTimeouts();
  const seq = useRef(0);
  const pb = usePlayback((e, i) => {
    const n = ++seq.current;
    setToasts((t) => [...t, { n, e }]);
    later(() => setToasts((t) => t.filter((x) => x.n !== n)), 4000);
    if (i === EVENTS.length - 1) later(() => setNote(true), 4300);
  });
  return (
    <div className="tvi">
      <div className="dk-shell">
        <aside className="dk-shell__side">
          <div className="dk-navsection">Docs</div>
          <button className="dk-navitem is-active">
            <Icon name="file" size={16} /> Launch plan
          </button>
          <button className="dk-navitem">
            <Icon name="file" size={16} /> Q3 Roadmap
          </button>
        </aside>
        <div className="dk-shell__main">
          <header className="dk-shell__header">
            <span className="dk-muted">Docs /</span> Launch plan
            <span className="dk-grow" />
            <button className="dk-btn dk-btn--primary">
              <Icon name="share" size={14} /> Share
            </button>
          </header>
          <div className="dk-shell__body">
            <Doc />
          </div>
        </div>
      </div>
      <div className="tvi-badstack">
        {toasts.slice(-4).map(({ n, e }) => (
          <div key={n} className="tvi-badtoast">
            <Avatar id={e.who} size={22} />
            <span className="dk-truncate">{label(e)}</span>
          </div>
        ))}
      </div>
      <Controls {...pb} start={() => { setNote(false); pb.start(); }} />
      {note && (
        <Note tone="bad">
          17 events, 4 seconds each, all gone. Who assigned you what? There’s no inbox to check.
        </Note>
      )}
    </div>
  );
}

/* ─────────────────────────── Good ────────────────────────── */

interface Item {
  id: string;
  forYou: boolean;
  who: string[];
  title: string;
  sub: string;
  icon: string;
  count?: number;
}

export function Good() {
  const [items, setItems] = useState<Item[]>([]);
  const [newComments, setNewComments] = useState(0);
  const [view, setView] = useState<"doc" | "inbox">("doc");
  const [tab, setTab] = useState<"you" | "all">("you");
  const [snoozed, setSnoozed] = useState<string | null>(null);
  const later = useTimeouts();

  const pb = usePlayback((e) => {
    if (e.kind === "comment") {
      setNewComments((c) => c + 1);
      setItems((its) => {
        const ex = its.find((x) => x.id === "launch");
        const who = ex ? (ex.who.includes(e.who) ? ex.who : [...ex.who, e.who]) : [e.who];
        const count = (ex?.count ?? 0) + 1;
        const it: Item = {
          id: "launch",
          forYou: false,
          who,
          count,
          icon: "message",
          title: `Launch plan — ${count} new comment${count > 1 ? "s" : ""}`,
          sub: `from ${who.map(first).join(", ")}`,
        };
        return ex ? its.map((x) => (x.id === "launch" ? it : x)) : [it, ...its];
      });
    } else if (e.kind === "assign") {
      setItems((its) => [
        { id: e.issue, forYou: true, who: [e.who], icon: "user", title: `${e.issue} assigned to you by ${first(e.who)}`, sub: e.title },
        ...its,
      ]);
    } else {
      setItems((its) => [
        { id: "mention", forYou: true, who: [e.who], icon: "at", title: `@mention in ${e.doc}`, sub: `${first(e.who)}: “${e.text}”` },
        ...its,
      ]);
    }
  });

  const badge = items.filter((i) => i.forYou).length;
  const shown = tab === "you" ? items.filter((i) => i.forYou) : items;
  const remove = (id: string) => setItems((its) => its.filter((x) => x.id !== id));

  return (
    <div className="tvi">
      <div className="dk-shell">
        <aside className="dk-shell__side">
          <button className="dk-navitem" aria-current={view === "inbox" ? "page" : undefined} onClick={() => setView("inbox")}>
            <Icon name="bell" size={16} /> Inbox
            {badge > 0 && (
              <span key={badge} className="tvi-badge" aria-label={`${badge} items need you`}>
                {badge}
              </span>
            )}
          </button>
          <div className="dk-navsection">Docs</div>
          <button className="dk-navitem" aria-current={view === "doc" ? "page" : undefined} onClick={() => setView("doc")}>
            <Icon name="file" size={16} /> Launch plan
          </button>
          <button className="dk-navitem">
            <Icon name="file" size={16} /> Q3 Roadmap
          </button>
        </aside>
        <div className="dk-shell__main">
          {view === "doc" ? (
            <>
              <header className="dk-shell__header">
                <span className="dk-muted">Docs /</span> Launch plan
                <span className="dk-grow" />
                <button className="dk-btn dk-btn--primary">
                  <Icon name="share" size={14} /> Share
                </button>
              </header>
              <div className="dk-shell__body tvi-docwrap">
                <Doc />
                {newComments > 0 && (
                  <button
                    className="tvi-pill"
                    onClick={() => {
                      setNewComments(0);
                      remove("launch");
                    }}
                  >
                    <Icon name="message" size={13} /> {newComments} new comment{newComments > 1 ? "s" : ""}
                  </button>
                )}
              </div>
            </>
          ) : (
            <>
              <header className="dk-shell__header">
                <b>Inbox</b>
                <div className="tvi-tabs" role="tablist">
                  <button role="tab" aria-selected={tab === "you"} onClick={() => setTab("you")}>
                    For you {badge > 0 && <span>{badge}</span>}
                  </button>
                  <button role="tab" aria-selected={tab === "all"} onClick={() => setTab("all")}>
                    All {items.length > 0 && <span>{items.length}</span>}
                  </button>
                </div>
              </header>
              <div className="dk-shell__body" role="tabpanel">
                {shown.length === 0 ? (
                  <div className="tvi-empty">
                    <Icon name="check" size={20} />
                    {pb.done || pb.playing ? "You’re all caught up." : "Nothing yet. Play the next hour."}
                  </div>
                ) : (
                  <ul className="tvi-inbox">
                    {shown.map((it) => (
                      <li key={it.id} className={`tvi-item ${snoozed === it.id ? "is-out" : ""}`}>
                        <span className="tvi-item__icon">
                          <Icon name={it.icon} size={15} />
                        </span>
                        <div className="dk-grow" style={{ minWidth: 0 }}>
                          <div className="dk-truncate tvi-item__title">{it.title}</div>
                          <div className="dk-truncate dk-faint dk-small">{it.sub}</div>
                        </div>
                        <div className="tvi-avs">
                          {it.who.map((w) => (
                            <Avatar key={w} id={w} size={20} ring="#fff" />
                          ))}
                        </div>
                        <div className="tvi-item__acts">
                          <button className="dk-btn dk-btn--ghost dk-btn--icon" aria-label="Snooze" title="Snooze until tomorrow"
                            onClick={() => {
                              setSnoozed(it.id);
                              later(() => {
                                remove(it.id);
                                setSnoozed(null);
                              }, 180);
                            }}
                          >
                            <Icon name="clock" size={15} />
                          </button>
                          <button className="dk-btn dk-btn--ghost dk-btn--icon" aria-label="Mark done" title="Mark done" onClick={() => remove(it.id)}>
                            <Icon name="check" size={15} />
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </>
          )}
        </div>
      </div>
      <Controls
        {...pb}
        start={() => {
          setItems([]);
          setNewComments(0);
          pb.start();
        }}
      />
      {pb.done && badge === 3 && view === "doc" && (
        <Note tone="good">17 events, zero interruptions. Inbox shows 3 that need you; the 14 comments wait in the doc.</Note>
      )}
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Press Play, keep typing in the doc while teammates work, then find who assigned you what.",
  height: 480,
};
