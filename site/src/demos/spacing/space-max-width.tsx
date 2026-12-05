import { useLayoutEffect, useRef, useState } from "react";
import "./space-max-width.css";
import { Avatar, StatusDot } from "../kit/primitives";
import { ISSUES, person } from "../kit/data";
import type { DemoModule } from "../registry";
import { DemoStrip, OVERLAY_DEFAULT, Readout, SpSlider, SpToggle, useMeasure, type Ctx } from "./sp-shared";

type Variant = "bad" | "good";

const DESC = [
  "Invoices generated for workspaces billed in EUR and GBP show a dollar sign in the PDF header and line items, although the totals are converted correctly. Finance noticed it on the December run for Brandt Studio, and two customers have already asked whether they were charged in the wrong currency.",
  "The PDF template reads the symbol from the account locale instead of the invoice currency. Fix the lookup, regenerate the affected invoices, and email the customers a corrected copy with a short note.",
];

interface Widths {
  boxes: { x: number; y: number; w: number; h: number; label: string; tone: "text" | "form" | "table" }[];
}

/** Characters on the first rendered line of the element's first text node. */
function firstLineChars(el: Element | null) {
  const node = el?.firstChild;
  if (!node || node.nodeType !== 3) return 0;
  const len = (node.textContent ?? "").length;
  const r = document.createRange();
  let top = -1;
  for (let i = 0; i < len; i++) {
    r.setStart(node, i);
    r.setEnd(node, i + 1);
    const rect = r.getClientRects()[0];
    if (!rect) continue;
    if (top < 0) top = rect.top;
    else if (rect.top > top + 2) return i;
  }
  return len;
}

function Page({ v }: { v: Variant }) {
  const [on, setOn] = useState(OVERLAY_DEFAULT);
  const [vw, setVw] = useState(1440);
  const [box, setBox] = useState({ w: 600, h: 400 });
  const [cpl, setCpl] = useState(0);
  const stage = useRef<HTMLDivElement>(null);
  const para = useRef<HTMLParagraphElement>(null);

  useLayoutEffect(() => {
    const el = stage.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setBox({ w: el.offsetWidth, h: el.offsetHeight }));
    ro.observe(el);
    setBox({ w: el.offsetWidth, h: el.offsetHeight });
    return () => ro.disconnect();
  }, []);
  const scale = box.w / vw;

  useLayoutEffect(() => {
    setCpl(firstLineChars(para.current));
    const t = window.setTimeout(() => setCpl(firstLineChars(para.current)), 400);
    return () => window.clearTimeout(t);
  }, [vw, box.w]);

  const widths = useMeasure<Widths>(
    stage,
    on,
    (c: Ctx) => ({
      boxes: c.qa("[data-w]").map((el) => {
        const b = c.box(el);
        return { x: b.x, y: b.y, w: b.w, h: b.h, label: `${Math.round(b.w / scale)}px`, tone: el.dataset.w as "text" | "form" | "table" };
      }),
    }),
    [vw, scale],
  );

  const side = v === "good" && vw >= 1024;
  return (
    <div className={`sp-root smw-root smw-${v}`}>
      <div className="sp-stage smw-stage" ref={stage}>
        <div className="smw-viewport" style={{ width: vw, height: box.h / scale, transform: `scale(${scale})` }}>
          <header className="smw-top">
            <span className="smw-logo">R</span>
            <span className="smw-crumbs">
              Billing v2 <i>/</i> REL-142
            </span>
            <span className="smw-top__sp" />
            <Avatar id="mina" size={26} />
          </header>
          <div className="smw-page">
            <div className={`smw-split ${side ? "has-side" : ""}`}>
              <main className="smw-main">
                <div className="smw-key">REL-142</div>
                <h1 className="smw-h1">Invoice PDF renders wrong currency symbol</h1>
                <div className="smw-prose" data-w="text">
                  <p ref={para}>{DESC[0]}</p>
                  <p>{DESC[1]}</p>
                </div>
                <section className="smw-comments" data-w="text">
                  <div className="smw-comment">
                    <Avatar id="tomas" size={28} />
                    <div>
                      <div className="smw-c-who">
                        Tomás Reyes <span>2h</span>
                      </div>
                      <p>Confirmed: the template uses account.locale. I’ll switch it to invoice.currency and add a test with a GBP workspace before regenerating anything.</p>
                    </div>
                  </div>
                </section>
                <form className="smw-form" data-w="form" onSubmit={(e) => e.preventDefault()}>
                  <h2 className="smw-h2">Billing contact for corrected invoices</h2>
                  <div className="smw-fields">
                    <label className="smw-field smw-field--email">
                      <span>Email</span>
                      <input className="dk-input" defaultValue="finance@brandt.studio" />
                    </label>
                    <label className="smw-field smw-field--zip">
                      <span>Postal code</span>
                      <input className="dk-input" defaultValue="10115" />
                    </label>
                  </div>
                  <div className="smw-form__foot">
                    <button type="submit" className="dk-btn dk-btn--primary">
                      Save contact
                    </button>
                    <span className="smw-help">Used only for this correction.</span>
                  </div>
                </form>
              </main>
              {side && (
                <aside className="smw-side">
                  {[
                    ["Status", <><StatusDot status="In progress" /> In progress</>],
                    ["Assignee", <><Avatar id="tomas" size={20} /> Tomás Reyes</>],
                    ["Priority", "Urgent"],
                    ["Project", "Billing v2"],
                    ["Estimate", "3 points"],
                  ].map(([k, val]) => (
                    <div key={String(k)} className="smw-prop">
                      <span>{k}</span>
                      <span>{val}</span>
                    </div>
                  ))}
                </aside>
              )}
            </div>
            <table className="dk-table smw-table" data-w="table">
              <thead>
                <tr>
                  <th>Related issue</th>
                  <th>Status</th>
                  <th>Assignee</th>
                  <th>Project</th>
                  <th className="dk-num">Estimate</th>
                </tr>
              </thead>
              <tbody>
                {ISSUES.slice(1, 5).map((i) => (
                  <tr key={i.key}>
                    <td>
                      <span className="dk-faint dk-mono">{i.key}</span> {i.title}
                    </td>
                    <td>{i.status}</td>
                    <td>{person(i.assignee).name}</td>
                    <td>{i.project}</td>
                    <td className="dk-num">{i.estimate}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        {widths && (
          <div className="sp-layer" aria-hidden>
            {widths.boxes.map((b, i) => (
              <div key={i} className={`smw-wbox smw-wbox--${b.tone}`} style={{ left: b.x, top: b.y, width: b.w, height: b.h }}>
                <span>{b.label}</span>
              </div>
            ))}
          </div>
        )}
      </div>
      <DemoStrip readout={<Readout tone={cpl > 80 ? "bad" : "good"}>{cpl} ch / line</Readout>}>
        <SpSlider label="Viewport" value={vw} min={768} max={1920} step={16} onChange={setVw} format={(n) => `${n}px`} />
        <SpToggle on={on} onChange={setOn}>
          Show widths
        </SpToggle>
      </DemoStrip>
    </div>
  );
}

export function Bad() {
  return <Page v="bad" />;
}
export function Good() {
  return <Page v="good" />;
}

export const meta: DemoModule["meta"] = {
  hint: "Drag Viewport toward 1920 and watch the characters-per-line counter on each side.",
  height: 520,
};
