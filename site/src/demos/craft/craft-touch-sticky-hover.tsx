import { useRef, useState, type PointerEvent as RPointerEvent } from "react";
import "./craft-touch-sticky-hover.css";
import { Icon } from "../kit/Icon";
import { Note } from "../kit/primitives";
import { ISSUES, PROJECTS } from "../kit/data";
import type { DemoModule } from "../registry";
import { CbButton, CbChip, CbSeg, CbStrip, useLater } from "./craft-shared-b";

type Input = "touch" | "mouse";
const STATS: Record<string, { open: number; done: number }> = {
  atlas: { open: 12, done: 31 },
  billing: { open: 9, done: 18 },
  mobile: { open: 15, done: 7 },
  infra: { open: 6, done: 22 },
};

interface Zoom {
  x: number;
  y: number;
  s: number;
}

function Detail({ id, onBack }: { id: string; onBack: () => void }) {
  const p = PROJECTS.find((x) => x.id === id)!;
  return (
    <div className="cth-page cth-detail">
      <header className="cth-dhead">
        <button className="cth-back" onClick={onBack}>
          <Icon name="chevron-left" size={18} /> Projects
        </button>
      </header>
      <div className="cth-dbody">
        <span className="cth-dot cth-dot--lg" style={{ background: `oklch(0.62 0.15 ${p.color})` }} />
        <h2 className="cth-dtitle">{p.name}</h2>
        <p className="dk-muted">
          {STATS[id].open} open · {STATS[id].done} done
        </p>
        <ul className="cth-issues">
          {ISSUES.filter((i) => i.project === id)
            .slice(0, 3)
            .map((i) => (
              <li key={i.key}>
                <span className="dk-mono dk-faint">{i.key}</span>
                <span className="dk-truncate">{i.title}</span>
              </li>
            ))}
        </ul>
      </div>
    </div>
  );
}

function Demo({ good }: { good: boolean }) {
  const [input, setInput] = useState<Input>("touch");
  const [view, setView] = useState<string | null>(null);
  const [stuck, setStuck] = useState<string | null>(null);
  const [flash, setFlash] = useState<string | null>(null);
  const [saved, setSaved] = useState<Record<string, boolean>>({ billing: true });
  const [zoom, setZoom] = useState<Zoom | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const { later, cancel } = useLater();
  const noteT = useRef<number | undefined>(undefined);
  const lastSaveTap = useRef(0);
  const pageRef = useRef<HTMLDivElement>(null);
  const touch = input === "touch";
  const emulateBadTouch = touch && !good;

  const say = (s: string) => {
    setNote(s);
    cancel(noteT.current);
    noteT.current = later(() => setNote(null), 2600);
  };
  const point = (e: RPointerEvent) => {
    const r = pageRef.current!.getBoundingClientRect();
    const k = r.width / pageRef.current!.offsetWidth || 1;
    return { x: (e.clientX - r.left) / k, y: (e.clientY - r.top) / k };
  };

  // Touch emulation for the ungated version: a tap leaves :hover on the element, plus the grey tap flash.
  const tapDown = (key: string) => {
    if (!emulateBadTouch) return;
    setStuck(key);
    setFlash(key);
    later(() => setFlash((f) => (f === key ? null : f)), 220);
  };

  const openCard = (id: string) => later(() => setView(id), emulateBadTouch ? 160 : 90);

  const back = () => {
    setView(null);
    if (emulateBadTouch && stuck) say("Back: the card you tapped is still lifted and tinted. Touch kept :hover on it.");
  };

  const onSaveDown = (e: RPointerEvent, id: string) => {
    e.stopPropagation();
    tapDown(`save-${id}`);
    if (!emulateBadTouch) return;
    const t = performance.now();
    if (t - lastSaveTap.current < 320) {
      const p = point(e);
      setZoom({ x: p.x, y: p.y, s: 1.7 });
      say("Double-tap on a 20px button zoomed the page.");
    }
    lastSaveTap.current = t;
  };

  const cls = [
    "cth-root",
    good ? "cth-good" : "cth-bad",
    touch ? "is-touch" : "is-mouse",
  ].join(" ");

  return (
    <div className={cls}>
      <div className="cth-viewport">
        <div
          ref={pageRef}
          className="cth-zoom"
          style={zoom ? { transform: `scale(${zoom.s})`, transformOrigin: `${zoom.x}px ${zoom.y}px` } : undefined}
          onPointerDown={(e) => {
            if (e.target === e.currentTarget) setStuck(null);
          }}
        >
          {view ? (
            <Detail id={view} onBack={back} />
          ) : (
            <div className="cth-page" onPointerDown={(e) => e.target === e.currentTarget && setStuck(null)}>
              <header className="cth-head">
                <h1 className="cth-title">Projects</h1>
                <label className="cth-search">
                  <Icon name="search" size={15} />
                  <input
                    className="cth-input"
                    placeholder="Search projects"
                    aria-label="Search projects"
                    onPointerDown={() => tapDown("search")}
                    onFocus={(e) => {
                      if (!emulateBadTouch) return;
                      const r = e.currentTarget.getBoundingClientRect();
                      const pr = pageRef.current!.getBoundingClientRect();
                      const k = pr.width / pageRef.current!.offsetWidth || 1;
                      setZoom({ x: (r.left - pr.left) / k + 30, y: (r.top - pr.top) / k, s: 1.15 });
                      say("Focusing a 14px input made iOS zoom the page.");
                    }}
                  />
                </label>
              </header>
              <div className="cth-grid">
                {PROJECTS.map((p) => (
                  <div
                    key={p.id}
                    role="link"
                    tabIndex={0}
                    aria-label={p.name}
                    className={`cth-card ${stuck === p.id ? "is-hover" : ""} ${flash === p.id ? "is-flash" : ""}`}
                    onPointerDown={() => tapDown(p.id)}
                    onClick={() => openCard(p.id)}
                    onKeyDown={(e) => e.key === "Enter" && openCard(p.id)}
                  >
                    <span className="cth-dot" style={{ background: `oklch(0.62 0.15 ${p.color})` }} />
                    <span className="cth-card__name">{p.name}</span>
                    <span className="cth-card__meta">{STATS[p.id].open} open</span>
                    <span className="cth-bar">
                      <span style={{ width: `${(STATS[p.id].done / (STATS[p.id].done + STATS[p.id].open)) * 100}%`, background: `oklch(0.62 0.15 ${p.color})` }} />
                    </span>
                    <button
                      className={`cth-save ${stuck === `save-${p.id}` ? "is-hover" : ""} ${flash === `save-${p.id}` ? "is-flash" : ""}`}
                      aria-label={saved[p.id] ? `Unsave ${p.name}` : `Save ${p.name}`}
                      aria-pressed={!!saved[p.id]}
                      onPointerDown={(e) => onSaveDown(e, p.id)}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSaved((s) => ({ ...s, [p.id]: !s[p.id] }));
                      }}
                    >
                      <Icon name="star" size={13} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
        {note && <Note tone="bad">{note}</Note>}
      </div>
      <CbStrip
        className="cth-strip"
        chip={
          good ? (
            <CbChip tone="good" rule="@media (hover:hover)" source="Emil · Rauno" />
          ) : (
            <CbChip tone="bad" rule=".card:hover — ungated" />
          )
        }
      >
        <CbSeg
          label="Input"
          value={input}
          options={[
            { value: "touch", label: "Touch" },
            { value: "mouse", label: "Mouse" },
          ]}
          onChange={(v) => {
            setInput(v);
            setStuck(null);
            setZoom(null);
          }}
        />
        {!good && (
          <CbButton
            onClick={() => {
              setZoom(null);
              setStuck(null);
            }}
            disabled={!zoom && !stuck}
          >
            Reset
          </CbButton>
        )}
      </CbStrip>
    </div>
  );
}

export function Bad() {
  return <Demo good={false} />;
}
export function Good() {
  return <Demo good />;
}

export const meta: DemoModule["meta"] = {
  hint: "In Touch mode, tap a card, then tap ‹ Projects. Double-tap a star. Tap the search field.",
};
