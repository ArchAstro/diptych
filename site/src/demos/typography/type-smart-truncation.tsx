import { useLayoutEffect, useRef, useState, type FocusEvent, type MouseEvent } from "react";
import "./type-smart-truncation.css";
import { Avatar, Note } from "../kit/primitives";
import { Icon } from "../kit/Icon";
import type { DemoModule } from "../registry";
import { DemoStrip, StripLabel } from "./typ-shared";

interface FileRow {
  name: string;
  id: string;
  size: string;
  by: string;
  when: string;
}

const FILES: FileRow[] = [
  { name: "Q3-board-deck-final-v7.pdf", id: "inv_8f3a91d2c21b", size: "4.2 MB", by: "ada", when: "Nov 28" },
  { name: "Q3-board-deck-final-v8.pdf", id: "inv_8f3a5e07b94d", size: "4.3 MB", by: "mina", when: "Dec 2" },
  { name: "Q3-board-deck-draft.key", id: "inv_8f3a0c6e7712", size: "18.9 MB", by: "leo", when: "Nov 21" },
  { name: "Q3-board-deck-final-v8-legal.pdf", id: "inv_8f3ad41f03a8", size: "4.4 MB", by: "tomas", when: "Dec 3" },
  { name: "Q3-board-deck-final-v7.key", id: "inv_8f3a77e0b4f9", size: "19.6 MB", by: "ada", when: "Nov 28" },
];
const TARGET = FILES[1];

const ctx = typeof document !== "undefined" ? document.createElement("canvas").getContext("2d") : null;
function measure(text: string, font: string) {
  if (!ctx) return text.length * 7;
  ctx.font = font;
  return ctx.measureText(text).width;
}

/** Keep the head and the tail (version + extension). Tail gets ~60% of the budget, never less than the extension + 4. */
function middleEllipsis(s: string, max: number, font: string) {
  if (measure(s, font) <= max) return { text: s, cut: false };
  const ext = s.lastIndexOf(".");
  const minTail = ext > 0 ? Math.min(s.length, s.length - ext + 4) : 4;
  let lo = 2;
  let hi = s.length - 1;
  let best = `${s.slice(0, 1)}…${s.slice(-minTail)}`;
  while (lo <= hi) {
    const k = (lo + hi) >> 1;
    const tail = Math.max(minTail, Math.floor(k * 0.6));
    const head = Math.max(1, k - tail);
    const t = `${s.slice(0, head)}…${s.slice(-tail)}`;
    if (measure(t, font) <= max) {
      best = t;
      lo = k + 1;
    } else hi = k - 1;
  }
  return { text: best, cut: true };
}

function Task({ result }: { result: null | { ok: boolean; name: string } }) {
  return (
    <DemoStrip>
      <StripLabel>Task</StripLabel>
      <span>
        Open <b className="tst-target">{TARGET.name}</b>
      </span>
      {result && <span className={`tst-result ${result.ok ? "is-ok" : "is-bad"}`}>{result.ok ? "Correct file" : `Opened ${result.name}`}</span>}
    </DemoStrip>
  );
}

function Head() {
  return (
    <div className="tst-head">
      <Icon name="folder" size={15} />
      <h3>Board materials</h3>
      <span className="dk-faint dk-small">· Atlas launch</span>
    </div>
  );
}

export function Bad() {
  const [result, setResult] = useState<null | { ok: boolean; name: string }>(null);
  return (
    <div className="tst-root">
      <Task result={result} />
      <div className="tst-body">
        <Head />
        <table className="dk-table tst-table tst-bad">
          <colgroup>
            <col className="tst-c-file" />
            <col className="tst-c-id--bad" />
            <col />
            <col />
          </colgroup>
          <thead>
            <tr>
              <th>File</th>
              <th>Invoice ID</th>
              <th className="dk-num">Size</th>
              <th>Uploaded</th>
            </tr>
          </thead>
          <tbody>
            {FILES.map((f) => (
              <tr key={f.id} onClick={() => setResult({ ok: f === TARGET, name: f.name })}>
                <td>
                  <div className="tst-endcut">
                    <Icon name="file" size={14} /> <span>{f.name}</span>
                  </div>
                </td>
                <td>
                  <div className="tst-endcut tst-mono">{f.id}</div>
                </td>
                <td className="dk-num">{f.size}</td>
                <td>
                  <span className="tst-by">
                    <Avatar id={f.by} size={18} /> {f.when}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {result && !result.ok && <Note tone="bad">Every row starts “Q3-board-deck-fi…”. The part that differs was cut off.</Note>}
    </div>
  );
}

const FILE_FONT = '500 13px "Geist Variable", sans-serif';
const ID_FONT = '400 12px "Geist Mono Variable", monospace';

function midId(id: string) {
  return id.length > 13 ? `${id.slice(0, 8)}…${id.slice(-4)}` : id;
}

interface Tip {
  text: string;
  x: number;
  y: number;
}

export function Good() {
  const rootRef = useRef<HTMLDivElement>(null);
  const cellRef = useRef<HTMLTableCellElement>(null);
  const [width, setWidth] = useState(150);
  const [tip, setTip] = useState<Tip | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [result, setResult] = useState<null | { ok: boolean; name: string }>(null);

  useLayoutEffect(() => {
    const el = cellRef.current;
    if (!el) return;
    const calc = () => setWidth(el.clientWidth - 20 /* padding */ - 20 /* icon + gap */);
    calc();
    const ro = new ResizeObserver(calc);
    ro.observe(el);
    document.fonts?.ready.then(calc);
    return () => ro.disconnect();
  }, []);

  const showTip = (e: MouseEvent<HTMLElement> | FocusEvent<HTMLElement>, text: string, truncated: boolean) => {
    if (!truncated || !rootRef.current) return;
    const r = e.currentTarget.getBoundingClientRect();
    const b = rootRef.current.getBoundingClientRect();
    const k = rootRef.current.offsetWidth ? b.width / rootRef.current.offsetWidth : 1; // frame may be scaled
    setTip({ text, x: (r.left - b.left) / k, y: (r.bottom - b.top) / k + 6 });
  };
  const hide = () => setTip(null);

  const copy = (id: string) => {
    navigator.clipboard?.writeText(id).catch(() => {});
    setCopied(id);
    window.setTimeout(() => setCopied((c) => (c === id ? null : c)), 1400);
  };

  return (
    <div className="tst-root" ref={rootRef}>
      <Task result={result} />
      <div className="tst-body" onScroll={hide}>
        <Head />
        <table className="dk-table tst-table tst-good">
          <colgroup>
            <col className="tst-c-file" />
            <col className="tst-c-id" />
            <col />
            <col />
          </colgroup>
          <thead>
            <tr>
              <th ref={cellRef}>File</th>
              <th>Invoice ID</th>
              <th className="dk-num">Size</th>
              <th>Uploaded</th>
            </tr>
          </thead>
          <tbody>
            {FILES.map((f) => {
              const m = middleEllipsis(f.name, width, FILE_FONT);
              const idShort = midId(f.id);
              return (
                <tr key={f.id}>
                  <td>
                    <button
                      className="tst-file"
                      aria-label={f.name}
                      onClick={() => setResult({ ok: f === TARGET, name: f.name })}
                      onMouseEnter={(e) => showTip(e, f.name, m.cut)}
                      onMouseLeave={hide}
                      onFocus={(e) => showTip(e, f.name, m.cut)}
                      onBlur={hide}
                    >
                      <Icon name="file" size={14} />
                      <span aria-hidden>{m.text}</span>
                    </button>
                  </td>
                  <td>
                    <span className="tst-id">
                      <span
                        className="tst-mono"
                        tabIndex={0}
                        aria-label={f.id}
                        onMouseEnter={(e) => showTip(e, f.id, true)}
                        onMouseLeave={hide}
                        onFocus={(e) => showTip(e, f.id, true)}
                        onBlur={hide}
                      >
                        {idShort}
                      </span>
                      <button className="tst-copy" aria-label={`Copy ${f.id}`} onClick={() => copy(f.id)}>
                        <Icon name={copied === f.id ? "check" : "copy"} size={13} />
                      </button>
                    </span>
                  </td>
                  <td className="dk-num">{f.size}</td>
                  <td>
                    <span className="tst-by">
                      <Avatar id={f.by} size={18} /> {f.when}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {tip && (
        <div className="tst-tip" role="tooltip" style={{ left: tip.x, top: tip.y }}>
          {tip.text}
        </div>
      )}
      {copied && (
        <div className="dk-toast" role="status">
          <Icon name="check" size={14} /> Copied {copied}
        </div>
      )}
      {result?.ok && <Note tone="good">The tail (-v8.pdf) survives truncation, so the right row is findable without opening files.</Note>}
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Do the task in each pane: open Q3-board-deck-final-v8.pdf. Hover or Tab to a name to see the full value.",
  height: 400,
};
