import { useRef, useState } from "react";
import "./space-alignment-edges.css";
import { Icon } from "../kit/Icon";
import { Avatar } from "../kit/primitives";
import { person } from "../kit/data";
import type { DemoModule } from "../registry";
import { DemoStrip, OVERLAY_DEFAULT, Readout, SpToggle, useMeasure, type Ctx } from "./sp-shared";

type Variant = "bad" | "good";

const MEMBERS = [
  { id: "ada", role: "Lead" },
  { id: "tomas", role: "Member" },
  { id: "priya", role: "Member" },
];

interface Result {
  lines: { x: number; rel: number; n: number }[];
  headers: { y: number; x: number; w: number; h: number }[];
  paneX: number;
}

function measure(c: Ctx): Result {
  const pane = c.q("[data-m=main]");
  const px = pane ? c.box(pane).x : 0;
  const xs = new Map<number, number>();
  c.qa("[data-edge]").forEach((el) => {
    // text starts at the content box, unless the element's own box is the edge (inputs)
    const cs = getComputedStyle(el);
    const inner = el.dataset.edge === "box" ? 0 : (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.borderLeftWidth) || 0);
    const x = Math.round(c.box(el).x + inner);
    xs.set(x, (xs.get(x) ?? 0) + 1);
  });
  // merge sub-pixel neighbours
  const lines = [...xs.entries()].sort((a, b) => a[0] - b[0]).map(([x, n]) => ({ x, rel: Math.round(x - px), n }));
  const headers = c.qa("[data-m=phead]").map((h) => {
    const b = c.box(h);
    return { y: b.b, x: b.x, w: b.w, h: Math.round(b.h) };
  });
  return { lines, headers, paneX: px };
}

function Settings({ v }: { v: Variant }) {
  const [on, setOn] = useState(OVERLAY_DEFAULT);
  const [name, setName] = useState("Atlas launch");
  const [key, setKey] = useState("ATL");
  const dirty = name !== "Atlas launch" || key !== "ATL";
  const stage = useRef<HTMLDivElement>(null);
  const m = useMeasure(stage, on, measure, [dirty]);
  const headerHeights = m ? [...new Set(m.headers.map((h) => h.h))] : [];
  const ok = (m?.lines.length ?? 0) <= 2 && headerHeights.length === 1;

  return (
    <div className={`sp-root sae-root sae-${v}`}>
      <div className="sp-stage" ref={stage}>
        <div className="sae-shell">
          <main className="sae-main" data-m="main">
            <header className="sae-phead" data-m="phead">
              <span className="sae-phead__crumb">
                <Icon name="folder" size={14} /> Projects
              </span>
              <button type="button" className={`dk-btn dk-btn--primary sae-save`} disabled={!dirty}>
                Save
              </button>
            </header>
            <div className="sae-scroll">
              <nav className="sae-crumb" aria-label="Breadcrumb">
                <span data-edge>Projects / Atlas launch</span>
              </nav>
              <h2 className="sae-title" data-edge>
                Project settings
              </h2>

              <h3 className="sae-h" data-edge>
                General
              </h3>
              <div className="sae-fields">
                <label className="sae-field">
                  <span className="sae-label" data-edge>
                    Name
                  </span>
                  <input className="dk-input sae-input" data-edge="box" value={name} onChange={(e) => setName(e.target.value)} />
                </label>
                <label className="sae-field">
                  <span className="sae-label" data-edge>
                    Identifier
                  </span>
                  <input className="dk-input sae-input sae-input--short" data-edge="box" value={key} maxLength={5} onChange={(e) => setKey(e.target.value.toUpperCase())} />
                </label>
              </div>

              <h3 className="sae-h" data-edge>
                Members
              </h3>
              <table className="sae-table">
                <tbody>
                  {MEMBERS.map((mb) => {
                    const p = person(mb.id);
                    return (
                      <tr key={mb.id}>
                        <td className="sae-td1">
                          <span className="sae-who" data-edge>
                            <Avatar p={p} size={20} /> {p.name}
                          </span>
                        </td>
                        <td>
                          <span className="sae-role" data-edge>
                            {mb.role}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              <section className="sae-danger">
                <div className="sae-danger__text" data-edge>
                  <div className="sae-danger__h">Archive project</div>
                  <div className="dk-hint">Hides Atlas launch and its 23 issues from everyone.</div>
                </div>
                <button type="button" className="dk-btn sae-danger__btn">
                  Archive…
                </button>
              </section>
            </div>
          </main>
          <aside className="sae-side">
            <header className="sae-phead" data-m="phead">
              <span className="sae-side__title">Activity</span>
            </header>
            <ul className="sae-feed">
              <li>
                <Avatar id="ada" size={18} /> <span>Ada renamed the project</span>
              </li>
              <li>
                <Avatar id="mina" size={18} /> <span>You added Priya</span>
              </li>
              <li>
                <Avatar id="tomas" size={18} /> <span>Tomás set the identifier</span>
              </li>
            </ul>
          </aside>
        </div>
        {m && (
          <div className="sp-layer" aria-hidden>
            {m.lines.map((l, i) => (
              <div key={i} className={`sae-vline ${ok ? "is-ok" : "is-bad"}`} style={{ left: l.x, ["--lvl" as string]: i % 7 }}>
                <span>x={l.rel}</span>
              </div>
            ))}
            {headerHeights.length === 1 ? (
              <div className="sae-hline is-ok" style={{ top: m.headers[0].y }}>
                <span>{headerHeights[0]}px headers</span>
              </div>
            ) : (
              m.headers.map((h, i) => (
                <div key={i} className="sae-hline is-bad" style={{ top: h.y, left: h.x, width: h.w }}>
                  <span>{h.h}px</span>
                </div>
              ))
            )}
          </div>
        )}
      </div>
      <DemoStrip
        readout={
          m ? (
            <Readout tone={ok ? "good" : "bad"}>
              {m.lines.length} left edges · header {headerHeights.join(" vs ")}px
            </Readout>
          ) : undefined
        }
      >
        <SpToggle on={on} onChange={setOn}>
          Show alignment lines
        </SpToggle>
      </DemoStrip>
    </div>
  );
}

export function Bad() {
  return <Settings v="bad" />;
}
export function Good() {
  return <Settings v="good" />;
}

export const meta: DemoModule["meta"] = {
  hint: "Run your eye straight down the left side of the page, then turn on Show alignment lines.",
  height: 540,
};
