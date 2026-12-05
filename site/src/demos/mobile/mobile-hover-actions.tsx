import { useEffect, useRef, useState, type PointerEvent } from "react";
import "./mobile-hover-actions.css";
import { Icon } from "../kit/Icon";
import { Note, Sheet, useToast } from "../kit/primitives";
import type { DemoModule } from "../registry";
import { DemoChip } from "./mob-shared";

interface File {
  id: string;
  name: string;
  kind: "pdf" | "image" | "doc" | "folder";
  meta: string;
}

const SEED: File[] = [
  { id: "f1", name: "Q4 roadmap.pdf", kind: "pdf", meta: "Ada Okafor · 2h ago" },
  { id: "f2", name: "Launch hero v3.png", kind: "image", meta: "Leo Brandt · 5h ago" },
  { id: "f3", name: "Pricing FAQ", kind: "doc", meta: "Sam Whitfield · Yesterday" },
  { id: "f4", name: "Billing v2 specs", kind: "folder", meta: "12 files" },
  { id: "f5", name: "Invoice template.pdf", kind: "pdf", meta: "Tomás Reyes · Mon" },
  { id: "f6", name: "Onboarding flow.png", kind: "image", meta: "Priya Shah · Dec 1" },
  { id: "f7", name: "SSO rollout plan", kind: "doc", meta: "Mina Park · Nov 28" },
];

const KIND_ICON: Record<File["kind"], string> = { pdf: "file", image: "image", doc: "file", folder: "folder" };
const KIND_HUE: Record<File["kind"], string> = { pdf: "#e5484d", image: "#30a46c", doc: "#3e63dd", folder: "#f5a524" };

function FileIcon({ kind }: { kind: File["kind"] }) {
  return (
    <span className="ha-ficon" style={{ color: KIND_HUE[kind], background: `color-mix(in oklab, ${KIND_HUE[kind]} 12%, white)` }}>
      <Icon name={KIND_ICON[kind]} size={18} />
    </span>
  );
}

function Preview({ file, onBack, onMore }: { file: File; onBack: () => void; onMore?: () => void }) {
  return (
    <div className="ha-preview">
      <header className="ha-head">
        <button className="ha-icon" onClick={onBack} aria-label="Back to files">
          <Icon name="chevron-left" size={22} stroke={2} />
        </button>
        <b className="dk-truncate">{file.name}</b>
        {onMore ? (
          <button className="ha-icon" onClick={onMore} aria-label={`Actions for ${file.name}`}>
            <Icon name="more-h" size={22} stroke={2.2} />
          </button>
        ) : (
          <span style={{ width: 44 }} />
        )}
      </header>
      <div className="ha-doc" aria-hidden>
        <i style={{ width: "62%" }} />
        <i />
        <i style={{ width: "88%" }} />
        <i style={{ width: "74%" }} />
        <i className="ha-doc__img" />
        <i />
        <i style={{ width: "54%" }} />
      </div>
    </div>
  );
}

export function Bad() {
  const [files] = useState(SEED);
  const [stuck, setStuck] = useState<string | null>(null);
  const [open, setOpen] = useState<File | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const t = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(t.current), []);
  const flash = (s: string) => {
    setNote(s);
    window.clearTimeout(t.current);
    t.current = window.setTimeout(() => setNote(null), 3600);
  };

  const tap = (f: File, i: number) => {
    // iOS "sticky hover": rows whose hover state changes content swallow the first tap.
    if (i % 2 === 1 && stuck !== f.id) {
      setStuck(f.id);
      flash("First tap only triggered :hover, and it’s now stuck. Tap again to open.");
      return;
    }
    setStuck(f.id);
    setOpen(f);
    flash("Opened the file. Rename, Share and Delete only exist on :hover. A finger never hovers.");
  };

  return (
    <div className="ha-root ha-root--bad">
      {open ? (
        <Preview file={open} onBack={() => setOpen(null)} />
      ) : (
        <>
          <header className="ha-head ha-head--list">
            <b>Files</b>
            <span className="ha-crumb">Halcyon Labs</span>
          </header>
          <ul className="ha-list">
            {files.map((f, i) => (
              <li key={f.id}>
                <div
                  role="button"
                  tabIndex={0}
                  className={`ha-row ${stuck === f.id ? "is-stuck" : ""}`}
                  onClick={() => tap(f, i)}
                  onKeyDown={(e) => e.key === "Enter" && tap(f, i)}
                >
                  <FileIcon kind={f.kind} />
                  <span className="ha-row__text">
                    <span className="ha-row__name">{f.name}</span>
                    <span className="ha-row__meta">{f.meta}</span>
                  </span>
                  {/* desktop-only affordance: visible on :hover, which touch never fires */}
                  <span className="ha-hoveracts" aria-hidden>
                    <Icon name="edit" size={16} />
                    <Icon name="share" size={16} />
                    <Icon name="trash" size={16} />
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
      <div className="ha-demo">
        <DemoChip>Task: rename “Q4 roadmap.pdf”</DemoChip>
      </div>
      {note && <Note tone="bad">{note}</Note>}
    </div>
  );
}

export function Good() {
  const [files, setFiles] = useState(SEED);
  const [open, setOpen] = useState<File | null>(null);
  const [sheet, setSheet] = useState<File | null>(null);
  const [renaming, setRenaming] = useState(false);
  const [draft, setDraft] = useState("");
  const [pressing, setPressing] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const toast = useToast(4200);
  const lp = useRef<{ timer?: number; x: number; y: number; fired: boolean }>({ x: 0, y: 0, fired: false });
  const noteT = useRef<number | undefined>(undefined);
  useEffect(
    () => () => {
      window.clearTimeout(lp.current.timer);
      window.clearTimeout(noteT.current);
    },
    [],
  );

  const openSheet = (f: File, via?: string) => {
    setSheet(f);
    setRenaming(false);
    setDraft(f.name);
    if (via) {
      setNote(via);
      window.clearTimeout(noteT.current);
      noteT.current = window.setTimeout(() => setNote(null), 2600);
    }
  };

  const down = (e: PointerEvent, f: File) => {
    lp.current = { x: e.clientX, y: e.clientY, fired: false };
    setPressing(f.id);
    window.clearTimeout(lp.current.timer);
    lp.current.timer = window.setTimeout(() => {
      lp.current.fired = true;
      setPressing(null);
      openSheet(f, "Long-press: an accelerator to the same sheet, never the only path.");
    }, 480);
  };
  const cancel = () => {
    window.clearTimeout(lp.current.timer);
    setPressing(null);
  };
  const move = (e: PointerEvent) => {
    if (Math.hypot(e.clientX - lp.current.x, e.clientY - lp.current.y) > 8) cancel();
  };

  const del = (f: File) => {
    const idx = files.findIndex((x) => x.id === f.id);
    setFiles((fs) => fs.filter((x) => x.id !== f.id));
    setSheet(null);
    setOpen(null);
    toast.show(
      <>
        Deleted “{f.name}”
        <button
          onClick={() => {
            setFiles((fs) => {
              const n = fs.slice();
              n.splice(idx, 0, f);
              return n;
            });
            toast.hide();
          }}
        >
          Undo
        </button>
      </>,
    );
  };

  const rename = (f: File) => {
    const name = draft.trim();
    if (!name) return;
    setFiles((fs) => fs.map((x) => (x.id === f.id ? { ...x, name } : x)));
    if (open?.id === f.id) setOpen({ ...f, name });
    setSheet(null);
    toast.show(<>Renamed to “{name}”</>);
  };

  return (
    <div className="ha-root ha-root--good" onKeyDown={(e) => e.key === "Escape" && setSheet(null)}>
      {open ? (
        <Preview file={open} onBack={() => setOpen(null)} onMore={() => openSheet(open)} />
      ) : (
        <>
          <header className="ha-head ha-head--list">
            <b>Files</b>
            <span className="ha-crumb">Halcyon Labs</span>
          </header>
          <ul className="ha-list">
            {files.map((f) => (
              <li key={f.id} className={`ha-item ${pressing === f.id ? "is-pressing" : ""}`}>
                <button
                  className="ha-row ha-row--good"
                  onPointerDown={(e) => down(e, f)}
                  onPointerUp={cancel}
                  onPointerLeave={cancel}
                  onPointerMove={move}
                  onContextMenu={(e) => e.preventDefault()}
                  onClick={() => {
                    if (lp.current.fired) {
                      lp.current.fired = false;
                      return;
                    }
                    setOpen(f);
                  }}
                >
                  <FileIcon kind={f.kind} />
                  <span className="ha-row__text">
                    <span className="ha-row__name">{f.name}</span>
                    <span className="ha-row__meta">{f.meta}</span>
                  </span>
                </button>
                <button className="ha-more" aria-label={`Actions for ${f.name}`} aria-haspopup="dialog" onClick={() => openSheet(f)}>
                  <Icon name="more-h" size={20} stroke={2.4} />
                </button>
              </li>
            ))}
          </ul>
        </>
      )}

      <div className="ha-demo">
        <DemoChip>Task: rename “Q4 roadmap.pdf”</DemoChip>
      </div>
      {note && <Note tone="good">{note}</Note>}
      {toast.node}

      <Sheet open={!!sheet} onClose={() => setSheet(null)} label={sheet ? `Actions for ${sheet.name}` : "File actions"}>
        {sheet && (
          <div className="ha-sheet">
            <div className="ha-sheet__title">
              <FileIcon kind={sheet.kind} />
              <span className="dk-truncate">{sheet.name}</span>
            </div>
            {renaming ? (
              <form
                className="ha-rename"
                onSubmit={(e) => {
                  e.preventDefault();
                  rename(sheet);
                }}
              >
                <input
                  className="ha-rename__input"
                  value={draft}
                  autoFocus
                  onFocus={(e) => {
                    const dot = e.currentTarget.value.lastIndexOf(".");
                    e.currentTarget.setSelectionRange(0, dot > 0 ? dot : e.currentTarget.value.length);
                  }}
                  onChange={(e) => setDraft(e.target.value)}
                  aria-label="File name"
                  enterKeyHint="done"
                />
                <div className="ha-rename__row">
                  <button type="button" className="ha-btn" onClick={() => setRenaming(false)}>Cancel</button>
                  <button type="submit" className="ha-btn ha-btn--primary" disabled={!draft.trim()}>Save</button>
                </div>
              </form>
            ) : (
              <>
                <button className="ha-sheet__row" autoFocus onClick={() => setRenaming(true)}>
                  <Icon name="edit" size={20} /> Rename
                </button>
                <button
                  className="ha-sheet__row"
                  onClick={() => {
                    setSheet(null);
                    toast.show("Share link copied");
                  }}
                >
                  <Icon name="share" size={20} /> Share
                </button>
                <button className="ha-sheet__row ha-sheet__row--danger" onClick={() => del(sheet)}>
                  <Icon name="trash" size={20} /> Delete
                </button>
              </>
            )}
          </div>
        )}
      </Sheet>
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  frame: "phone-web",
  hint: "Rename “Q4 roadmap.pdf”. On the Do side, also try a long-press on a row.",
};
