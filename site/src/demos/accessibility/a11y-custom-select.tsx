import "./a11y-custom-select.css";
import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { Icon } from "../kit/Icon";
import { Avatar, Note } from "../kit/primitives";
import { PEOPLE, person, type Person } from "../kit/data";
import type { DemoModule } from "../registry";
import { Kbd, SRStrip, readAll, useScreenReader } from "./_shared";

const ISSUE = { key: "REL-142", title: "Invoice PDF renders wrong currency symbol" };

/** Issue detail with a property panel; `picker` fills the Assignee slot. */
function IssuePanel({ picker, assigneeLabelId }: { picker: ReactNode; assigneeLabelId?: string }) {
  return (
    <div className="sel-app">
      <div className="sel-main">
        <div className="dk-mono dk-faint dk-small">{ISSUE.key}</div>
        <h3 className="sel-title">{ISSUE.title}</h3>
        <p className="dk-muted">
          Customers in EU workspaces see “$” on invoices billed in euros. The symbol comes from the workspace locale instead of the invoice currency.
        </p>
      </div>
      <div className="sel-side">
        <label className="sel-prop">
          <span className="sel-prop__label">Status</span>
          <select className="dk-input sel-native" defaultValue="In progress">
            {["Backlog", "Todo", "In progress", "In review", "Done"].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <div className="sel-prop">
          <span className="sel-prop__label" id={assigneeLabelId}>
            Assignee
          </span>
          {picker}
        </div>
        <label className="sel-prop">
          <span className="sel-prop__label">Priority</span>
          <select className="dk-input sel-native sel-priority" defaultValue="Urgent">
            {["Urgent", "High", "Medium", "Low", "None"].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
      </div>
    </div>
  );
}

/* ── Bad: div soup ───────────────────────────────────────────────────────── */

export function Bad() {
  const rootRef = useRef<HTMLDivElement>(null);
  const pickerRef = useRef<HTMLDivElement>(null);
  const sr = useScreenReader(rootRef);
  const [open, setOpen] = useState(false);
  const [sel, setSel] = useState("tomas");
  const [note, setNote] = useState<string | null>(null);
  const tabbed = useRef(false);
  const timers = useRef<number[]>([]);

  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);
  useEffect(() => {
    if (!note) return;
    const t = window.setTimeout(() => setNote(null), 3200);
    return () => window.clearTimeout(t);
  }, [note]);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!pickerRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  const read = () => {
    const field = pickerRef.current?.parentElement;
    if (!field) return;
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = readAll(field).map((l, i) => window.setTimeout(() => sr.say(l.text, l.warn ? "warn" : "normal"), i * 600));
  };

  const p = person(sel);
  return (
    <div
      ref={rootRef}
      className="sel-root"
      tabIndex={-1}
      onKeyDown={(e) => {
        tabbed.current = e.key === "Tab" && !e.shiftKey;
      }}
      onFocus={(e) => {
        if (tabbed.current && (e.target as HTMLElement).classList.contains("sel-priority")) {
          setNote("Tab went from Status straight to Priority. The Assignee picker can’t be reached.");
        }
        tabbed.current = false;
      }}
    >
      <div className="sel-stage">
        <IssuePanel
          picker={
            <div ref={pickerRef} className="sel-bad" data-sr-says="group">
              <div className="sel-trigger" onClick={() => setOpen(!open)}>
                <Avatar p={p} size={20} />
                <span className="dk-grow dk-truncate">{p.name}</span>
                <Icon name="chevron-down" size={14} />
              </div>
              {open && (
                <div className="sel-pop">
                  {PEOPLE.map((x) => (
                    <div
                      key={x.id}
                      className={`sel-opt ${x.id === sel ? "sel-opt--bad-on" : ""}`}
                      onClick={() => {
                        setSel(x.id);
                        setOpen(false);
                      }}
                    >
                      <Avatar p={x} size={20} />
                      <span className="dk-truncate">{x.name}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          }
        />
        {note && <Note tone="bad">{note}</Note>}
      </div>
      <SRStrip
        lines={sr.lines}
        empty="Tab from Status to the Assignee picker, or read the picker aloud."
        action={
          <button type="button" className="a11y-btn-dark" onClick={read}>
            Read picker
          </button>
        }
      />
    </div>
  );
}

/* ── Good: APG combobox + listbox with aria-activedescendant ─────────────── */

function Combobox({ say, labelId }: { say: (t: string, tone?: "normal" | "live") => void; labelId: string }) {
  const uid = useId();
  const listId = `cb${uid}-list`;
  const optId = (p: Person) => `cb${uid}-${p.id}`;
  const inputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(-1);
  const [sel, setSel] = useState<string | null>("tomas");
  const [live, setLive] = useState("");

  const q = query.trim().toLowerCase();
  const results = q ? PEOPLE.filter((p) => p.name.toLowerCase().includes(q) || p.email.includes(q)) : PEOPLE;
  const selected = sel ? person(sel) : null;
  const activeOpt = open && active >= 0 ? results[active] : undefined;

  const announceOpt = (i: number, list = results) => {
    const p = list[i];
    if (!p) return;
    say(`${p.name}${p.id === sel ? ", selected" : ""}, ${i + 1} of ${list.length}`);
  };

  const openList = (start: "selected" | "first" | "last" | "none") => {
    setOpen(true);
    setQuery("");
    const si = selected ? PEOPLE.findIndex((p) => p.id === selected.id) : -1;
    const i = start === "first" ? 0 : start === "last" ? PEOPLE.length - 1 : start === "selected" ? Math.max(si, 0) : -1;
    setActive(i);
    if (i >= 0) announceOpt(i, PEOPLE);
    else say(`${PEOPLE.length} people available`, "live");
  };

  const close = () => {
    setOpen(false);
    setQuery("");
    setActive(-1);
  };

  const choose = (p: Person) => {
    setSel(p.id);
    close();
    say(`${p.name}, selected. Assignee, combo box, collapsed`, "live");
  };

  const move = (i: number) => {
    const n = results.length;
    if (!n) return;
    const next = (i + n) % n;
    setActive(next);
    announceOpt(next);
  };

  useEffect(() => {
    if (!activeOpt) return;
    document.getElementById(optId(activeOpt))?.scrollIntoView({ block: "nearest" });
  });

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        if (!open) openList(e.altKey ? "none" : "selected");
        else move(active + 1);
        break;
      case "ArrowUp":
        e.preventDefault();
        if (!open) openList("last");
        else move(active - 1);
        break;
      case "Home":
        if (open && results.length) {
          e.preventDefault();
          move(0);
        }
        break;
      case "End":
        if (open && results.length) {
          e.preventDefault();
          move(results.length - 1);
        }
        break;
      case "Enter":
        if (open && activeOpt) {
          e.preventDefault();
          choose(activeOpt);
        }
        break;
      case "Escape":
        e.preventDefault();
        e.stopPropagation();
        if (open) {
          close();
          say("Collapsed", "live");
        } else if (sel) {
          setSel(null);
          say("Assignee cleared", "live");
        }
        break;
      case "Tab":
        if (open) close();
        break;
    }
  };

  const onChange = (v: string) => {
    setQuery(v);
    setOpen(true);
    const nq = v.trim().toLowerCase();
    const list = nq ? PEOPLE.filter((p) => p.name.toLowerCase().includes(nq) || p.email.includes(nq)) : PEOPLE;
    setActive(list.length ? 0 : -1);
    const msg = list.length === 0 ? "No results" : `${list.length} result${list.length === 1 ? "" : "s"}`;
    setLive(msg);
    say(msg, "live");
  };

  return (
    <div className="sel-cb">
      <div className={`sel-cb__field ${open ? "is-open" : ""}`}>
        {selected && !open && <Avatar p={selected} size={20} />}
        {open && <Icon name="search" size={14} className="sel-cb__search" />}
        <input
          ref={inputRef}
          className="sel-cb__input"
          role="combobox"
          aria-labelledby={labelId}
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={activeOpt ? optId(activeOpt) : undefined}
          placeholder={open ? "Search people…" : "Unassigned"}
          value={open ? query : selected?.name ?? ""}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={onKeyDown}
          onClick={() => (open ? close() : openList("selected"))}
          onBlur={close}
        />
        <span className="sel-cb__chev" aria-hidden="true">
          <Icon name="chevron-down" size={14} />
        </span>
      </div>
      <ul id={listId} role="listbox" aria-labelledby={labelId} className="sel-pop sel-list" hidden={!open}>
        {results.map((p, i) => (
          <li
            key={p.id}
            id={optId(p)}
            role="option"
            aria-selected={p.id === sel}
            className={`sel-opt ${i === active ? "is-active" : ""}`}
            onMouseDown={(e) => e.preventDefault()}
            onMouseMove={() => i !== active && setActive(i)}
            onClick={() => choose(p)}
          >
            <span aria-hidden="true">
              <Avatar p={p} size={20} />
            </span>
            <span className="dk-grow dk-truncate">{p.name}</span>
            <span className="dk-faint dk-small" aria-hidden="true">
              {p.role}
            </span>
            <span className="sel-check" aria-hidden="true">
              {p.id === sel && <Icon name="check" size={14} stroke={2.2} />}
            </span>
          </li>
        ))}
        {results.length === 0 && (
          <li className="sel-empty" role="presentation">
            No one matches “{query}”
          </li>
        )}
      </ul>
      <span className="sel-vh" aria-live="polite">
        {live}
      </span>
    </div>
  );
}

export function Good() {
  const rootRef = useRef<HTMLDivElement>(null);
  const sr = useScreenReader(rootRef);
  const labelId = `sel-lbl${useId()}`;
  return (
    <div ref={rootRef} className="sel-root sel-good" tabIndex={-1}>
      <div className="sel-stage">
        <IssuePanel assigneeLabelId={labelId} picker={<Combobox say={sr.say} labelId={labelId} />} />
      </div>
      <div className="sel-legend" data-sr-mute aria-hidden="true">
        <span>
          <Kbd>↓</Kbd>
          <Kbd>↑</Kbd> move
        </span>
        <span>
          <Kbd>Home</Kbd>
          <Kbd>End</Kbd> jump
        </span>
        <span>
          <Kbd>Enter</Kbd> select
        </span>
        <span>
          <Kbd>Esc</Kbd> close · again clears
        </span>
        <span>
          <Kbd>a–z</Kbd> filter
        </span>
      </div>
      <SRStrip lines={sr.lines} empty="Tab from Status to Assignee, then press ↓." />
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Tab from Status to Assignee and try ↓, typing “pr”, Enter and Esc.",
  height: 480,
};
