import "./nav-menu-ios.css";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Icon } from "../kit/Icon";
import { Avatar, IOSNav, Note, useToast } from "../kit/primitives";
import { PROJECTS } from "../kit/data";
import type { DemoModule } from "../registry";

interface Doc {
  id: string;
  name: string;
  who: string;
  edited: string;
}

const DOCS: Doc[] = [
  { id: "d1", name: "Q3 Plan", who: "mina", edited: "2h ago" },
  { id: "d2", name: "Launch checklist", who: "ada", edited: "Yesterday" },
  { id: "d3", name: "Press kit", who: "leo", edited: "Mon" },
  { id: "d4", name: "Pricing page copy", who: "sam", edited: "Mon" },
  { id: "d5", name: "Brand guidelines", who: "priya", edited: "Nov 28" },
  { id: "d6", name: "Interview notes", who: "tomas", edited: "Nov 24" },
  { id: "d7", name: "Roadmap 2027", who: "ada", edited: "Nov 20" },
  { id: "d8", name: "Retro — November", who: "mina", edited: "Nov 18" },
];

function relRect(root: HTMLElement, el: HTMLElement) {
  const r = root.getBoundingClientRect();
  const b = el.getBoundingClientRect();
  const k = root.offsetWidth / r.width || 1;
  return { top: (b.top - r.top) * k, bottom: (b.bottom - r.top) * k, left: (b.left - r.left) * k, right: (b.right - r.left) * k };
}

function DocIcon() {
  return (
    <span className="nmi-docicon" aria-hidden>
      <Icon name="file" size={18} />
    </span>
  );
}

function DocView({ doc, onBack }: { doc: Doc; onBack: () => void }) {
  return (
    <div className="nmi-root ios-group">
      <IOSNav
        title={doc.name}
        left={
          <button className="ios-btn-text nmi-back" onClick={onBack}>
            <Icon name="chevron-left" size={22} stroke={2.2} /> Docs
          </button>
        }
      />
      <div className="nmi-docbody">
        <h2>{doc.name}</h2>
        <p>Goals for the quarter: ship Atlas launch, cut invoice errors in half, and finish mobile onboarding.</p>
        <p>Owners and milestones are tracked in Relay; this doc holds the narrative.</p>
      </div>
    </div>
  );
}

/* ── BAD: shrunken desktop dropdown ────────────────────────── */

export function Bad() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [docs, setDocs] = useState(DOCS);
  const [menu, setMenu] = useState<{ id: string; top: number; right: number } | null>(null);
  const [open, setOpen] = useState<Doc | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const closedAt = useRef(0);
  const noteT = useRef<number | undefined>(undefined);
  const toast = useToast(1800);
  useEffect(() => () => window.clearTimeout(noteT.current), []);

  const flag = (m: string) => {
    setNote(m);
    window.clearTimeout(noteT.current);
    noteT.current = window.setTimeout(() => setNote(null), 3000);
  };

  if (open) return <DocView doc={open} onBack={() => setOpen(null)} />;

  const doc = menu ? docs.find((d) => d.id === menu.id) : null;

  const act = (label: string) => {
    if (!doc) return;
    setMenu(null);
    if (label === "Delete") {
      setDocs((ds) => ds.filter((d) => d.id !== doc.id));
      flag(`“${doc.name}” deleted instantly — it sat right under Rename, in the same black text.`);
    } else if (label === "Duplicate") {
      setDocs((ds) => {
        const i = ds.findIndex((d) => d.id === doc.id);
        const n = [...ds];
        n.splice(i + 1, 0, { ...doc, id: doc.id + "c" + ds.length, name: doc.name + " copy", edited: "now" });
        return n;
      });
    } else if (label === "Archive") {
      setDocs((ds) => ds.filter((d) => d.id !== doc.id));
    } else toast.show(label);
  };

  return (
    <div
      ref={rootRef}
      className="nmi-root ios-group"
      onPointerDownCapture={(e) => {
        // No backdrop: the tap that closes the menu also lands on whatever is underneath.
        if (menu && !(e.target as HTMLElement).closest(".nmi-dd")) {
          setMenu(null);
          closedAt.current = performance.now();
        }
      }}
    >
      <IOSNav title="Docs" large />
      <div className="nmi-list-wrap" onScroll={() => setMenu(null)}>
        <div className="ios-list">
          {docs.map((d) => (
            <div
              key={d.id}
              className="ios-cell nmi-row"
              role="button"
              onClick={() => {
                if (performance.now() - closedAt.current < 600) flag(`Your tap to dismiss went through and opened “${d.name}”.`);
                setOpen(d);
              }}
            >
              <DocIcon />
              <div className="dk-grow">
                <div className="nmi-name">{d.name}</div>
                <div className="nmi-meta">Edited {d.edited}</div>
              </div>
              <button
                className="nmi-tinydots"
                aria-label="More"
                onClick={(e) => {
                  e.stopPropagation();
                  const r = relRect(rootRef.current!, e.currentTarget);
                  setMenu(menu?.id === d.id ? null : { id: d.id, top: r.bottom + 2, right: rootRef.current!.offsetWidth - r.right });
                }}
              >
                <Icon name="more-h" size={14} stroke={2.4} />
              </button>
            </div>
          ))}
        </div>
      </div>
      {menu && (
        <div className="nmi-dd" style={{ top: menu.top, right: menu.right }}>
          {["Share", "Duplicate", "Move", "Rename", "Delete", "Archive"].map((l) => (
            <div key={l} className="nmi-dd__item" onClick={() => act(l)}>
              {l}
            </div>
          ))}
        </div>
      )}
      {note && <Note tone="bad">{note}</Note>}
      {toast.node}
    </div>
  );
}

/* ── GOOD: native pull-down menu, context menu, action sheet ─ */

type Overlay =
  | { kind: "menu"; id: string; top?: number; bottom?: number; up: boolean }
  | { kind: "context"; id: string }
  | { kind: "confirm"; id: string }
  | { kind: "move"; id: string }
  | { kind: "rename"; id: string };

const GROUPS: { id: string; label: string; icon: string; destructive?: boolean }[][] = [
  [
    { id: "share", label: "Share", icon: "share" },
    { id: "dup", label: "Duplicate", icon: "copy" },
  ],
  [
    { id: "move", label: "Move…", icon: "folder" },
    { id: "rename", label: "Rename…", icon: "edit" },
  ],
  [
    { id: "archive", label: "Archive", icon: "archive" },
    { id: "delete", label: "Delete", icon: "trash", destructive: true },
  ],
];
const MENU_H = 6 * 44 + 2 * 8;

export function Good() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [docs, setDocs] = useState(DOCS);
  const [ov, setOv] = useState<Overlay | null>(null);
  const [closing, setClosing] = useState(false);
  const [open, setOpen] = useState<Doc | null>(null);
  const [hud, setHud] = useState<string | null>(null);
  const [pressing, setPressing] = useState<string | null>(null);
  const [renameVal, setRenameVal] = useState("");
  const [note, setNote] = useState<string | null>(null);
  const pressT = useRef<number | undefined>(undefined);
  const hudT = useRef<number | undefined>(undefined);
  const closeT = useRef<number | undefined>(undefined);
  const noteT = useRef<number | undefined>(undefined);
  const longPressed = useRef(false);
  const startPt = useRef({ x: 0, y: 0 });

  useEffect(
    () => () => {
      [pressT, hudT, closeT, noteT].forEach((t) => window.clearTimeout(t.current));
    },
    [],
  );

  const showHud = (m: string) => {
    setHud(m);
    window.clearTimeout(hudT.current);
    hudT.current = window.setTimeout(() => setHud(null), 1400);
  };
  const flag = (m: string) => {
    setNote(m);
    window.clearTimeout(noteT.current);
    noteT.current = window.setTimeout(() => setNote(null), 3000);
  };

  const dismiss = (then?: () => void) => {
    setClosing(true);
    window.clearTimeout(closeT.current);
    closeT.current = window.setTimeout(() => {
      setClosing(false);
      setOv(null);
      then?.();
    }, 160);
  };
  const swap = (next: Overlay) => {
    setClosing(true);
    window.clearTimeout(closeT.current);
    closeT.current = window.setTimeout(() => {
      setClosing(false);
      setOv(next);
    }, 140);
  };

  if (open) return <DocView doc={open} onBack={() => setOpen(null)} />;

  const doc = ov ? docs.find((d) => d.id === ov.id) ?? null : null;

  const openMenu = (d: Doc, btn: HTMLElement) => {
    const root = rootRef.current!;
    const r = relRect(root, btn);
    const H = root.offsetHeight;
    const up = r.bottom + MENU_H + 34 > H;
    setOv(up ? { kind: "menu", id: d.id, bottom: H - r.top + 4, up } : { kind: "menu", id: d.id, top: r.bottom + 4, up });
  };

  const act = (id: string) => {
    if (!doc) return;
    if (id === "delete") return swap({ kind: "confirm", id: doc.id });
    if (id === "move") return swap({ kind: "move", id: doc.id });
    if (id === "rename") {
      setRenameVal(doc.name);
      return swap({ kind: "rename", id: doc.id });
    }
    dismiss(() => {
      if (id === "share") showHud("Link copied");
      if (id === "dup") {
        setDocs((ds) => {
          const i = ds.findIndex((d) => d.id === doc.id);
          const n = [...ds];
          n.splice(i + 1, 0, { ...doc, id: doc.id + "c" + ds.length, name: doc.name + " copy", edited: "now" });
          return n;
        });
      }
      if (id === "archive") {
        setDocs((ds) => ds.filter((d) => d.id !== doc.id));
        showHud("Archived");
      }
    });
  };

  const startPress = (d: Doc, x: number, y: number) => {
    longPressed.current = false;
    startPt.current = { x, y };
    setPressing(d.id);
    window.clearTimeout(pressT.current);
    pressT.current = window.setTimeout(() => {
      longPressed.current = true;
      setPressing(null);
      setOv({ kind: "context", id: d.id });
      flag("Long-press shows the same menu, with a preview.");
    }, 480);
  };
  const cancelPress = () => {
    window.clearTimeout(pressT.current);
    setPressing(null);
  };

  const menuItems = (
    <>
      {GROUPS.map((g, gi) => (
        <div key={gi} className="nmi-pd__group">
          {g.map((it) => (
            <button
              key={it.id}
              role="menuitem"
              className={`nmi-pd__item ${it.destructive ? "is-destructive" : ""}`}
              onClick={() => act(it.id)}
            >
              <span>{it.label}</span>
              <Icon name={it.icon} size={18} />
            </button>
          ))}
        </div>
      ))}
    </>
  );

  const menuStyle: CSSProperties | undefined =
    ov?.kind === "menu" ? { top: ov.top, bottom: ov.bottom, transformOrigin: ov.up ? "bottom right" : "top right" } : undefined;

  return (
    <div
      ref={rootRef}
      className="nmi-root ios-group"
      tabIndex={-1}
      onKeyDown={(e) => {
        if (e.key === "Escape" && ov) dismiss();
      }}
    >
      <IOSNav title="Docs" large />
      <div className="nmi-list-wrap">
        <div className="ios-list">
          {docs.map((d) => (
            <div
              key={d.id}
              className={`ios-cell nmi-row nmi-row--good ${pressing === d.id ? "is-pressing" : ""} ${ov?.kind === "context" && ov.id === d.id ? "is-lifted" : ""}`}
              role="button"
              tabIndex={0}
              aria-label={`${d.name}, edited ${d.edited}. Long-press for options.`}
              onPointerDown={(e) => {
                if ((e.target as HTMLElement).closest(".nmi-more") || e.button !== 0) return;
                startPress(d, e.clientX, e.clientY);
              }}
              onPointerMove={(e) => {
                if (Math.hypot(e.clientX - startPt.current.x, e.clientY - startPt.current.y) > 8) cancelPress();
              }}
              onPointerUp={cancelPress}
              onPointerLeave={cancelPress}
              onPointerCancel={cancelPress}
              onContextMenu={(e) => {
                e.preventDefault();
                cancelPress();
                setOv({ kind: "context", id: d.id });
              }}
              onClick={() => {
                if (longPressed.current) {
                  longPressed.current = false;
                  return;
                }
                setOpen(d);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") setOpen(d);
              }}
            >
              <DocIcon />
              <div className="dk-grow">
                <div className="nmi-name">{d.name}</div>
                <div className="nmi-meta">Edited {d.edited}</div>
              </div>
              <button
                className="nmi-more"
                aria-label={`More actions for ${d.name}`}
                aria-haspopup="menu"
                aria-expanded={ov?.kind === "menu" && ov.id === d.id}
                onClick={(e) => {
                  e.stopPropagation();
                  openMenu(d, e.currentTarget);
                }}
              >
                <span className="nmi-more__circle">
                  <Icon name="more-h" size={16} stroke={2.6} />
                </span>
              </button>
            </div>
          ))}
        </div>
      </div>

      {ov && doc && (
        <div className={`nmi-layer ${closing ? "is-closing" : ""}`}>
          {/* Pull-down menu from the ⋯ button */}
          {ov.kind === "menu" && (
            <>
              <div className="nmi-dim" onClick={() => dismiss()} />
              <div className="nmi-pd" role="menu" aria-label={`${doc.name} actions`} style={menuStyle}>
                {menuItems}
              </div>
            </>
          )}

          {/* Context menu with preview (long-press) */}
          {ov.kind === "context" && (
            <>
              <div className="nmi-blur" onClick={() => dismiss()} />
              <div className="nmi-ctx">
                <div className="nmi-preview">
                  <div className="nmi-preview__head">
                    <DocIcon />
                    <div>
                      <div className="nmi-name">{doc.name}</div>
                      <div className="nmi-meta">Website relaunch</div>
                    </div>
                  </div>
                  <p>Goals for the quarter: ship Atlas launch, cut invoice errors in half, and finish mobile onboarding…</p>
                  <div className="nmi-preview__foot">
                    <Avatar id={doc.who} size={18} /> Edited {doc.edited}
                  </div>
                </div>
                <div className="nmi-pd nmi-pd--ctx" role="menu" aria-label={`${doc.name} actions`}>
                  {menuItems}
                </div>
              </div>
            </>
          )}

          {/* Destructive confirmation */}
          {ov.kind === "confirm" && (
            <>
              <div className="nmi-sheetdim" onClick={() => dismiss()} />
              <div className="ios-action-sheet nmi-sheet" role="alertdialog" aria-label={`Delete ${doc.name}?`}>
                <div className="ios-action-sheet__group">
                  <div className="ios-action-sheet__title">
                    <b>Delete “{doc.name}”?</b>
                    <br />
                    It will be removed for everyone in Halcyon Labs.
                  </div>
                  <button
                    className="ios-action-sheet__btn ios-action-sheet__btn--destructive"
                    onClick={() =>
                      dismiss(() => {
                        setDocs((ds) => ds.filter((d) => d.id !== doc.id));
                        showHud("Deleted");
                      })
                    }
                  >
                    Delete
                  </button>
                </div>
                <button className="ios-action-sheet__btn ios-action-sheet__btn--cancel" autoFocus onClick={() => dismiss()}>
                  Cancel
                </button>
              </div>
            </>
          )}

          {ov.kind === "move" && (
            <>
              <div className="nmi-sheetdim" onClick={() => dismiss()} />
              <div className="ios-action-sheet nmi-sheet" role="dialog" aria-label="Move to">
                <div className="ios-action-sheet__group">
                  <div className="ios-action-sheet__title">Move “{doc.name}” to</div>
                  {PROJECTS.map((p) => (
                    <button key={p.id} className="ios-action-sheet__btn" onClick={() => dismiss(() => showHud(`Moved to ${p.name}`))}>
                      {p.name}
                    </button>
                  ))}
                </div>
                <button className="ios-action-sheet__btn ios-action-sheet__btn--cancel" onClick={() => dismiss()}>
                  Cancel
                </button>
              </div>
            </>
          )}

          {ov.kind === "rename" && (
            <>
              <div className="nmi-sheetdim" />
              <form
                className="nmi-alert"
                role="dialog"
                aria-label="Rename document"
                onSubmit={(e) => {
                  e.preventDefault();
                  const v = renameVal.trim();
                  if (!v) return;
                  dismiss(() => setDocs((ds) => ds.map((d) => (d.id === doc.id ? { ...d, name: v } : d))));
                }}
              >
                <div className="nmi-alert__body">
                  <b>Rename Document</b>
                  <input className="nmi-alert__input" value={renameVal} autoFocus onChange={(e) => setRenameVal(e.target.value)} onFocus={(e) => e.currentTarget.select()} />
                </div>
                <div className="nmi-alert__btns">
                  <button type="button" onClick={() => dismiss()}>
                    Cancel
                  </button>
                  <button type="submit" disabled={!renameVal.trim()}>
                    <b>Save</b>
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      )}

      {hud && (
        <div className="nmi-hud" role="status">
          <Icon name="check" size={28} stroke={2.4} />
          {hud}
        </div>
      )}
      {note && <Note tone="good">{note}</Note>}
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Tap ⋯ on a row near the bottom, then try Delete. In the good version, also long-press (or right-click) a row.",
};
