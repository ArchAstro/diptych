import { useRef, useState } from "react";
import "./space-rtl-logical.css";
import { Icon } from "../kit/Icon";
import { Avatar } from "../kit/primitives";
import type { DemoModule } from "../registry";
import { DemoStrip, OVERLAY_DEFAULT, Readout, SpSeg, SpToggle, SpanLayer, spans, useMeasure, type Ctx, type Span } from "./sp-shared";

type Variant = "bad" | "good";
type Dir = "ltr" | "rtl";

const NOTES = [
  { id: "n1", who: "tomas", en: ["Tomás mentioned you", "REL-142 Invoice PDF currency"], he: ["תומאס הזכיר אותך", "REL-142 מטבע ב־PDF של החשבונית"], time: { en: "2m", he: "לפני 2 ד׳" } },
  { id: "n2", who: "priya", en: ["Priya assigned you", "REL-139 Onboarding checklist"], he: ["פריה הקצתה לך", "REL-139 רשימת הצטרפות"], time: { en: "18m", he: "לפני 18 ד׳" } },
  { id: "n3", who: "ada", en: ["Ada approved your change", "Atlas launch · hero copy"], he: ["עדה אישרה את השינוי", "השקת Atlas · טקסט ראשי"], time: { en: "1h", he: "לפני שעה" } },
  { id: "n4", who: "sam", en: ["Sam replied in a thread", "Proration preview"], he: ["סאם השיב בשרשור", "תצוגת חיוב יחסי"], time: { en: "3h", he: "לפני 3 ש׳" } },
];

interface M {
  items: Span[];
  start: number;
  end: number;
  gap: number;
}

function measure(c: Ctx, dir: Dir): M {
  const row = c.q("[data-m=row]");
  if (!row) return { items: [], start: 0, end: 0, gap: 0 };
  const R = c.box(row);
  const av = row.querySelector("[data-m=av]")!;
  const text = row.querySelector("[data-m=text]")!;
  const time = row.querySelector("[data-m=time]")!;
  const A = c.box(av);
  const T = c.box(text);
  const M = c.box(time);
  const cs = getComputedStyle(row);
  const bl = parseFloat(cs.borderLeftWidth) || 0;
  const br = parseFloat(cs.borderRightWidth) || 0;
  const ltr = dir === "ltr";
  // flow-relative: "start" is the edge reading begins at
  const startPx = ltr ? A.x - (R.x + bl) : R.r - br - A.r;
  const endPx = ltr ? R.r - br - M.r : M.x - (R.x + bl);
  const gapPx = ltr ? T.x - A.r : A.x - T.r;
  const cross: [number, number] = [A.y, A.b];
  const mk = (x: number, w: number, v: number, tag: string, tone: Span["tone"]): Span => ({ axis: "x", x, y: cross[0], w, h: cross[1] - cross[0], v: Math.round(v), tone, tag, side: "end", flagOff: false });
  const items = spans([
    mk(ltr ? R.x + bl : A.r, startPx, startPx, "start", "pad"),
    mk(ltr ? M.r : R.x + bl, endPx, endPx, "end", "pad"),
    gapPx > 0.5 ? mk(ltr ? A.r : T.r, gapPx, gapPx, "gap", "gap") : null,
  ]);
  return { items, start: Math.round(startPx), end: Math.round(endPx), gap: Math.round(gapPx) };
}

function Inbox({ v }: { v: Variant }) {
  const [dir, setDir] = useState<Dir>(typeof location !== "undefined" && /[?&]dir=rtl/.test(location.hash) ? "rtl" : "ltr");
  const [on, setOn] = useState(OVERLAY_DEFAULT);
  const [read, setRead] = useState<Set<string>>(new Set(["n4"]));
  const stage = useRef<HTMLDivElement>(null);
  const m = useMeasure(stage, on, (c) => measure(c, dir), [dir, read]);
  const he = dir === "rtl";

  return (
    <div className={`sp-root srl-root srl-${v}`}>
      <div className="sp-stage srl-stage" ref={stage}>
        <section className="srl-panel" dir={dir} lang={he ? "he" : "en"} aria-label={he ? "התראות" : "Notifications"}>
          <header className="srl-head">
            <h2 className="srl-title">{he ? "התראות" : "Notifications"}</h2>
            <button type="button" className="dk-btn dk-btn--ghost srl-mark" onClick={() => setRead(new Set(NOTES.map((n) => n.id)))}>
              <Icon name="check" size={14} stroke={2} /> {he ? "סמן הכל כנקרא" : "Mark all read"}
            </button>
          </header>
          <ul className="srl-list">
            {NOTES.map((n, i) => {
              const [title, sub] = he ? n.he : n.en;
              const unread = !read.has(n.id);
              return (
                <li key={n.id}>
                  <button type="button" className="srl-row" data-m={i === 0 ? "row" : undefined} onClick={() => setRead((s) => new Set(s).add(n.id))}>
                    <span className="srl-av" data-m="av">
                      {unread && <span className="srl-dot" aria-label={he ? "לא נקרא" : "Unread"} />}
                      <Avatar id={n.who} size={32} />
                    </span>
                    <span className="srl-text" data-m="text">
                      <span className="srl-t">
                        {title}
                        <span className="srl-chev" aria-hidden>
                          <Icon name="chevron-right" size={14} stroke={2} />
                        </span>
                      </span>
                      <span className="srl-sub">{sub}</span>
                    </span>
                    <span className="srl-time" data-m="time">
                      {he ? n.time.he : n.time.en}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
        <SpanLayer items={m?.items ?? null} />
      </div>
      <DemoStrip
        readout={
          m ? (
            <Readout tone={m.gap >= 12 && m.start === 24 && m.end === 16 ? "good" : "bad"}>
              start {m.start} · gap {m.gap} · end {m.end}
            </Readout>
          ) : undefined
        }
      >
        <SpSeg
          label="Direction"
          value={dir}
          onChange={setDir}
          options={[
            { v: "ltr", label: "dir=ltr" },
            { v: "rtl", label: "dir=rtl" },
          ]}
        />
        <SpToggle on={on} onChange={setOn}>
          Show spacing
        </SpToggle>
      </DemoStrip>
    </div>
  );
}

export function Bad() {
  return <Inbox v="bad" />;
}
export function Good() {
  return <Inbox v="good" />;
}

export const meta: DemoModule["meta"] = {
  hint: "Switch to dir=rtl and look at where the avatar, unread dot, timestamp and chevron end up. Then turn on Show spacing.",
  height: 440,
};
