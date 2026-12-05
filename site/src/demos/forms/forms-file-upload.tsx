import "./forms-file-upload.css";
import { useEffect, useRef, useState, type DragEvent, type FormEvent } from "react";
import { Icon } from "../kit/Icon";
import { Note, useToast } from "../kit/primitives";
import type { DemoModule } from "../registry";

/* ── files ────────────────────────────────────────────────── */

interface Src { id: string; name: string; size: number }
const MB = 1024 * 1024;

const SAMPLES: Src[] = [
  { id: "s1", name: "contract.pdf", size: 40.2 * MB },
  { id: "s2", name: "site-photo.jpg", size: 3.4 * MB },
  { id: "s3", name: "floorplan.png", size: 1.8 * MB },
  { id: "s4", name: "notes.docx", size: 0.22 * MB },
  { id: "s5", name: "receipt.pdf", size: 0.64 * MB },
];
const FLAKY = "site-photo.jpg"; // first upload attempt drops mid-way (good version shows Retry)

const fmtSize = (b: number) => (b >= MB ? `${(b / MB).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);
const ext = (n: string) => n.split(".").pop()?.toLowerCase() ?? "";
const ALLOWED = ["pdf", "png", "jpg", "jpeg"];
const LIMIT = 10 * MB;
const MAX_FILES = 5;
let uid = 0;

function filesFromDrop(e: DragEvent): Src[] {
  const sample = e.dataTransfer.getData("text/x-ffu");
  if (sample) {
    const s = SAMPLES.find((x) => x.id === sample);
    return s ? [s] : [];
  }
  return Array.from(e.dataTransfer.files).map((f) => ({ id: `r${uid++}`, name: f.name, size: f.size }));
}

/** A strip standing in for the visitor's desktop, so there's something to drag without hunting for files. */
function Tray({ used }: { used: string[] }) {
  return (
    <div className="ffu-tray" aria-label="Desktop (sample files to drag)">
      <span className="ffu-tray__label">Desktop</span>
      <div className="ffu-tray__files">
        {SAMPLES.map((s) => (
          <div
            key={s.id}
            className={`ffu-chip${used.includes(s.name) ? " is-used" : ""}`}
            draggable
            onDragStart={(e) => {
              e.dataTransfer.setData("text/x-ffu", s.id);
              e.dataTransfer.effectAllowed = "copy";
            }}
            title={`${s.name}, ${fmtSize(s.size)}`}
          >
            <Icon name={ext(s.name) === "pdf" || ext(s.name) === "docx" ? "file" : "image"} size={14} />
            <span className="ffu-chip__name">{s.name}</span>
            <span className="ffu-chip__size">{fmtSize(s.size)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── Bad ──────────────────────────────────────────────────── */

type BadState = "idle" | "uploading" | "failed";

export function Bad() {
  const [title, setTitle] = useState("");
  const [state, setState] = useState<BadState>("idle");
  const [uploaded, setUploaded] = useState<Src[]>([]);
  const [formErr, setFormErr] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const t = useRef<number | undefined>(undefined);
  const toast = useToast();
  useEffect(() => () => window.clearTimeout(t.current), []);

  const drop = (e: DragEvent) => {
    e.preventDefault();
    if (state === "uploading") return;
    const files = filesFromDrop(e);
    if (!files.length) return;
    setState("uploading");
    setNote(null);
    const big = files.some((f) => f.size > LIMIT);
    t.current = window.setTimeout(
      () => {
        if (big) {
          setState("failed");
          setNote("Spun for ages, then a generic failure. Which file? What limit? Nobody said.");
        } else {
          setState("idle");
          setUploaded((u) => [...u, ...files]);
        }
      },
      big ? 7000 : 2200,
    );
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setFormErr(true);
      if (uploaded.length) setNote("Title was empty, so the form reloaded and threw away your uploaded files.");
      setUploaded([]);
      setState("idle");
      return;
    }
    setFormErr(false);
    toast.show("Bug reported");
  };

  return (
    <div className="ffu-root">
      <div className="ffu-scroll">
        <form className="ffu-form" onSubmit={submit} noValidate>
          <h2 className="ffu-h">Report a bug</h2>
          {formErr && <div className="ffu-bad-banner">Please correct the errors below.</div>}
          <label className="dk-field">
            <span className="dk-label">Title</span>
            <input className="dk-input" value={title} aria-invalid={formErr} onChange={(e) => setTitle(e.target.value)} />
          </label>
          <div className="dk-field">
            <span className="dk-label">Attachments</span>
            <div className="ffu-bad-zone" onDragOver={(e) => e.preventDefault()} onDrop={drop}>
              {state === "uploading" ? (
                <span className="ffu-bad-spin" aria-label="Loading" />
              ) : (
                <span>Drop files here</span>
              )}
            </div>
            {state === "failed" && <div className="ffu-bad-fail">Upload failed.</div>}
            {uploaded.length > 0 && (
              <ul className="ffu-bad-list">
                {uploaded.map((f, i) => <li key={i}>{f.name}</li>)}
              </ul>
            )}
          </div>
          <div>
            <button className="dk-btn dk-btn--primary">Submit</button>
          </div>
        </form>
      </div>
      <Tray used={[]} />
      {note && <Note tone="bad">{note}</Note>}
      {toast.node}
    </div>
  );
}

/* ── Good ─────────────────────────────────────────────────── */

type Status = "uploading" | "done" | "error" | "failed";
interface Item { key: string; name: string; size: number; status: Status; progress: number; error?: string; attempt: number }

function check(name: string, size: number, count: number): string | undefined {
  if (!ALLOWED.includes(ext(name))) return `${name} must be a PDF, PNG or JPG`;
  if (size > LIMIT) return `${name} must be smaller than 10 MB`;
  if (size === 0) return `${name} is empty`;
  if (count >= MAX_FILES) return `You can attach up to ${MAX_FILES} files. Remove one to add ${name}.`;
  return undefined;
}

export function Good() {
  const [title, setTitle] = useState("");
  const [titleErr, setTitleErr] = useState(false);
  const [items, setItems] = useState<Item[]>([]);
  const [over, setOver] = useState(false);
  const [flakyUsed, setFlakyUsed] = useState(false);
  const [announce, setAnnounce] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const titleRef = useRef<HTMLInputElement>(null);
  const depth = useRef(0);
  const toast = useToast();

  const uploading = items.some((i) => i.status === "uploading");

  // One ticker drives every in-flight upload (~1.5 MB/s each).
  useEffect(() => {
    if (!uploading) return;
    const id = window.setInterval(() => {
      setItems((cur) =>
        cur.map((it) => {
          if (it.status !== "uploading") return it;
          const step = Math.max(0.04, (0.15 * MB) / it.size);
          const p = Math.min(1, it.progress + step);
          if (it.name === FLAKY && it.attempt === 1 && p >= 0.55) {
            setAnnounce(`${it.name} could not be uploaded`);
            return { ...it, status: "failed", progress: 0.55, error: `${it.name} could not be uploaded – try again` };
          }
          if (p >= 1) {
            setAnnounce(`${it.name} uploaded`);
            return { ...it, status: "done", progress: 1 };
          }
          return { ...it, progress: p };
        }),
      );
    }, 100);
    return () => window.clearInterval(id);
  }, [uploading]);

  const add = (files: Src[]) => {
    setItems((cur) => {
      let count = cur.filter((i) => i.status !== "error").length;
      const next = [...cur];
      for (const f of files) {
        const error = check(f.name, f.size, count);
        let attempt = 1;
        if (!error && f.name === FLAKY) {
          attempt = flakyUsed ? 2 : 1;
          setFlakyUsed(true);
        }
        if (!error) count++;
        next.push({ key: `u${uid++}`, name: f.name, size: f.size, status: error ? "error" : "uploading", progress: 0, error, attempt });
      }
      return next;
    });
  };

  const retry = (key: string) => setItems((cur) => cur.map((i) => (i.key === key ? { ...i, status: "uploading", progress: 0, error: undefined, attempt: i.attempt + 1 } : i)));
  const remove = (it: Item) => {
    setItems((cur) => cur.filter((i) => i.key !== it.key));
    setAnnounce(it.status === "uploading" ? `Upload of ${it.name} cancelled` : `${it.name} removed`);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setTitleErr(true);
      titleRef.current?.focus();
      return;
    }
    if (uploading) {
      toast.show("Wait for uploads to finish");
      return;
    }
    const n = items.filter((i) => i.status === "done").length;
    toast.show(<><Icon name="check" size={16} /> Bug reported with {n} attachment{n === 1 ? "" : "s"}</>);
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    depth.current = 0;
    setOver(false);
    add(filesFromDrop(e));
  };

  return (
    <div className="ffu-root">
      <div className="ffu-scroll">
        <form className="ffu-form" onSubmit={submit} noValidate>
          <h2 className="ffu-h">Report a bug</h2>
          <div className="dk-field">
            <label className="dk-label" htmlFor="ffu-title">Title</label>
            {titleErr && <span className="dk-error" id="ffu-title-err"><Icon name="alert" size={14} />Enter a title for the bug</span>}
            <input
              id="ffu-title"
              ref={titleRef}
              className="dk-input"
              value={title}
              aria-invalid={titleErr}
              aria-describedby={titleErr ? "ffu-title-err" : undefined}
              onChange={(e) => {
                setTitle(e.target.value);
                if (titleErr && e.target.value.trim()) setTitleErr(false);
              }}
            />
          </div>

          <div className="dk-field">
            <span className="dk-label" id="ffu-att">Attachments</span>
            <span className="dk-hint" id="ffu-att-hint">PDF, PNG or JPG, up to 10 MB each, up to 5 files</span>
            <div
              className={`ffu-zone${over ? " is-over" : ""}`}
              onDragEnter={(e) => {
                e.preventDefault();
                depth.current++;
                setOver(true);
              }}
              onDragOver={(e) => {
                e.preventDefault();
                e.dataTransfer.dropEffect = "copy";
              }}
              onDragLeave={() => {
                depth.current = Math.max(0, depth.current - 1);
                if (depth.current === 0) setOver(false);
              }}
              onDrop={onDrop}
            >
              <span className="ffu-zone__icon"><Icon name="upload" size={18} /></span>
              <button type="button" className="dk-btn" aria-describedby="ffu-att-hint" onClick={() => inputRef.current?.click()}>
                Choose files
              </button>
              <span className="dk-muted">{over ? "Drop to upload" : "or drag files here"}</span>
              <input
                ref={inputRef}
                type="file"
                multiple
                accept=".pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg"
                className="ffu-hidden-input"
                tabIndex={-1}
                aria-hidden
                onChange={(e) => {
                  const fs = Array.from(e.target.files ?? []).map((f) => ({ id: `r${uid++}`, name: f.name, size: f.size }));
                  add(fs);
                  e.target.value = "";
                }}
              />
            </div>

            {items.length > 0 && (
              <ul className="ffu-list" aria-labelledby="ffu-att">
                {items.map((it) => {
                  const bad = it.status === "error" || it.status === "failed";
                  return (
                    <li key={it.key} className={`ffu-item${bad ? " is-error" : ""}${it.status === "done" ? " is-done" : ""}`}>
                      <span className="ffu-item__icon">
                        {it.status === "done" ? <Icon name="check" size={15} stroke={2.2} /> : bad ? <Icon name="alert" size={15} /> : <Icon name={ext(it.name) === "pdf" ? "file" : "image"} size={15} />}
                      </span>
                      <div className="ffu-item__main">
                        <div className="ffu-item__top">
                          <span className="ffu-item__name">{it.name}</span>
                          <span className="ffu-item__meta">
                            {it.status === "uploading" ? `${Math.round(it.progress * 100)}% · ${fmtSize(it.size)}` : fmtSize(it.size)}
                          </span>
                        </div>
                        {it.status === "uploading" && (
                          <div className="ffu-bar" role="progressbar" aria-label={`Uploading ${it.name}`} aria-valuenow={Math.round(it.progress * 100)} aria-valuemin={0} aria-valuemax={100}>
                            <span style={{ transform: `scaleX(${it.progress})` }} />
                          </div>
                        )}
                        {bad && <div className="ffu-item__err">{it.error}</div>}
                      </div>
                      {it.status === "failed" && (
                        <button type="button" className="dk-btn ffu-item__btn" onClick={() => retry(it.key)}>
                          <Icon name="refresh" size={13} /> Retry
                        </button>
                      )}
                      <button
                        type="button"
                        className="ffu-x"
                        aria-label={it.status === "uploading" ? `Cancel upload of ${it.name}` : `Remove ${it.name}`}
                        title={it.status === "uploading" ? "Cancel" : "Remove"}
                        onClick={() => remove(it)}
                      >
                        <Icon name="x" size={14} />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
          <div>
            <button className="dk-btn dk-btn--primary">Submit</button>
          </div>
        </form>
      </div>
      <Tray used={items.map((i) => i.name)} />
      <span className="ffu-sr" role="status">{announce}</span>
      {titleErr && items.some((i) => i.status === "done") && <Note tone="good">The title needs fixing, but your uploads stay put.</Note>}
      {toast.node}
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Drag contract.pdf and site-photo.jpg from the Desktop strip into the form, then Submit with no title.",
  height: 540,
};
