import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import "./space-mobile-margins.css";
import { Icon } from "../kit/Icon";
import { Avatar } from "../kit/primitives";
import { ME } from "../kit/data";
import type { DemoModule } from "../registry";
import { DemoStrip, OVERLAY_DEFAULT, Readout, SpSeg, SpToggle, useMeasure, type Ctx } from "./sp-shared";

type Variant = "bad" | "good";
type Orient = "portrait" | "landscape";

// iPhone 15 logical viewport and its safe-area insets. Desktop browsers report env() as 0,
// so the demo sets the same values as custom properties (--sa-*) and the CSS reads those
// exactly where real CSS would read env(safe-area-inset-*).
const DEVICE = {
  portrait: { w: 393, h: 852, top: 59, right: 0, bottom: 34, left: 0 },
  landscape: { w: 852, h: 393, top: 0, right: 59, bottom: 21, left: 59 },
};

interface Msg {
  who: string;
  text: string;
}
const START: Msg[] = [
  { who: "ada", text: "Hero v3 is up in Figma. Two crops for the launch page." },
  { who: "ada", text: "Leaning toward the tighter one." },
  { who: "tomas", text: "Tighter one. The wide crop puts the CTA under the fold on 13\" laptops." },
  { who: "priya", text: "Agree. Can we check it on iPhone mini too?" },
  { who: "priya", text: "Last time the headline wrapped to four lines." },
  { who: "mina", text: "I’ll test both on device this afternoon." },
];
const NAMES: Record<string, string> = { ada: "Ada", tomas: "Tomás", priya: "Priya", mina: "Mina", sam: "Sam", leo: "Leo" };

interface Hit {
  x: number;
  y: number;
  w: number;
  h: number;
  bad: boolean;
}

function measure(c: Ctx, insets: { x: number; y: number; w: number; h: number }[]): { hits: Hit[]; n: number } {
  const list = c.q(".smm-list");
  const L = list ? c.box(list) : null;
  const hits = c.qa("[data-safe]").filter((el) => {
    // ignore messages scrolled out of the list's viewport
    if (!L || !list?.contains(el)) return true;
    const b = c.box(el);
    return b.b > L.y + 1 && b.y < L.b - 1;
  }).map((el) => {
    const b = c.box(el);
    const e = 0.5; // touching an inset edge is fine; overlapping it is not
    const bad = insets.some((r) => b.x < r.x + r.w - e && b.r > r.x + e && b.y < r.y + r.h - e && b.b > r.y + e);
    return { x: b.x, y: b.y, w: b.w, h: b.h, bad };
  });
  return { hits, n: hits.filter((h) => h.bad).length };
}

function Chat({ v }: { v: Variant }) {
  const [orient, setOrient] = useState<Orient>(typeof location !== "undefined" && /[?&]orient=landscape/.test(location.hash) ? "landscape" : "portrait");
  const [on, setOn] = useState(OVERLAY_DEFAULT);
  const [msgs, setMsgs] = useState(START);
  const [draft, setDraft] = useState("");
  const [fit, setFit] = useState({ w: 600, h: 460 });
  const stageRef = useRef<HTMLDivElement>(null);
  const screenRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const d = DEVICE[orient];

  useLayoutEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setFit({ w: el.offsetWidth, h: el.offsetHeight }));
    ro.observe(el);
    setFit({ w: el.offsetWidth, h: el.offsetHeight });
    return () => ro.disconnect();
  }, []);
  useLayoutEffect(() => {
    const l = listRef.current;
    if (l) l.scrollTop = l.scrollHeight;
  }, [msgs, orient]);

  const scale = Math.min((fit.w - 32) / (d.w + 24), (fit.h - 24) / (d.h + 24));
  // inset regions + hardware (island, home indicator) in logical px
  const insets = [
    d.top && { x: 0, y: 0, w: d.w, h: d.top },
    d.bottom && { x: 0, y: d.h - d.bottom, w: d.w, h: d.bottom },
    d.left && { x: 0, y: 0, w: d.left, h: d.h },
    d.right && { x: d.w - d.right, y: 0, w: d.right, h: d.h },
  ].filter(Boolean) as { x: number; y: number; w: number; h: number }[];
  const m = useMeasure(screenRef, on, (c) => measure(c, insets), [orient, msgs.length]);

  const send = () => {
    const t = draft.trim();
    if (!t) return;
    setMsgs((x) => [...x, { who: ME.id, text: t }]);
    setDraft("");
  };

  const vars = {
    width: d.w,
    height: d.h,
    "--sa-top": `${d.top}px`,
    "--sa-right": `${d.right}px`,
    "--sa-bottom": `${d.bottom}px`,
    "--sa-left": `${d.left}px`,
  } as CSSProperties;

  return (
    <div className={`sp-root smm-root smm-${v}`}>
      <div className="sp-stage smm-stage" ref={stageRef}>
        <div className={`smm-device smm-device--${orient}`} style={{ width: d.w + 24, height: d.h + 24, transform: `translate(-50%, -50%) scale(${scale})` }}>
          <div className="smm-screen" ref={screenRef} style={vars}>
            <header className="smm-head">
              <button type="button" className="smm-back" aria-label="Back" data-safe>
                <Icon name="chevron-left" size={22} stroke={2} />
              </button>
              <div className="smm-head__t" data-safe>
                <div className="smm-chan"># design-crit</div>
                <div className="smm-members">6 members</div>
              </div>
            </header>
            <div className="smm-list" ref={listRef}>
              {msgs.map((msg, i) => {
                const first = i === 0 || msgs[i - 1].who !== msg.who;
                return (
                  <div key={i} className={`smm-msg${first ? " is-first" : ""}${msg.who === ME.id ? " is-me" : ""}`}>
                    <div className="smm-av" data-safe={first ? "" : undefined}>
                      {first && <Avatar id={msg.who} size={32} />}
                    </div>
                    <div className="smm-body">
                      {first && <div className="smm-name">{NAMES[msg.who]}</div>}
                      <div className="smm-bubble" data-safe>
                        {msg.text}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            <form
              className="smm-composer"
              onSubmit={(e) => {
                e.preventDefault();
                send();
              }}
            >
              <input className="smm-input" placeholder="Message #design-crit" value={draft} onChange={(e) => setDraft(e.target.value)} aria-label="Message" data-safe />
              <button type="submit" className="smm-send" aria-label="Send" disabled={!draft.trim()} data-safe>
                <Icon name="send" size={20} stroke={1.9} />
              </button>
            </form>
            {/* hardware */}
            <div className="smm-island" aria-hidden />
            <div className="smm-home" aria-hidden />
            <div className="smm-status" aria-hidden>
              <span>9:41</span>
            </div>
            {on && (
              <div className="smm-ov" aria-hidden>
                {insets.map((r, i) => (
                  <div key={i} className="smm-inset" style={{ left: r.x, top: r.y, width: r.w, height: r.h }} />
                ))}
                {m?.hits.map((h, i) => (
                  <div key={i} className={`smm-hit ${h.bad ? "is-bad" : "is-ok"}`} style={{ left: h.x, top: h.y, width: h.w, height: h.h }} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
      <DemoStrip readout={m ? <Readout tone={m.n ? "bad" : "good"}>{m.n ? `${m.n} element${m.n === 1 ? "" : "s"} in unsafe areas` : "All content inside safe area"}</Readout> : undefined}>
        <SpSeg
          label="Orientation"
          value={orient}
          onChange={setOrient}
          options={[
            { v: "portrait", label: "Portrait" },
            { v: "landscape", label: "Landscape" },
          ]}
        />
        <SpToggle on={on} onChange={setOn}>
          Show safe areas
        </SpToggle>
      </DemoStrip>
    </div>
  );
}

export function Bad() {
  return <Chat v="bad" />;
}
export function Good() {
  return <Chat v="good" />;
}

export const meta: DemoModule["meta"] = {
  frame: "browser",
  hint: "Try to tap Send, then switch to Landscape and look at the avatars beside the notch. Turn on Show safe areas.",
  height: 540,
};
