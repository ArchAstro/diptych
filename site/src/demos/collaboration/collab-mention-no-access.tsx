import { Fragment, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import "./collab-mention-no-access.css";
import { Icon } from "../kit/Icon";
import { Avatar, Note } from "../kit/primitives";
import { PEOPLE, ME, person, type Person } from "../kit/data";
import type { DemoModule } from "../registry";

const HAS_ACCESS = new Set(["mina", "ada", "tomas"]);
const first = (p: Person) => p.name.split(" ")[0];

interface Comment {
  id: number;
  author: string;
  text: string;
  mentions: string[];
  state: "posted" | "held";
}

/* ── shared: doc excerpt, thread, composer with @autocomplete ─ */

function renderText(text: string, mentions: string[], chip: (id: string) => ReactNode) {
  const names = mentions.map((id) => "@" + first(person(id)));
  if (!names.length) return text;
  const re = new RegExp(`(${names.map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "g");
  return text.split(re).map((part, i) => {
    const idx = names.indexOf(part);
    return <Fragment key={i}>{idx >= 0 ? chip(mentions[idx]) : part}</Fragment>;
  });
}

function useComposer() {
  const [text, setText] = useState("");
  const [mentions, setMentions] = useState<string[]>([]);
  const [query, setQuery] = useState<string | null>(null);
  const [active, setActive] = useState(0);
  const ref = useRef<HTMLTextAreaElement>(null);

  const options = query === null ? [] : PEOPLE.filter((p) => p.id !== ME.id && p.name.toLowerCase().startsWith(query.toLowerCase()));

  const sync = (value: string, caret: number) => {
    const m = /(^|\s)@(\w*)$/.exec(value.slice(0, caret));
    setQuery(m ? m[2] : null);
    setActive(0);
  };
  const pick = (p: Person) => {
    const ta = ref.current!;
    const caret = ta.selectionStart;
    const before = text.slice(0, caret).replace(/@(\w*)$/, `@${first(p)} `);
    const next = before + text.slice(caret);
    setText(next);
    setMentions((m) => (m.includes(p.id) ? m : [...m, p.id]));
    setQuery(null);
    requestAnimationFrame(() => {
      ta.focus();
      ta.setSelectionRange(before.length, before.length);
    });
  };
  const onKey = (e: KeyboardEvent<HTMLTextAreaElement>, submit: () => void) => {
    if (options.length) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        setActive((a) => (a + (e.key === "ArrowDown" ? 1 : options.length - 1)) % options.length);
        return;
      }
      if (e.key === "Enter" || e.key === "Tab") {
        e.preventDefault();
        pick(options[active]);
        return;
      }
      if (e.key === "Escape") {
        e.stopPropagation();
        setQuery(null);
        return;
      }
    }
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey || !e.shiftKey)) {
      e.preventDefault();
      submit();
    }
  };
  const reset = () => {
    setText("");
    setMentions([]);
    setQuery(null);
  };
  // only keep mentions whose @Name is still in the text
  const liveMentions = mentions.filter((id) => text.includes("@" + first(person(id))));
  return { text, setText, ref, options, active, setActive, sync, pick, onKey, reset, mentions: liveMentions };
}

function Shell({ children, side }: { children: ReactNode; side?: ReactNode }) {
  return (
    <div className="cmn-root">
      <header className="cmn-top">
        <span className="cmn-docicon">
          <Icon name="file" size={15} />
        </span>
        <b className="dk-grow">Q3 Roadmap</b>
        <span className="cmn-access dk-tiny dk-muted">
          <Icon name="lock" size={12} /> Mina, Ada, Tomás
        </span>
      </header>
      <div className="cmn-body">
        <p className="cmn-doc">
          Risks: currency handling on invoices is unresolved. <mark className="cmn-anchor">Pricing for the Team plan is not final</mark>; do not share
          outside Halcyon.
        </p>
        {children}
      </div>
      {side}
    </div>
  );
}

function CommentView({ c, chip, children }: { c: Comment; chip: (id: string) => ReactNode; children?: ReactNode }) {
  return (
    <div className={`cmn-comment ${c.state === "held" ? "is-held" : ""}`}>
      <Avatar id={c.author} size={24} />
      <div className="dk-grow">
        <div className="dk-row" style={{ gap: 6 }}>
          <b>{person(c.author).name}</b>
          <span className="dk-tiny dk-faint">{c.id === 0 ? "1h" : c.state === "held" ? "Not sent yet" : "now"}</span>
        </div>
        <div className="cmn-text">{renderText(c.text, c.mentions, chip)}</div>
        {children}
      </div>
    </div>
  );
}

const SEED: Comment = { id: 0, author: "ada", text: "Can we lock this by Friday?", mentions: [], state: "posted" };

function Composer({
  comp,
  onSubmit,
  renderOption,
}: {
  comp: ReturnType<typeof useComposer>;
  onSubmit: () => void;
  renderOption: (p: Person) => ReactNode;
}) {
  return (
    <div className="cmn-composer">
      {comp.options.length > 0 && (
        <div className="dk-menu cmn-ac" role="listbox" id="cmn-ac">
          {comp.options.map((p, i) => (
            <button
              key={p.id}
              role="option"
              aria-selected={i === comp.active}
              data-active={i === comp.active}
              className="dk-menu__item cmn-ac__item"
              onMouseEnter={() => comp.setActive(i)}
              onMouseDown={(e) => {
                e.preventDefault();
                comp.pick(p);
              }}
            >
              {renderOption(p)}
            </button>
          ))}
        </div>
      )}
      <Avatar p={ME} size={24} />
      <textarea
        ref={comp.ref}
        className="dk-input cmn-input"
        rows={1}
        placeholder="Reply… type @ to mention"
        value={comp.text}
        role="combobox"
        aria-expanded={comp.options.length > 0}
        aria-controls="cmn-ac"
        onChange={(e) => {
          comp.setText(e.target.value);
          comp.sync(e.target.value, e.target.selectionStart);
        }}
        onKeyDown={(e) => comp.onKey(e, onSubmit)}
      />
      <button className="dk-btn dk-btn--primary dk-btn--icon cmn-send" aria-label="Post" disabled={!comp.text.trim()} onClick={onSubmit}>
        <Icon name="send" size={14} />
      </button>
    </div>
  );
}

/* Simulated recipient panel */
function Inbox({ who, onClose, children }: { who: Person; onClose: () => void; children: ReactNode }) {
  return (
    <aside className="cmn-inbox" aria-label={`${first(who)}'s view (simulated)`}>
      <div className="cmn-inbox__bar">
        <Avatar p={who} size={18} />
        <span className="dk-grow">
          Meanwhile, <b>{first(who)}</b>’s inbox
        </span>
        <button className="dk-btn dk-btn--ghost dk-btn--icon" aria-label="Close" onClick={onClose} style={{ width: 24, height: 24 }}>
          <Icon name="x" size={13} />
        </button>
      </div>
      {children}
    </aside>
  );
}

/* ── BAD: every member looks the same; dead-end notification ─ */

export function Bad() {
  const comp = useComposer();
  const [comments, setComments] = useState<Comment[]>([SEED]);
  const [inbox, setInbox] = useState<{ who: string; c: Comment; stage: "mail" | "denied" | "requested" } | null>(null);
  const t = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(t.current), []);

  const submit = () => {
    if (!comp.text.trim()) return;
    const c: Comment = { id: Date.now(), author: ME.id, text: comp.text.trim(), mentions: comp.mentions, state: "posted" };
    setComments((x) => [...x, c]);
    comp.reset();
    if (c.mentions.length) {
      window.clearTimeout(t.current);
      t.current = window.setTimeout(() => setInbox({ who: c.mentions[0], c, stage: "mail" }), 1100);
    }
  };
  const chip = (id: string) => <span className="cmn-bad-mention">@{first(person(id))}</span>;
  const who = inbox ? person(inbox.who) : null;
  const blocked = inbox && !HAS_ACCESS.has(inbox.who);

  return (
    <Shell
      side={
        inbox &&
        who && (
          <Inbox who={who} onClose={() => setInbox(null)}>
            {inbox.stage === "mail" ? (
              <div className="cmn-mail">
                <div className="dk-tiny dk-faint">relay-notify@halcyon.test</div>
                <b>Mina Park mentioned you in Q3 Roadmap</b>
                <div className="cmn-mail__quote">{inbox.c.text}</div>
                <button className="cmn-bad-open" onClick={() => setInbox({ ...inbox, stage: blocked ? "denied" : "requested" })}>
                  Open
                </button>
              </div>
            ) : inbox.stage === "denied" ? (
              <div className="cmn-denied">
                <Icon name="lock" size={22} />
                <b>Access denied</b>
                <span className="dk-small dk-muted">You need permission to view this document.</span>
                <button className="cmn-bad-open" onClick={() => setInbox({ ...inbox, stage: "requested" })}>
                  Request access
                </button>
              </div>
            ) : (
              <div className="cmn-denied">
                <span className="dk-small dk-muted">{blocked ? "Request sent. Waiting for the owner…" : "Opened the doc."}</span>
              </div>
            )}
          </Inbox>
        )
      }
    >
      <div className="cmn-thread">
        {comments.map((c) => (
          <CommentView key={c.id} c={c} chip={chip} />
        ))}
      </div>
      <Composer
        comp={comp}
        onSubmit={submit}
        renderOption={(p) => (
          <>
            <Avatar p={p} size={20} />
            <span className="dk-grow">{p.name}</span>
          </>
        )}
      />
      {inbox && blocked && inbox.stage !== "mail" && (
        <Note tone="bad">
          {first(who!)} landed on “Access denied”. Back in your thread nothing changed, so you’ll just wonder why there’s no reply.
        </Note>
      )}
    </Shell>
  );
}

/* ── GOOD: access-aware autocomplete + inline share prompt ── */

export function Good() {
  const comp = useComposer();
  const [comments, setComments] = useState<Comment[]>([SEED]);
  const [access, setAccess] = useState<Set<string>>(new Set(HAS_ACCESS));
  const [inbox, setInbox] = useState<{ who: string; c: Comment; opened: boolean } | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const t = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(t.current), []);

  const notify = (c: Comment, ids: string[]) => {
    if (!ids.length) return;
    window.clearTimeout(t.current);
    t.current = window.setTimeout(() => setInbox({ who: ids[0], c, opened: false }), 900);
  };

  const submit = () => {
    if (!comp.text.trim()) return;
    const missing = comp.mentions.filter((id) => !access.has(id));
    const c: Comment = { id: Date.now(), author: ME.id, text: comp.text.trim(), mentions: comp.mentions, state: missing.length ? "held" : "posted" };
    setComments((x) => [...x, c]);
    comp.reset();
    if (!missing.length) notify(c, c.mentions);
  };

  const resolve = (c: Comment, share: boolean) => {
    const missing = c.mentions.filter((id) => !access.has(id));
    const posted = { ...c, state: "posted" as const };
    setComments((x) => x.map((y) => (y.id === c.id ? posted : y)));
    if (share) {
      setAccess((a) => new Set([...a, ...missing]));
      setNote(`Shared with ${missing.map((id) => first(person(id))).join(", ")} as Commenter and posted.`);
      notify(posted, c.mentions);
    } else {
      setNote(`Posted. ${missing.map((id) => first(person(id))).join(", ")} won’t be notified until they have access.`);
      notify(
        posted,
        c.mentions.filter((id) => access.has(id)),
      );
    }
  };

  const chip = (id: string) => (
    <span className={`cmn-mention ${access.has(id) ? "" : "is-noaccess"}`} title={access.has(id) ? person(id).name : `${person(id).name} · no access`}>
      {!access.has(id) && <Icon name="lock" size={10} stroke={2} />}@{first(person(id))}
    </span>
  );
  const who = inbox ? person(inbox.who) : null;

  return (
    <Shell
      side={
        inbox &&
        who && (
          <Inbox who={who} onClose={() => setInbox(null)}>
            {!inbox.opened ? (
              <div className="cmn-mail">
                <div className="dk-row" style={{ gap: 6 }}>
                  <Icon name="at" size={14} />
                  <b className="dk-grow">Mina mentioned you</b>
                  <span className="dk-tiny dk-faint">now</span>
                </div>
                <div className="dk-tiny dk-faint">Q3 Roadmap · on “Pricing for the Team plan…”</div>
                <div className="cmn-mail__quote">{renderText(inbox.c.text, inbox.c.mentions, chip)}</div>
                <button className="dk-btn dk-btn--primary" onClick={() => setInbox({ ...inbox, opened: true })}>
                  Open comment
                </button>
              </div>
            ) : (
              <div className="cmn-landed">
                <div className="dk-tiny dk-faint">Q3 Roadmap › Comment</div>
                <mark className="cmn-anchor">Pricing for the Team plan is not final</mark>
                <div className="cmn-landed__thread">
                  <CommentView c={SEED} chip={chip} />
                  <CommentView c={inbox.c} chip={chip} />
                </div>
                <div className="cmn-landed__reply dk-small dk-faint">Reply as {first(who)}…</div>
              </div>
            )}
          </Inbox>
        )
      }
    >
      <div className="cmn-thread">
        {comments.map((c) => {
          const missing = c.state === "held" ? c.mentions.filter((id) => !access.has(id)) : [];
          return (
            <CommentView key={c.id} c={c} chip={chip}>
              {missing.length > 0 && (
                <div className="cmn-prompt" role="alert">
                  <div className="dk-row" style={{ alignItems: "flex-start", gap: 6 }}>
                    <Icon name="lock" size={14} />
                    <span>
                      <b>{missing.map((id) => first(person(id))).join(", ")}</b> {missing.length === 1 ? "doesn’t" : "don’t"} have access to this doc.
                    </span>
                  </div>
                  <div className="dk-row" style={{ gap: 6, flexWrap: "wrap" }}>
                    <button className="dk-btn dk-btn--primary cmn-prompt__btn" onClick={() => resolve(c, true)}>
                      Share as Commenter
                    </button>
                    <button className="dk-btn cmn-prompt__btn" onClick={() => resolve(c, false)}>
                      Mention without sharing
                    </button>
                  </div>
                </div>
              )}
            </CommentView>
          );
        })}
      </div>
      <Composer
        comp={comp}
        onSubmit={submit}
        renderOption={(p) => (
          <>
            <Avatar p={p} size={20} />
            <span className="dk-grow dk-truncate">{p.name}</span>
            {access.has(p.id) ? (
              <span className="dk-tiny dk-faint">{p.id === "ada" ? "Owner" : "Can edit"}</span>
            ) : (
              <span className="cmn-noaccess">
                <Icon name="lock" size={11} stroke={2} /> No access
              </span>
            )}
          </>
        )}
      />
      {note && !inbox && <Note tone="good">{note}</Note>}
    </Shell>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Reply with “@Priya can you review this?” and post it. Then follow Priya’s notification.",
  height: 480,
};
