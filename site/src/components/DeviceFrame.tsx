import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import type { FrameKind } from "../demos/registry";
import "./DeviceFrame.css";

function StatusBar({ dark }: { dark?: boolean }) {
  return (
    <div className={`df-status ${dark ? "df-status--dark" : ""}`} aria-hidden>
      <span className="df-status__time">9:41</span>
      <span className="df-status__icons">
        <svg width="18" height="11" viewBox="0 0 18 11"><rect x="0" y="7" width="3" height="4" rx="1" /><rect x="5" y="5" width="3" height="6" rx="1" /><rect x="10" y="2.5" width="3" height="8.5" rx="1" /><rect x="15" y="0" width="3" height="11" rx="1" /></svg>
        <svg width="16" height="11" viewBox="0 0 16 11"><path d="M8 2.2c2.2 0 4.2.9 5.7 2.3l1.1-1.1A9.6 9.6 0 0 0 8 .6 9.6 9.6 0 0 0 1.2 3.4l1.1 1.1A8 8 0 0 1 8 2.2Zm0 3.2c1.3 0 2.5.5 3.4 1.3l1.1-1.1A6.4 6.4 0 0 0 8 3.8a6.4 6.4 0 0 0-4.5 1.8l1.1 1.1c.9-.8 2.1-1.3 3.4-1.3Zm0 3.2c.5 0 .9.2 1.2.5L8 10.4 6.8 9.1c.3-.3.7-.5 1.2-.5Z" /></svg>
        <svg width="26" height="12" viewBox="0 0 26 12"><rect x="0.5" y="0.5" width="22" height="11" rx="3" fill="none" stroke="currentColor" opacity=".4" /><rect x="2" y="2" width="17" height="8" rx="1.6" /><rect x="23.5" y="4" width="1.6" height="4" rx=".8" opacity=".4" /></svg>
      </span>
    </div>
  );
}

export function DeviceFrame({
  kind,
  children,
  height = 440,
  url = "relay.app/halcyon",
}: {
  kind: FrameKind;
  children: ReactNode;
  height?: number;
  url?: string;
}) {
  if (kind === "browser") {
    return <BrowserFrame height={height} url={url}>{children}</BrowserFrame>;
  }
  if (kind === "duo") {
    return <DuoFrame height={height}>{children}</DuoFrame>;
  }
  return <PhoneFrame kind={kind}>{children}</PhoneFrame>;
}

/** Desktop demos are designed for ≥ 560px. Narrower than that (phones), scale the
 *  whole screen down like a screenshot instead of letting the mock reflow. */
const MIN_W = 560;
function BrowserFrame({ children, height, url }: { children: ReactNode; height: number; url: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = (w: number) => setScale(w > 0 && w < MIN_W ? w / MIN_W : 1);
    measure(el.getBoundingClientRect().width);
    const ro = new ResizeObserver(([e]) => measure(e.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const scaled = scale < 1;
  return (
      <div className="df df--browser">
        <div className="df-browser__bar" aria-hidden>
          <span className="df-lights"><i /><i /><i /></span>
          <span className="df-url">
            <svg width="10" height="12" viewBox="0 0 10 12"><path d="M2 5V3.5a3 3 0 0 1 6 0V5M1 5h8v6.5H1Z" fill="none" stroke="currentColor" strokeWidth="1.3" /></svg>
            {url}
          </span>
          <span />
        </div>
        <div ref={ref} className="df-browser__screen" style={{ height: height * scale }}>
          <div
            className="dk"
            style={scaled ? { width: MIN_W, height, transform: `scale(${scale})`, transformOrigin: "0 0" } : undefined}
          >
            {children}
          </div>
        </div>
      </div>
  );
}

function DuoFrame({ children, height = 400 }: { children: ReactNode; height?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const DUO_W = 540;
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = (w: number) => setScale(w > 0 && w < DUO_W ? w / DUO_W : 1);
    measure(el.getBoundingClientRect().width);
    const ro = new ResizeObserver(([e]) => measure(e.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const scaled = scale < 1;
  return (
    <div className="df df--duo">
      <div ref={ref} className="df-duo__screen" style={{ height: height * scale }}>
        <div
          className="dk dk-ios dk-duo"
          style={scaled ? { width: DUO_W, height, transform: `scale(${scale})`, transformOrigin: "0 0" } : { height }}
        >
          {children}
        </div>
      </div>
    </div>
  );
}

function PhoneFrame({ kind, children }: { kind: FrameKind; children: ReactNode }) {
  const android = kind === "android";
  const web = kind === "phone-web";
  return (
    <div className={`df df--phone ${android ? "df--android" : "df--iphone"}`}>
      <div className="df-phone__screen">
        <div className={`dk ${android ? "dk-android" : "dk-ios"} ${web ? "dk-ios-web" : ""}`}>
          {web ? (
            <div className="df-web">
              <div className="df-web__content">{children}</div>
              <div className="df-web__chrome" aria-hidden>
                <span className="df-web__url">relay.app</span>
              </div>
            </div>
          ) : (
            children
          )}
        </div>
        <StatusBar />
        {!android && <div className="df-island" aria-hidden />}
        <div className="df-home" aria-hidden />
      </div>
    </div>
  );
}
