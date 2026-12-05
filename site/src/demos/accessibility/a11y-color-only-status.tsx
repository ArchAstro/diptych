import "./a11y-color-only-status.css";
import { useRef, useState, type ReactNode } from "react";
import { Icon } from "../kit/Icon";
import { Avatar, Note } from "../kit/primitives";
import type { DemoModule } from "../registry";
import { LabBar, SRStrip, Seg, useScreenReader, useVisionFilter, type Vision } from "./_shared";

type Status = "passed" | "failed" | "running";

interface Build {
  id: number;
  service: string;
  branch: string;
  author: string;
  ago: string;
  status: Status;
}

const BUILDS: Build[] = [
  { id: 482, service: "web-app", branch: "main", author: "ada", ago: "2m", status: "running" },
  { id: 481, service: "billing-api", branch: "tomas/proration", author: "tomas", ago: "6m", status: "failed" },
  { id: 480, service: "web-app", branch: "mina/sso-toggle", author: "mina", ago: "11m", status: "passed" },
  { id: 479, service: "notifier", branch: "main", author: "priya", ago: "18m", status: "passed" },
  { id: 478, service: "billing-api", branch: "main", author: "sam", ago: "24m", status: "failed" },
  { id: 477, service: "mobile-shell", branch: "priya/invite-step", author: "priya", ago: "31m", status: "running" },
  { id: 476, service: "web-app", branch: "main", author: "ada", ago: "47m", status: "passed" },
  { id: 475, service: "docs", branch: "leo/press-kit", author: "leo", ago: "1h", status: "passed" },
];

const VISION_OPTS: { value: Vision; label: string }[] = [
  { value: "normal", label: "Normal" },
  { value: "deuteranopia", label: "Deuteranopia" },
  { value: "grayscale", label: "Grayscale" },
];

function prevent(e: { preventDefault: () => void }) {
  e.preventDefault();
}

function Header({ extra }: { extra?: ReactNode }) {
  return (
    <div className="cs-head">
      <div className="dk-grow">
        <div className="cs-title">Deployments</div>
        <div className="dk-small dk-muted">Halcyon Labs · last hour</div>
      </div>
      {extra}
    </div>
  );
}

function Shell({ vision, setVision, filter, children, defs, note }: {
  vision: Vision;
  setVision: (v: Vision) => void;
  filter: string | undefined;
  children: ReactNode;
  defs: ReactNode;
  note?: ReactNode;
}) {
  return (
    <>
      {defs}
      <LabBar label="Vision">
        <Seg label="Simulated vision" value={vision} options={VISION_OPTS} onChange={setVision} />
      </LabBar>
      <div className="cs-app" style={{ filter }}>
        {children}
      </div>
      {note}
    </>
  );
}

/* ── Bad: 8px dots, color only ───────────────────────────────────────────── */

export function Bad() {
  const rootRef = useRef<HTMLDivElement>(null);
  const sr = useScreenReader(rootRef);
  const [vision, setVision] = useState<Vision>("normal");
  const { defs, filterFor } = useVisionFilter();
  return (
    <div ref={rootRef} className="cs-root" tabIndex={-1}>
      <Shell
        vision={vision}
        setVision={setVision}
        filter={filterFor(vision)}
        defs={defs}
        note={
          vision !== "normal" && (
            <div className="cs-note-wrap">
              <Note tone="bad">Which builds failed? Red and green dots now look the same.</Note>
            </div>
          )
        }
      >
        <Header />
        <div className="cs-list">
          {BUILDS.map((b) => (
            <a key={b.id} href="#" className="cs-row" onClick={prevent}>
              <span className={`cs-dot cs-dot--${b.status}`} />
              <span className="cs-name">
                {b.service} <span className="dk-faint">#{b.id}</span>
              </span>
              <span className="cs-branch dk-mono dk-truncate">{b.branch}</span>
              <span aria-hidden="true">
                <Avatar id={b.author} size={20} />
              </span>
              <span className="cs-ago dk-faint">{b.ago}</span>
            </a>
          ))}
        </div>
      </Shell>
      <SRStrip lines={sr.lines} empty="Press Tab to move through the builds." />
    </div>
  );
}

/* ── Good: icon shape + word + color, failed first, filterable ───────────── */

const LABEL: Record<Status, string> = { failed: "Failed", running: "Running", passed: "Passed" };
const ORDER: Record<Status, number> = { failed: 0, running: 1, passed: 2 };

function StatusIcon({ s }: { s: Status }) {
  if (s === "passed") return <Icon name="check" size={13} stroke={2.4} />;
  if (s === "failed") return <Icon name="x" size={13} stroke={2.4} />;
  return (
    <svg className="cs-spin" width="13" height="13" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
      <circle cx="10" cy="10" r="7" strokeDasharray="4 3.3" />
    </svg>
  );
}

type FilterKey = "all" | Status;

export function Good() {
  const rootRef = useRef<HTMLDivElement>(null);
  const sr = useScreenReader(rootRef);
  const [vision, setVision] = useState<Vision>("normal");
  const [show, setShow] = useState<FilterKey>("all");
  const { defs, filterFor } = useVisionFilter();
  const count = (s: Status) => BUILDS.filter((b) => b.status === s).length;
  const rows = BUILDS.filter((b) => show === "all" || b.status === show).sort((a, b) => ORDER[a.status] - ORDER[b.status] || b.id - a.id);

  const filters: { key: FilterKey; label: string; n: number }[] = [
    { key: "all", label: "All", n: BUILDS.length },
    { key: "failed", label: "Failed", n: count("failed") },
    { key: "running", label: "Running", n: count("running") },
    { key: "passed", label: "Passed", n: count("passed") },
  ];

  return (
    <div ref={rootRef} className="cs-root cs-good" tabIndex={-1}>
      <Shell
        vision={vision}
        setVision={setVision}
        filter={filterFor(vision)}
        defs={defs}
        note={
          vision !== "normal" && (
            <div className="cs-note-wrap">
              <Note tone="good">Still readable: every status has its own shape and word.</Note>
            </div>
          )
        }
      >
        <Header
          extra={
            <div className="cs-filters" role="group" aria-label="Show builds">
              {filters.map((f) => (
                <button
                  key={f.key}
                  type="button"
                  className="cs-filter"
                  aria-pressed={show === f.key}
                  onClick={() => {
                    setShow(f.key);
                    sr.say(`Showing ${f.n} ${f.key === "all" ? "" : f.label.toLowerCase() + " "}builds`, "live");
                  }}
                >
                  {f.label} <span className="cs-filter__n">{f.n}</span>
                </button>
              ))}
            </div>
          }
        />
        <div className="cs-list">
          {rows.map((b) => (
            <a key={b.id} href="#" className={`cs-row cs-row--${b.status}`} onClick={prevent}>
              <span className={`cs-pill cs-pill--${b.status}`}>
                <StatusIcon s={b.status} />
                {LABEL[b.status]}
              </span>
              <span className="cs-name">
                {b.service} <span className="dk-faint">#{b.id}</span>
              </span>
              <span className="cs-branch dk-mono dk-truncate">{b.branch}</span>
              <span aria-hidden="true">
                <Avatar id={b.author} size={20} />
              </span>
              <span className="cs-ago dk-faint">{b.ago}</span>
            </a>
          ))}
        </div>
      </Shell>
      <SRStrip lines={sr.lines} empty="Press Tab to move through the builds." />
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Switch Vision to Deuteranopia, then try to find the failed builds.",
  height: 460,
};
