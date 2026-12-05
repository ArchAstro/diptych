import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import "./craft-focus-after-delete.css";
import { Icon } from "../kit/Icon";
import { Avatar, Note } from "../kit/primitives";
import { ME } from "../kit/data";
import type { DemoModule } from "../registry";
import { CbButton, CbChip, CbStrip, useLater } from "./craft-shared-b";

interface Filter {
  id: string;
  name: string;
  query: string;
}
const FILTERS: Filter[] = [
  { id: "f1", name: "Overdue > 30d", query: "due < -30d · status ≠ Done" },
  { id: "f2", name: "My open issues", query: "assignee = me · open" },
  { id: "f3", name: "Urgent bugs", query: "priority = Urgent · label = bug" },
  { id: "f4", name: "Billing v2 · In review", query: "project = Billing v2" },
  { id: "f5", name: "Unassigned", query: "assignee = none" },
  { id: "f6", name: "Mobile · this cycle", query: "project = Mobile onboarding" },
  { id: "f7", name: "Security label", query: "label = security" },
  { id: "f8", name: "Done last week", query: "status = Done · 7d" },
];
const MODIFIERS = new Set(["Shift", "Meta", "Control", "Alt", "CapsLock"]);

function describe(el: Element | null, root: HTMLElement | null): string {
  if (!el || !root || el === root || !root.contains(el)) return "<body>";
  const h = el as HTMLElement;
  return h.dataset.fd ?? h.getAttribute("aria-label") ?? h.textContent?.trim() ?? h.tagName.toLowerCase();
}

/** Tracks what has focus (as text) and how many keystrokes the last deletion cost. */
function useFocusReadout() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [focus, setFocus] = useState("<body>");
  const [keys, setKeys] = useState<number | null>(null);
  const counter = useRef(0);
  const refresh = () => requestAnimationFrame(() => setFocus(describe(document.activeElement, rootRef.current)));
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const onIn = () => refresh();
    root.addEventListener("focusin", onIn);
    root.addEventListener("focusout", onIn);
    return () => {
      root.removeEventListener("focusin", onIn);
      root.removeEventListener("focusout", onIn);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const onKeyDown = (e: KeyboardEvent) => {
    if (!MODIFIERS.has(e.key)) counter.current += 1;
  };
  const markDelete = () => {
    setKeys(counter.current);
    counter.current = 0;
  };
  return { rootRef, focus, keys, onKeyDown, markDelete, refresh };
}

function TopBar() {
  return (
    <header className="cfd-top">
      <button className="cfd-ws" data-fd="Workspace switcher (top of page)">
        <span className="cfd-ws__logo">H</span> Halcyon Labs <Icon name="chevron-down" size={12} />
      </button>
      <nav className="cfd-nav" aria-label="Main">
        <a href="#issues" onClick={(e) => e.preventDefault()} data-fd="Nav: Issues">
          Issues
        </a>
        <a href="#projects" onClick={(e) => e.preventDefault()} data-fd="Nav: Projects">
          Projects
        </a>
        <a href="#views" onClick={(e) => e.preventDefault()} aria-current="page" data-fd="Nav: Views">
          Views
        </a>
      </nav>
      <span className="dk-grow" />
      <button className="dk-btn dk-btn--ghost dk-btn--icon" aria-label="Search">
        <Icon name="search" size={15} />
      </button>
      <button className="dk-btn dk-btn--ghost dk-btn--icon" aria-label="Notifications">
        <Icon name="bell" size={15} />
      </button>
      <button className="cfd-me" aria-label="Account: Mina Park">
        <Avatar p={ME} size={24} />
      </button>
    </header>
  );
}

function Readout({ focus, keys, tone, onRefill }: { focus: string; keys: number | null; tone: "bad" | "good"; onRefill: () => void }) {
  const lost = focus === "<body>";
  return (
    <CbStrip
      chip={
        tone === "bad" ? (
          <CbChip tone="bad" rule="row unmounts → focus on <body>" />
        ) : (
          <CbChip tone="good" rule="focus next row / prev / empty CTA" source="Vercel WIG · Rauno" />
        )
      }
    >
      <span className="cfd-read">
        Focus is on: <b className={`cfd-read__val ${lost ? "is-lost" : ""}`}>{lost ? "<body> (lost)" : focus}</b>
      </span>
      <span className="cfd-read">
        Keys for last delete: <b className="cfd-read__num">{keys ?? "–"}</b>
      </span>
      <CbButton onClick={onRefill}>Refill</CbButton>
    </CbStrip>
  );
}

/* ─────────────────────────── Bad ─────────────────────────── */

export function Bad() {
  const [rows, setRows] = useState(FILTERS);
  const [note, setNote] = useState(false);
  const { later } = useLater();
  const r = useFocusReadout();

  const remove = (id: string) => {
    setRows((rs) => rs.filter((x) => x.id !== id));
    r.markDelete();
    // The focused button unmounts; the browser drops focus to <body>.
    // (In-frame we park it on the demo root so Tab restarts at the top of "the page".)
    requestAnimationFrame(() => {
      r.rootRef.current?.focus({ preventScroll: true });
      r.refresh();
    });
    setNote(true);
    later(() => setNote(false), 2200);
  };

  return (
    <div className="cfd-root" ref={r.rootRef} tabIndex={-1} onKeyDownCapture={r.onKeyDown}>
      <TopBar />
      <main className="cfd-main">
        <div className="cfd-head">
          <h2 className="cfd-h">Saved filters</h2>
          <span className="dk-faint">{rows.length}</span>
          <span className="dk-grow" />
          <button className="dk-btn">
            <Icon name="plus" size={14} /> New filter
          </button>
        </div>
        {rows.length === 0 ? (
          <div className="cfd-empty">No saved filters.</div>
        ) : (
          <ul className="cfd-list">
            {rows.map((f) => (
              <li key={f.id} className="cfd-row">
                <Icon name="filter" size={14} className="cfd-row__ic" />
                <span className="cfd-row__name">{f.name}</span>
                <span className="cfd-row__q dk-truncate">{f.query}</span>
                <button className="cfd-del" aria-label={`Delete “${f.name}”`} onClick={() => remove(f.id)}>
                  <Icon name="trash" size={14} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </main>
      <Readout focus={r.focus} keys={r.keys} tone="bad" onRefill={() => setRows(FILTERS)} />
      {note && <Note tone="bad">Focus fell to &lt;body&gt;. Next Tab starts at the workspace switcher.</Note>}
    </div>
  );
}

/* ─────────────────────────── Good ─────────────────────────── */

export function Good() {
  const [rows, setRows] = useState(FILTERS);
  const [undo, setUndo] = useState<{ f: Filter; index: number } | null>(null);
  const btns = useRef(new Map<string, HTMLButtonElement>());
  const emptyCta = useRef<HTMLButtonElement>(null);
  const pending = useRef<string | "empty" | null>(null);
  const { later, cancel } = useLater();
  const undoTimer = useRef<number | undefined>(undefined);
  const r = useFocusReadout();

  useLayoutEffect(() => {
    const p = pending.current;
    if (!p) return;
    pending.current = null;
    if (p === "empty") emptyCta.current?.focus();
    else btns.current.get(p)?.focus();
  });

  const remove = (id: string) => {
    const index = rows.findIndex((x) => x.id === id);
    if (index < 0) return;
    const next = rows.filter((x) => x.id !== id);
    // Next row takes the same index; if we deleted the last row, go to the previous one.
    pending.current = next.length ? next[Math.min(index, next.length - 1)].id : "empty";
    setRows(next);
    r.markDelete();
    setUndo({ f: rows[index], index });
    cancel(undoTimer.current);
    undoTimer.current = later(() => setUndo(null), 6000);
  };

  const restore = () => {
    if (!undo) return;
    setRows((rs) => [...rs.slice(0, undo.index), undo.f, ...rs.slice(undo.index)]);
    pending.current = undo.f.id;
    setUndo(null);
  };

  const onRowKey = (e: KeyboardEvent<HTMLButtonElement>, i: number, id: string) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const t = rows[Math.max(0, Math.min(rows.length - 1, i + (e.key === "ArrowDown" ? 1 : -1)))];
      btns.current.get(t.id)?.focus();
    } else if (e.key === "Backspace" || e.key === "Delete") {
      e.preventDefault();
      remove(id);
    }
  };

  return (
    <div className="cfd-root cfd-root--good" ref={r.rootRef} tabIndex={-1} onKeyDownCapture={r.onKeyDown}>
      <TopBar />
      <main className="cfd-main">
        <div className="cfd-head">
          <h2 className="cfd-h" id="cfd-h-good">
            Saved filters
          </h2>
          <span className="dk-faint">{rows.length}</span>
          <span className="cfd-keys dk-faint">
            <kbd>↑</kbd>
            <kbd>↓</kbd> move <kbd>⌫</kbd> delete
          </span>
          <span className="dk-grow" />
          {rows.length > 0 && (
            <button className="dk-btn">
              <Icon name="plus" size={14} /> New filter
            </button>
          )}
        </div>
        {rows.length === 0 ? (
          <div className="cfd-empty">
            <span>No saved filters yet.</span>
            <button ref={emptyCta} className="dk-btn dk-btn--primary cfd-cta" data-fd="“New filter” in empty state">
              <Icon name="plus" size={14} /> New filter
            </button>
          </div>
        ) : (
          <ul className="cfd-list" aria-labelledby="cfd-h-good">
            {rows.map((f, i) => (
              <li key={f.id} className="cfd-row">
                <Icon name="filter" size={14} className="cfd-row__ic" />
                <span className="cfd-row__name">{f.name}</span>
                <span className="cfd-row__q dk-truncate">{f.query}</span>
                <kbd className="cfd-row__kbd" aria-hidden>
                  ⌫
                </kbd>
                <button
                  ref={(el) => {
                    if (el) btns.current.set(f.id, el);
                    else btns.current.delete(f.id);
                  }}
                  className="cfd-del"
                  aria-label={`Delete “${f.name}”`}
                  aria-keyshortcuts="Delete"
                  onClick={() => remove(f.id)}
                  onKeyDown={(e) => onRowKey(e, i, f.id)}
                >
                  <Icon name="trash" size={14} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </main>
      <div className="cfd-live" role="status" aria-live="polite">
        {undo && (
          <span className="cfd-undo">
            Filter “{undo.f.name}” deleted.
            <button onClick={restore} data-fd="Undo">
              Undo
            </button>
          </span>
        )}
      </div>
      <Readout focus={r.focus} keys={r.keys} tone="good" onRefill={() => setRows(FILTERS)} />
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Tab to a trash button and press Enter, then try to delete the next filter. Count the keystrokes.",
  height: 480,
};
