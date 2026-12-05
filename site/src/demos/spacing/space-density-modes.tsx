import { useRef, useState, type CSSProperties } from "react";
import "./space-density-modes.css";
import { Icon } from "../kit/Icon";
import { Avatar, StatusDot, useToast } from "../kit/primitives";
import { ISSUES, person, type Issue } from "../kit/data";
import type { DemoModule } from "../registry";
import { DemoStrip, OVERLAY_DEFAULT, Readout, SpSeg, SpToggle, useMeasure, type Ctx } from "./sp-shared";

type Variant = "bad" | "good";
type Density = "compact" | "default" | "comfortable";

const DENSITY: Record<Density, { row: number; px: number; font: number }> = {
  compact: { row: 32, px: 8, font: 13 },
  default: { row: 40, px: 12, font: 14 },
  comfortable: { row: 52, px: 16, font: 14 },
};
/** Space a 900px-tall laptop leaves for table rows after browser chrome, app header, toolbar and table header. */
const LAPTOP_ROWS_PX = 704;

// 30 tickets: the shared ISSUES, cycled with new keys so the table feels like a real queue.
const ROWS: Issue[] = Array.from({ length: 30 }, (_, i) => {
  const base = ISSUES[i % ISSUES.length];
  return { ...base, key: `REL-${200 - i}` };
});
const PRI_ICON: Record<string, string> = { Urgent: "alert", High: "arrow-up", Medium: "minus", Low: "chevron-down", None: "minus" };
const ago = (iso: string) => {
  const h = Math.max(1, Math.round((Date.parse("2026-12-05T12:00:00Z") - Date.parse(iso)) / 3.6e6));
  return h < 24 ? `${h}h` : `${Math.round(h / 24)}d`;
};

const readStored = (): Density => {
  try {
    const v = localStorage.getItem("relay.density");
    return v === "compact" || v === "comfortable" ? v : "default";
  } catch {
    return "default";
  }
};

interface M {
  visible: number;
  rowH: number;
  hits: { x: number; y: number; w: number; h: number; size: number }[];
}

function Triage({ v }: { v: Variant }) {
  const [density, setDensity] = useState<Density>(v === "good" ? readStored : "default");
  const [oldCompact, setOldCompact] = useState(false);
  const [touch, setTouch] = useState(false);
  const [hits, setHits] = useState(OVERLAY_DEFAULT);
  const [sel, setSel] = useState<Set<string>>(new Set());
  const toast = useToast(2200);
  const stage = useRef<HTMLDivElement>(null);

  const m = useMeasure<M>(
    stage,
    true,
    (c: Ctx) => {
      const sc = c.q("[data-m=scroll]");
      const head = c.q("thead");
      if (!sc) return { visible: 0, rowH: 0, hits: [] };
      const S = c.box(sc);
      const top = head ? c.box(head).b : S.y;
      const rows = c.qa("tbody tr");
      const visible = rows.filter((r) => {
        const b = c.box(r);
        return b.y >= top - 0.5 && b.b <= S.b + 0.5;
      }).length;
      const rowH = rows[0] ? Math.round(c.box(rows[0]).h) : 0;
      const hitBoxes = hits
        ? c.qa("[data-hit]").slice(0, 14).map((el) => {
            const b = c.box(el);
            return { x: b.x, y: b.y, w: b.w, h: b.h, size: Math.round(Math.min(b.w, b.h)) };
          })
        : [];
      return { visible, rowH, hits: hitBoxes };
    },
    [density, oldCompact, hits, touch],
  );

  const choose = (d: Density) => {
    setDensity(d);
    try {
      localStorage.setItem("relay.density", d);
    } catch {
      /* private mode */
    }
    toast.show(`Density saved: ${d[0].toUpperCase() + d.slice(1)}`);
  };
  const setTouchMode = (t: boolean) => {
    setTouch(t);
    if (t && density === "compact") setDensity("default");
  };

  const d = DENSITY[density];
  const style = (v === "good" ? { "--row-h": `${d.row}px`, "--px": `${d.px}px`, "--fs": `${d.font}px` } : {}) as CSSProperties;
  const toggle = (k: string) =>
    setSel((s) => {
      const n = new Set(s);
      if (n.has(k)) n.delete(k);
      else n.add(k);
      return n;
    });

  return (
    <div className={`sp-root sdm-root sdm-${v}${oldCompact ? " sdm-old" : ""}${touch ? " sdm-touch" : ""}`} style={style}>
      <div className="sp-stage" ref={stage}>
        <div className="sdm-wrap">
          <div className="sdm-toolbar">
            <h2 className="sdm-title">Triage</h2>
            <span className="sdm-count">{sel.size ? `${sel.size} selected` : "500 open"}</span>
            <span className="sdm-sp" />
            {v === "good" && (
              <div className="sdm-density" role="radiogroup" aria-label="Row density">
                {(Object.keys(DENSITY) as Density[]).map((k) => {
                  const off = touch && k === "compact";
                  return (
                    <button
                      key={k}
                      type="button"
                      role="radio"
                      aria-checked={density === k}
                      aria-disabled={off || undefined}
                      title={off ? "Compact is unavailable on touch" : undefined}
                      className="sdm-density__opt"
                      onClick={() => !off && choose(k)}
                    >
                      <DensityGlyph k={k} />
                      <span>{k[0].toUpperCase() + k.slice(1)}</span>
                    </button>
                  );
                })}
                {touch && <span className="sdm-tip" role="note">Compact is unavailable on touch</span>}
              </div>
            )}
            <button type="button" className="dk-btn">
              <Icon name="filter" size={14} /> Filter
            </button>
          </div>
          <div className="sdm-scroll" data-m="scroll">
            <table className="sdm-table">
              <thead>
                <tr>
                  <th className="sdm-cb">
                    <span className="sdm-hit">
                      <input type="checkbox" aria-label="Select all" checked={sel.size === ROWS.length} onChange={() => setSel(sel.size === ROWS.length ? new Set() : new Set(ROWS.map((r) => r.key)))} />
                    </span>
                  </th>
                  <th>ID</th>
                  <th>Title</th>
                  <th aria-label="Assignee" />
                  <th>Status</th>
                  <th>Priority</th>
                  <th className="sdm-num">Updated</th>
                </tr>
              </thead>
              <tbody>
                {ROWS.map((r) => (
                  <tr key={r.key} aria-selected={sel.has(r.key)} onClick={() => toggle(r.key)}>
                    <td className="sdm-cb" onClick={(e) => e.stopPropagation()}>
                      <label className="sdm-hit" data-hit>
                        <input type="checkbox" aria-label={`Select ${r.key}`} checked={sel.has(r.key)} onChange={() => toggle(r.key)} />
                      </label>
                    </td>
                    <td className="sdm-key">{r.key}</td>
                    <td className="sdm-t">{r.title}</td>
                    <td>
                      <span className="sdm-who" title={person(r.assignee).name}>
                        <Avatar id={r.assignee} size={22} />
                      </span>
                    </td>
                    <td>
                      <span className="sdm-who">
                        <StatusDot status={r.status} /> {r.status}
                      </span>
                    </td>
                    <td>
                      <span className={`sdm-who sdm-pri--${r.priority}`}>
                        <Icon name={PRI_ICON[r.priority]} size={13} stroke={2} /> {r.priority}
                      </span>
                    </td>
                    <td className="sdm-num">{ago(r.updated)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        {m && m.hits.length > 0 && (
          <div className="sp-layer" aria-hidden>
            {m.hits.map((h, i) => (
              <div key={i} className={`sdm-hitbox ${h.size >= 24 ? "is-ok" : "is-bad"}`} style={{ left: h.x, top: h.y, width: h.w, height: h.h }}>
                {i === 0 && <span>{h.size}×{h.size}</span>}
              </div>
            ))}
          </div>
        )}
        {toast.node}
      </div>
      <DemoStrip
        readout={
          m ? (
            <Readout tone={v === "good" ? "good" : "bad"}>
              {m.visible} rows here · ≈{Math.floor(LAPTOP_ROWS_PX / (m.rowH || 1))} on a 900px laptop
            </Readout>
          ) : undefined
        }
      >
        <SpToggle on={hits} onChange={setHits}>
          Hit areas
        </SpToggle>
        {v === "bad" ? (
          <SpToggle on={oldCompact} onChange={setOldCompact}>
            Last year’s “compact”
          </SpToggle>
        ) : (
          <SpToggle on={touch} onChange={setTouchMode}>
            Touch device
          </SpToggle>
        )}
      </DemoStrip>
    </div>
  );
}

function DensityGlyph({ k }: { k: Density }) {
  const ys = k === "compact" ? [4, 8, 12, 16] : k === "default" ? [5, 10, 15] : [6, 14];
  return (
    <svg width="14" height="14" viewBox="0 0 20 20" aria-hidden fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round">
      {ys.map((y) => (
        <path key={y} d={`M4 ${y}h12`} />
      ))}
    </svg>
  );
}

export function Bad() {
  return <Triage v="bad" />;
}
export function Good() {
  return <Triage v="good" />;
}

export const meta: DemoModule["meta"] = {
  hint: "Count how many tickets you can compare without scrolling, then switch Density on the right.",
  height: 520,
};
