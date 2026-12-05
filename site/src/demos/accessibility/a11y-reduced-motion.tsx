import "./a11y-reduced-motion.css";
import { useEffect, useRef, useState, type RefObject } from "react";
import { Icon } from "../kit/Icon";
import { Avatar, Note, useToast } from "../kit/primitives";
import { ISSUES, PROJECTS } from "../kit/data";
import type { DemoModule } from "../registry";
import { LabBar, LabSwitch } from "./_shared";

type Route = "overview" | "activity";

function useOsReducedMotion() {
  const [reduce, setReduce] = useState(() => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setReduce(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return [reduce, setReduce] as const;
}

/** Marks .rm-card elements as revealed when they scroll into view. */
function useReveal(scrollRef: RefObject<HTMLDivElement | null>, key: string) {
  useEffect(() => {
    const root = scrollRef.current;
    if (!root) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            (e.target as HTMLElement).dataset.in = "true";
            io.unobserve(e.target);
          }
        }
      },
      { root, threshold: 0.15 },
    );
    root.querySelectorAll(".rm-card").forEach((c) => io.observe(c));
    return () => io.disconnect();
  }, [scrollRef, key]);
}

function Overview() {
  return (
    <div className="rm-grid">
      {PROJECTS.map((p, i) => (
        <div key={p.id} className="rm-card" style={{ ["--i" as string]: i % 2 }}>
          <div className="dk-row">
            <span className="rm-swatch" style={{ background: `oklch(0.62 0.15 ${p.color})` }} />
            <span className="rm-card__title dk-truncate">{p.name}</span>
          </div>
          <div className="rm-bar">
            <span style={{ width: `${[72, 45, 30, 58][i]}%`, background: `oklch(0.62 0.15 ${p.color})` }} />
          </div>
          <div className="dk-small dk-muted">{[72, 45, 30, 58][i]}% complete · {[14, 22, 9, 17][i]} open</div>
        </div>
      ))}
      {ISSUES.slice(0, 4).map((is, i) => (
        <div key={is.key} className="rm-card" style={{ ["--i" as string]: i % 2 }}>
          <div className="dk-row">
            <span className="dk-mono dk-faint">{is.key}</span>
            <span className="dk-grow" />
            <Avatar id={is.assignee} size={20} />
          </div>
          <div className="rm-card__title rm-clamp">{is.title}</div>
          <div className="dk-small dk-muted">{is.status}</div>
        </div>
      ))}
    </div>
  );
}

function Activity() {
  return (
    <div className="rm-feed">
      {ISSUES.slice(0, 7).map((is) => (
        <div key={is.key} className="rm-card rm-card--row">
          <Avatar id={is.assignee} size={22} />
          <div className="dk-grow" style={{ minWidth: 0 }}>
            <div className="dk-truncate">
              <span className="dk-mono dk-faint">{is.key}</span> moved to <b>{is.status}</b>
            </div>
            <div className="dk-small dk-faint dk-truncate">{is.title}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

function Dashboard({ good }: { good: boolean }) {
  const [osReduce, setReduce] = useOsReducedMotion();
  // Bad ignores the preference entirely; Good opts *in* to motion only when allowed.
  const motion = good && osReduce ? "reduced" : "full";
  const [route, setRoute] = useState<Route>("overview");
  const [videoPaused, setVideoPaused] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const heroBg = useRef<HTMLDivElement>(null);
  const toast = useToast(2400);
  useReveal(scrollRef, `${route}-${motion}`);

  useEffect(() => {
    if (!note) return;
    const t = window.setTimeout(() => setNote(null), 3200);
    return () => window.clearTimeout(t);
  }, [note]);

  // Reset parallax when motion turns off.
  useEffect(() => {
    if (motion === "reduced" && heroBg.current) heroBg.current.style.transform = "";
  }, [motion]);

  // Good + reduced: the video starts on its poster frame; the visitor can still choose Play.
  const [userPlay, setUserPlay] = useState(false);
  const videoOn = !good ? true : motion === "reduced" ? userPlay : !videoPaused;

  const onScroll = () => {
    const el = scrollRef.current;
    if (!el || !heroBg.current || motion === "reduced") return;
    const factor = good ? 0.25 : 0.5;
    heroBg.current.style.transform = `translate3d(0, ${el.scrollTop * factor}px, 0) scale(1.1)`;
  };

  const toggleReduce = (v: boolean) => {
    setReduce(v);
    setUserPlay(false);
    if (!good && v) setNote("Reduce motion is on. This page ignores it: parallax, fly-ins and zooms keep running.");
    if (good) setNote(v ? "Reduced: header static, cards fade, routes crossfade, video paused on a poster." : "Full motion: gentle, short, and the video has a pause button.");
  };

  return (
    <div className={`rm-root ${good ? "rm-good" : "rm-bad"}`} data-motion={motion}>
      <LabBar label="OS setting">
        <LabSwitch checked={osReduce} onChange={toggleReduce}>
          Reduce motion
        </LabSwitch>
      </LabBar>
      <div className="rm-app">
        <div className="rm-nav">
          <span className="rm-nav__title">Atlas launch</span>
          <div className="rm-tabs" role="tablist" aria-label="Dashboard">
            {(["overview", "activity"] as Route[]).map((r) => (
              <button
                key={r}
                type="button"
                role="tab"
                aria-selected={route === r}
                className="rm-tab"
                onClick={() => {
                  setRoute(r);
                  scrollRef.current?.scrollTo({ top: 0 });
                }}
              >
                {r === "overview" ? "Overview" : "Activity"}
              </button>
            ))}
          </div>
          <span className="dk-grow" />
          <button
            type="button"
            className="dk-btn rm-pin"
            aria-pressed={pinned}
            onClick={() => {
              setPinned(!pinned);
              toast.show(pinned ? "Unpinned from sidebar" : "Pinned to sidebar");
            }}
          >
            <Icon name="pin" size={14} /> {pinned ? "Pinned" : "Pin"}
          </button>
        </div>
        <div className="rm-scroll" ref={scrollRef} onScroll={onScroll}>
          <div className="rm-hero">
            <div ref={heroBg} className={`rm-video ${videoOn ? "is-playing" : ""}`} aria-hidden="true">
              <i />
              <i />
              <i />
            </div>
            <div className="rm-hero__content">
              <div className="rm-hero__kicker">Halcyon Labs · Q1 launch</div>
              <div className="rm-hero__title">Atlas launch</div>
              <div className="dk-small" style={{ opacity: 0.85 }}>
                38 issues · ships Jan 14
              </div>
            </div>
            {good && (
              <button
                type="button"
                className="rm-video__ctrl"
                aria-label={videoOn ? "Pause background video" : "Play background video"}
                onClick={() => {
                  if (motion === "reduced") setUserPlay(!userPlay);
                  else setVideoPaused(!videoPaused);
                }}
              >
                <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true">
                  {videoOn ? <path d="M2.5 1.5h2.2v9H2.5zM7.3 1.5h2.2v9H7.3z" /> : <path d="M3 1.3v9.4L10.5 6z" />}
                </svg>
                {videoOn ? "Pause" : "Play"}
              </button>
            )}
          </div>
          <div key={route} className="rm-view">
            {route === "overview" ? <Overview /> : <Activity />}
          </div>
        </div>
        {note && (
          <div className="rm-note-wrap">
            <Note tone={good ? "good" : "bad"}>{note}</Note>
          </div>
        )}
        {toast.node}
      </div>
    </div>
  );
}

export function Bad() {
  return <Dashboard good={false} />;
}

export function Good() {
  return <Dashboard good />;
}

export const meta: DemoModule["meta"] = {
  hint: "Turn on Reduce motion, then scroll and switch to Activity.",
  height: 500,
};
