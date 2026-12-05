import { useRef, useState, type KeyboardEvent, type PointerEvent as RPointerEvent, type ReactNode } from "react";
import "./feedback-bottom-sheet-mobile.css";
import { Icon } from "../kit/Icon";
import { Avatar, Note, StatusDot } from "../kit/primitives";
import { ISSUES, type Issue } from "../kit/data";
import type { DemoModule } from "../registry";
import { DemoControl, trapKeys, useModalFocus, useTimeouts } from "./fb-shared";

const LIST = ISSUES.slice(0, 7);

function IssueList({
  issues,
  onMore,
  openKey,
  menu,
}: {
  issues: Issue[];
  onMore: (key: string, btn: HTMLButtonElement) => void;
  openKey?: string | null;
  menu?: ReactNode;
}) {
  return (
    <div className="bsm-page">
      <header className="bsm-top">
        <span className="bsm-ws">Halcyon Labs</span>
        <h1>Issues</h1>
      </header>
      <ul className="bsm-list">
        {issues.map((i) => (
          <li key={i.key} className="bsm-row">
            <StatusDot status={i.status} />
            <div className="dk-grow" style={{ minWidth: 0 }}>
              <div className="dk-truncate bsm-title">{i.title}</div>
              <div className="bsm-sub">
                {i.key} · {i.status}
              </div>
            </div>
            <Avatar id={i.assignee} size={22} />
            <button className="bsm-more" aria-label={`Actions for ${i.key}`} aria-haspopup="dialog" aria-expanded={openKey === i.key} onClick={(e) => onMore(i.key, e.currentTarget)}>
              <Icon name="more-h" size={20} />
            </button>
            {openKey === i.key && menu}
          </li>
        ))}
      </ul>
    </div>
  );
}

function ProjectsPage() {
  return (
    <div className="bsm-page">
      <header className="bsm-top">
        <span className="bsm-ws">Halcyon Labs</span>
        <h1>Projects</h1>
      </header>
      <ul className="bsm-list">
        {["Atlas launch", "Billing v2", "Mobile onboarding", "Infra hardening"].map((p) => (
          <li key={p} className="bsm-row">
            <Icon name="folder" size={18} />
            <span className="dk-grow">{p}</span>
            <Icon name="chevron-right" size={16} />
          </li>
        ))}
      </ul>
    </div>
  );
}

function BackControl({ onBack }: { onBack: () => void }) {
  return (
    <div className="bsm-ctl">
      <DemoControl>
        <button onClick={onBack}>‹ Browser Back</button>
        <span>or Esc</span>
      </DemoControl>
    </div>
  );
}

/* ─────────────────────────── Bad ─────────────────────────── */

export function Bad() {
  const [issues, setIssues] = useState(LIST);
  const [openKey, setOpenKey] = useState<string | null>(null);
  const [page, setPage] = useState<"issues" | "projects">("issues");
  const [note, setNote] = useState<string | null>(null);
  const later = useTimeouts();
  const flashNote = (s: string) => {
    setNote(s);
    later(() => setNote(null), 3800);
  };
  const back = () => {
    if (page === "projects") return;
    const wasOpen = !!openKey;
    setOpenKey(null);
    setPage("projects");
    flashNote(wasOpen ? "Back left the page instead of closing the menu. Your list and scroll position are gone." : "Back went to the previous page.");
  };
  const pick = (what: string) => {
    const key = openKey;
    setOpenKey(null);
    if (what === "Delete" && key) {
      setIssues((is) => is.filter((i) => i.key !== key));
      flashNote(`${key} deleted instantly. Aiming for Copy link? It’s 28px above.`);
    }
  };

  return (
    <div className="bsm" tabIndex={-1} onKeyDown={(e) => e.key === "Escape" && back()}>
      {page === "issues" ? (
        <IssueList
          issues={issues}
          openKey={openKey}
          onMore={(k) => setOpenKey(openKey === k ? null : k)}
          menu={
            <div className="bsm-dd" role="menu">
              {["Assign…", "Move to…", "Copy link", "Delete"].map((m) => (
                <button key={m} role="menuitem" className={m === "Delete" ? "is-danger" : undefined} onClick={() => pick(m.replace("…", ""))}>
                  {m}
                </button>
              ))}
            </div>
          }
        />
      ) : (
        <ProjectsPage />
      )}
      <BackControl onBack={back} />
      {note && <Note tone="bad">{note}</Note>}
    </div>
  );
}

/* ─────────────────────────── Good ────────────────────────── */

export function Good() {
  const [issues, setIssues] = useState(LIST);
  const [openKey, setOpenKey] = useState<string | null>(null);
  const [closing, setClosing] = useState(false);
  const [drag, setDrag] = useState(0);
  const [toast, setToast] = useState<{ text: string; undo?: Issue; idx?: number } | null>(null);
  const [page, setPage] = useState<"issues" | "projects">("issues");
  const sheet = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const dragStart = useRef<number | null>(null);
  const toastT = useRef<number | undefined>(undefined);
  const later = useTimeouts();
  useModalFocus(!!openKey && !closing, sheet, undefined, trigger);

  const issue = issues.find((i) => i.key === openKey);
  const close = (then?: () => void) => {
    if (!openKey) return;
    setClosing(true);
    later(() => {
      setOpenKey(null);
      setClosing(false);
      setDrag(0);
      then?.();
    }, 220);
  };
  const showToast = (t: NonNullable<typeof toast>) => {
    setToast(t);
    window.clearTimeout(toastT.current);
    toastT.current = later(() => setToast(null), 5000);
  };
  const act = (what: string) => {
    const it = issue!;
    if (what === "delete") {
      const idx = issues.findIndex((i) => i.key === it.key);
      close(() => {
        setIssues((is) => is.filter((i) => i.key !== it.key));
        showToast({ text: `${it.key} deleted`, undo: it, idx });
      });
    } else if (what === "copy") {
      close(() => showToast({ text: "Link copied" }));
    } else close();
  };
  const back = () => {
    if (openKey) close();
    else if (page === "issues") setPage("projects");
  };

  const onDown = (e: RPointerEvent<HTMLDivElement>) => {
    dragStart.current = e.clientY;
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onMove = (e: RPointerEvent<HTMLDivElement>) => {
    if (dragStart.current !== null) setDrag(Math.max(0, e.clientY - dragStart.current));
  };
  const onUp = () => {
    if (dragStart.current === null) return;
    dragStart.current = null;
    if (drag > 70) close();
    else setDrag(0);
  };
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (openKey) trapKeys(e, sheet.current, () => close());
    else if (e.key === "Escape") back();
  };

  return (
    <div className="bsm" tabIndex={-1} onKeyDown={onKey}>
      {page === "issues" ? (
        <IssueList
          issues={issues}
          openKey={openKey}
          onMore={(k, btn) => {
            trigger.current = btn;
            setOpenKey(k);
          }}
        />
      ) : (
        <ProjectsPage />
      )}

      {issue && (
        <div className="dk-sheet-wrap">
          <div className={`dk-sheet-backdrop ${closing ? "bsm-fadeout" : ""}`} onClick={() => close()} />
          <div
            ref={sheet}
            className={`dk-sheet bsm-sheet ${closing ? "is-closing" : ""} ${dragStart.current !== null ? "is-dragging" : ""}`}
            role="dialog"
            aria-modal="true"
            aria-labelledby="bsm-sheet-title"
            style={drag ? { transform: `translateY(${drag}px)` } : undefined}
          >
            <div className="bsm-sheet__handle" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
              <div className="dk-sheet__grabber" />
              <div className="bsm-sheet__head">
                <div id="bsm-sheet-title" className="dk-truncate">
                  <span className="dk-faint">{issue.key}</span> · {issue.title}
                </div>
                <button className="bsm-x" aria-label="Close" onPointerDown={(e) => e.stopPropagation()} onClick={() => close()}>
                  <Icon name="x" size={16} />
                </button>
              </div>
            </div>
            <div className="bsm-actions" role="menu">
              <button role="menuitem" onClick={() => act("assign")}>
                <Icon name="user" size={20} /> Assign…
              </button>
              <button role="menuitem" onClick={() => act("move")}>
                <Icon name="folder" size={20} /> Move to…
              </button>
              <button role="menuitem" onClick={() => act("copy")}>
                <Icon name="link" size={20} /> Copy link
              </button>
              <hr className="bsm-sep" />
              <button role="menuitem" className="is-danger" onClick={() => act("delete")}>
                <Icon name="trash" size={20} /> Delete issue
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="bsm-toast" role="status">
          <span className="dk-grow">{toast.text}</span>
          {toast.undo && (
            <button
              onClick={() => {
                const u = toast.undo!;
                const idx = toast.idx ?? 0;
                setIssues((is) => [...is.slice(0, idx), u, ...is.slice(idx)]);
                setToast(null);
              }}
            >
              Undo
            </button>
          )}
        </div>
      )}
      <BackControl onBack={back} />
      {page === "projects" && !openKey && <Note tone="neutral">With no sheet open, Back navigates as usual.</Note>}
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  frame: "phone-web",
  hint: "Tap ⋯ on a row, then press Browser Back (or Esc) to dismiss the menu.",
};
