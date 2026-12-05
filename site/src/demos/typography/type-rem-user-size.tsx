import { useLayoutEffect, useRef, useState, type CSSProperties, type RefObject } from "react";
import "./type-rem-user-size.css";
import { Avatar, Note, StatusDot } from "../kit/primitives";
import { Icon } from "../kit/Icon";
import { ISSUES } from "../kit/data";
import type { DemoModule } from "../registry";
import { DemoStrip, Meter, StripLabel } from "./typ-shared";

/*
 * The demo can't change the real <html> font-size, so the simulated browser
 * default lives in --root on the app container. Good maps every "rem" to
 * calc(n * var(--root)); Bad uses hard px, so the setting has nothing to act on.
 */

function useWidth(ref: RefObject<HTMLElement | null>) {
  const [w, setW] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setW(el.clientWidth));
    ro.observe(el);
    setW(el.clientWidth);
    return () => ro.disconnect();
  }, [ref]);
  return w;
}

function Controls({ size, setSize, body, tone }: { size: number; setSize: (n: number) => void; body: number; tone: "bad" | "good" }) {
  return (
    <DemoStrip>
      <StripLabel>Browser default font size</StripLabel>
      <input type="range" min={16} max={32} step={1} value={size} onChange={(e) => setSize(Number(e.target.value))} aria-label="Browser default font size" />
      <span className="trs-val">
        {size}px{size === 16 ? " (default)" : ` (${Math.round((size / 16) * 100)}%)`}
      </span>
      <span className="dk-grow" />
      <Meter tone={size === 16 ? "neutral" : tone}>Body text {body}px</Meter>
    </DemoStrip>
  );
}

const NAV = [
  { icon: "inbox", label: "Inbox", n: 4 },
  { icon: "user", label: "My issues", n: 7 },
  { icon: "layers", label: "Atlas launch" },
  { icon: "layers", label: "Billing v2" },
  { icon: "layers", label: "Infra hardening" },
];
const ROWS = ISSUES.slice(0, 7);

function App({ v, narrow }: { v: "bad" | "good"; narrow: boolean }) {
  return (
    <div className={`trs-app trs-${v} ${narrow ? "is-narrow" : "is-wide"}`}>
      <nav className="trs-side" aria-label="Main">
        <div className="trs-ws">
          <span className="trs-ws__logo">H</span>
          <span className="trs-ws__name">Halcyon Labs</span>
        </div>
        {NAV.map((n, i) => (
          <a key={n.label} href="#" className="trs-nav" aria-current={i === 1 ? "page" : undefined} onClick={(e) => e.preventDefault()}>
            <Icon name={n.icon} size={15} />
            <span className="trs-nav__l">{n.label}</span>
            {n.n ? <span className="trs-nav__n">{n.n}</span> : null}
          </a>
        ))}
      </nav>
      <main className="trs-main">
        <h3 className="trs-h">My issues</h3>
        <ul className="trs-list">
          {ROWS.map((i) => (
            <li key={i.key} className="trs-row">
              <StatusDot status={i.status} />
              <span className="trs-key">{i.key}</span>
              <span className="trs-title">{i.title}</span>
              <Avatar id={i.assignee} size={20} />
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}

export function Bad() {
  const [size, setSize] = useState(16);
  const ref = useRef<HTMLDivElement>(null);
  const w = useWidth(ref);
  // @media (min-width: 900px) — a px breakpoint, scaled to this frame as 480px
  const narrow = w < 480;
  return (
    <div className="trs-root">
      <Controls size={size} setSize={setSize} body={14} tone="bad" />
      <div className="trs-stage" ref={ref} style={{ "--root": `${size}px` } as CSSProperties}>
        <App v="bad" narrow={narrow} />
        {size >= 20 && <Note tone="bad">Your {size}px setting was ignored: every size is hard-coded in px, so text stays 14px.</Note>}
      </div>
    </div>
  );
}

export function Good() {
  const [size, setSize] = useState(16);
  const ref = useRef<HTMLDivElement>(null);
  const w = useWidth(ref);
  // @media (min-width: 56rem) — a rem breakpoint, scaled to this frame as 30rem
  const narrow = w < 30 * size;
  return (
    <div className="trs-root">
      <Controls size={size} setSize={setSize} body={Math.round(size * 0.875 * 10) / 10} tone="good" />
      <div className="trs-stage" ref={ref} style={{ "--root": `${size}px` } as CSSProperties}>
        <App v="good" narrow={narrow} />
      </div>
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Drag Browser default font size to 24px in each pane, like a low-vision user would set it.",
  height: 480,
};
