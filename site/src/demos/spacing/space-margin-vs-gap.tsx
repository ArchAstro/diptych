import { useRef, useState, type ReactNode } from "react";
import "./space-margin-vs-gap.css";
import { Icon } from "../kit/Icon";
import { Avatar } from "../kit/primitives";
import type { DemoModule } from "../registry";
import { DemoStrip, OVERLAY_DEFAULT, Readout, SpanLayer, SpToggle, gap, spans, useMeasure, type Ctx, type Span } from "./sp-shared";

type Variant = "bad" | "good";

/** Inline SVG glyphs for formatting (the kit has no B/I/U/align icons). */
function Glyph({ name }: { name: string }) {
  const d: Record<string, ReactNode> = {
    bold: <path d="M6 4h5a3 3 0 0 1 0 6H6Zm0 6h6a3 3 0 0 1 0 6H6Z" />,
    italic: <path d="M12 4H8.5M11.5 16H8M11 4 9 16" />,
    underline: <path d="M6 4v5a4 4 0 0 0 8 0V4M5 17h10" />,
    "al-left": <path d="M4 5h12M4 9h8M4 13h12M4 17h7" />,
    "al-center": <path d="M4 5h12M6 9h8M4 13h12M6.5 17h7" />,
    "al-right": <path d="M4 5h12M8 9h8M4 13h12M9 17h7" />,
  };
  return (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {d[name]}
    </svg>
  );
}

/** The shared IconButton. In Bad it ships with `margin: 8px` baked in. */
function IconButton({ label, pressed, onClick, children }: { label: string; pressed?: boolean; onClick?: () => void; children: ReactNode }) {
  return (
    <button type="button" className="smg-ib" data-ib aria-label={label} title={label} aria-pressed={pressed} onClick={onClick}>
      {children}
    </button>
  );
}

interface Result {
  items: Span[];
  margins: { x: number; y: number; w: number; h: number }[];
  boxes: { x: number; y: number; w: number; h: number }[];
  lines: { x: number; ok: boolean }[];
  edgeDelta: number;
  stray: number;
}

function measure(c: Ctx): Result {
  const margins: Result["margins"] = [];
  const boxes: Result["margins"] = [];
  const items: (Span | null)[] = [];
  let stray = 0;
  c.qa("[data-ib]").forEach((el, i) => {
    const b = c.box(el);
    const cs = getComputedStyle(el);
    const [mt, mr, mb, ml] = ["top", "right", "bottom", "left"].map((s) => parseFloat(cs.getPropertyValue(`margin-${s}`)) || 0);
    if (ml) margins.push({ x: b.x - ml, y: b.y - mt, w: ml, h: b.h + mt + mb });
    if (mr) margins.push({ x: b.r, y: b.y - mt, w: mr, h: b.h + mt + mb });
    if (mt) margins.push({ x: b.x, y: b.y - mt, w: b.w, h: mt });
    if (mb) margins.push({ x: b.x, y: b.b, w: b.w, h: mb });
    if (i === 0 && ml) items.push({ axis: "x", x: b.x - ml, y: b.y - mt, w: ml, h: b.h + mt + mb, v: Math.round(ml), tone: "margin", side: "end", tag: "margin" });
    stray += ml + mr;
  });
  // Bad: two adjacent buttons in a group end up margin + margin apart
  const firstGroup = c.q("[data-m=toolbar] .smg-group");
  const ibs = firstGroup ? Array.from(firstGroup.querySelectorAll("[data-ib]")) : [];
  const ml = ibs[0] ? parseFloat(getComputedStyle(ibs[0]).marginRight) || 0 : 0;
  if (ml && ibs[1]) items.push(gap(c, ibs[0], ibs[1], "x", { tone: "margin", side: "start", tag: `${ml}+${ml}` }));
  // gaps owned by layout parents (label the first gap of each parent only)
  c.qa("[data-gap]").forEach((parent) => {
    const kids = Array.from(parent.children).filter((k) => (k as HTMLElement).offsetWidth > 0);
    for (let i = 0; i < kids.length - 1; i++) {
      const g = gap(c, kids[i], kids[i + 1], "x", { tone: "gap", side: parent.dataset.m === "toolbar" ? "start" : "end", tag: i === 0 ? "gap" : undefined });
      if (g && i > 0) g.hideTag = true;
      items.push(g);
    }
  });
  c.qa("[data-ib]").forEach((el) => {
    const b = c.box(el);
    boxes.push(b);
  });
  const title = c.q("[data-m=title]");
  const firstIcon = c.q("[data-m=toolbar] [data-ib] svg");
  const t = title ? c.box(title).x : 0;
  const f = firstIcon ? c.box(firstIcon.parentElement!).x : 0;
  const delta = Math.round(f - t);
  return {
    items: spans(items),
    margins,
    boxes,
    lines: [
      { x: t, ok: delta === 0 },
      ...(delta === 0 ? [] : [{ x: f, ok: false }]),
    ],
    edgeDelta: delta,
    stray,
  };
}

function Editor({ v }: { v: Variant }) {
  const [on, setOn] = useState(OVERLAY_DEFAULT);
  const [fmt, setFmt] = useState({ bold: false, italic: false, underline: false });
  const [align, setAlign] = useState<"left" | "center" | "right">("left");
  const stage = useRef<HTMLDivElement>(null);
  const m = useMeasure(stage, on, measure, [fmt, align]);
  const toggle = (k: keyof typeof fmt) => setFmt((f) => ({ ...f, [k]: !f[k] }));

  return (
    <div className={`sp-root smg-root smg-${v}`}>
      <div className="sp-stage" ref={stage}>
        <div className="smg-scroll">
          <div className="smg-top">
            <div className="smg-title" data-m="title">
              Q4 launch brief
            </div>
            <div className="smg-meta">Atlas launch · edited 2m ago</div>
          </div>
          <div className="smg-toolbar" data-m="toolbar" role="toolbar" aria-label="Formatting" data-gap={v === "good" ? "16" : undefined}>
            <div className="smg-group" data-gap={v === "good" ? "4" : undefined}>
              <IconButton label="Bold" pressed={fmt.bold} onClick={() => toggle("bold")}>
                <Glyph name="bold" />
              </IconButton>
              <IconButton label="Italic" pressed={fmt.italic} onClick={() => toggle("italic")}>
                <Glyph name="italic" />
              </IconButton>
              <IconButton label="Underline" pressed={fmt.underline} onClick={() => toggle("underline")}>
                <Glyph name="underline" />
              </IconButton>
            </div>
            <span className="smg-div" aria-hidden />
            <div className="smg-group" data-gap={v === "good" ? "4" : undefined}>
              {(["left", "center", "right"] as const).map((a) => (
                <IconButton key={a} label={`Align ${a}`} pressed={align === a} onClick={() => setAlign(a)}>
                  <Glyph name={`al-${a}`} />
                </IconButton>
              ))}
            </div>
            <span className="smg-div" aria-hidden />
            <div className="smg-group" data-gap={v === "good" ? "4" : undefined}>
              <IconButton label="Share">
                <Icon name="share" size={16} />
              </IconButton>
              <IconButton label="Export">
                <Icon name="download" size={16} />
              </IconButton>
            </div>
          </div>
          <div className="smg-doc">
            <p
              className="smg-p"
              style={{
                fontWeight: fmt.bold ? 600 : undefined,
                fontStyle: fmt.italic ? "italic" : undefined,
                textDecoration: fmt.underline ? "underline" : undefined,
                textAlign: align,
              }}
            >
              Atlas ships to all Business workspaces on Jan 14. Billing v2 proration must land first, and the press kit page goes live the same morning.
            </p>
            <article className="dk-card smg-comment">
              <div className="smg-comment__head">
                <Avatar id="priya" size={22} />
                <span className="smg-comment__who">Priya Shah</span>
                <span className="smg-comment__when">10:24</span>
              </div>
              <p className="smg-comment__body">Can we move the press embargo to 9am PT so EMEA isn’t first?</p>
              <div className="smg-comment__foot" data-gap={v === "good" ? "4" : undefined}>
                <IconButton label="Reply">
                  <Icon name="message" size={16} />
                </IconButton>
                <IconButton label="Resolve">
                  <Icon name="check" size={16} />
                </IconButton>
                <IconButton label="More">
                  <Icon name="more-h" size={16} />
                </IconButton>
              </div>
            </article>
          </div>
        </div>
        {m && (
          <div className="sp-layer" aria-hidden>
            {m.boxes.map((r, i) => (
              <div key={`b${i}`} className="smg-box" style={{ left: r.x, top: r.y, width: r.w, height: r.h }} />
            ))}
            {m.margins.map((r, i) => (
              <div key={i} className="smg-margin" style={{ left: r.x, top: r.y, width: r.w, height: r.h }} />
            ))}
            {m.lines.map((l, i) => (
              <div key={i} className={`smg-line ${l.ok ? "is-ok" : "is-bad"}`} style={{ left: l.x }} />
            ))}
          </div>
        )}
        <SpanLayer items={m?.items ?? null} />
      </div>
      <DemoStrip
        readout={
          m ? (
            <>
              <Readout tone={m.edgeDelta === 0 ? "good" : "bad"}>{m.edgeDelta === 0 ? "edge aligned" : `edge off by ${m.edgeDelta}px`}</Readout>
              <Readout tone={m.stray ? "bad" : "good"}>{m.margins.length ? `${m.margins.length / 4 | 0} buttons carry margin` : "0 margins"}</Readout>
            </>
          ) : undefined
        }
      >
        <SpToggle on={on} onChange={setOn}>
          Show box model
        </SpToggle>
        {on && (
          <span className="smg-legend">
            <i className="is-m" /> margin <i className="is-g" /> gap
          </span>
        )}
      </DemoStrip>
    </div>
  );
}

export function Bad() {
  return <Editor v="bad" />;
}
export function Good() {
  return <Editor v="good" />;
}

export const meta: DemoModule["meta"] = {
  hint: "Check whether the Bold button lines up with the doc title, then turn on Show box model.",
  height: 460,
};
