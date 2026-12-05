import "./data-timestamps.css";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Icon } from "../kit/Icon";
import { Avatar, Note } from "../kit/primitives";
import { person } from "../kit/data";
import type { DemoModule } from "../registry";

/* ── clock & zones ────────────────────────────────────────── */

const BASE = Date.parse("2026-12-05T16:44:00Z"); // 9:44 AM in Denver

type ZoneId = "denver" | "london" | "bangalore";
const ZONES: Record<ZoneId, { city: string; iana: string; abbr: string; offset: string }> = {
  denver: { city: "Denver", iana: "America/Denver", abbr: "MST", offset: "UTC−7:00" },
  london: { city: "London", iana: "Europe/London", abbr: "GMT", offset: "UTC+0:00" },
  bangalore: { city: "Bangalore", iana: "Asia/Kolkata", abbr: "IST", offset: "UTC+5:30" },
};

const fmt = (ms: number, tz: string, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-US", { timeZone: tz, ...o }).format(ms);
const clock = (ms: number, z: ZoneId) => `${fmt(ms, ZONES[z].iana, { hour: "numeric", minute: "2-digit" })} ${ZONES[z].abbr}`;
const longAbs = (ms: number, z: ZoneId) =>
  `${fmt(ms, ZONES[z].iana, { month: "long", day: "numeric", year: "numeric" })}, ${clock(ms, z)} (${ZONES[z].offset})`;
const isoUtc = (ms: number) => new Date(ms).toISOString().replace("T", " ").slice(0, 19) + " UTC";
const localDateKey = (ms: number, z: ZoneId) => fmt(ms, ZONES[z].iana, { year: "numeric", month: "2-digit", day: "2-digit" }); // MM/DD/YYYY

/* ── data ─────────────────────────────────────────────────── */

const FEED = [
  { who: "tomas", what: "commented on", obj: "REL-142", at: "2026-12-05T16:42:00Z" },
  { who: "priya", what: "moved to Todo", obj: "REL-139", at: "2026-12-05T13:42:00Z" },
  { who: "ada", what: "closed", obj: "REL-128", at: "2026-12-04T22:10:00Z" },
  { who: "sam", what: "created", obj: "REL-136", at: "2026-12-03T15:00:00Z" },
];
const AUDIT = [
  { who: "mina", what: "Enabled SSO enforcement", at: "2026-12-05T16:42:07Z" },
  { who: "ada", what: "Invited leo@studio.test as Guest", at: "2026-12-05T13:41:55Z" },
  { who: "tomas", what: "Rotated API token ci-deploy", at: "2026-12-05T02:18:30Z" },
  { who: "sam", what: "Exported audit log", at: "2026-12-04T19:05:12Z" },
  { who: "ada", what: "Changed plan to Business", at: "2026-12-03T23:59:41Z" },
];
const INCIDENT = [
  { what: "Alert fired: invoice PDF error rate > 5%", at: "2026-12-05T16:12:00Z" },
  { what: "Incident declared by Tomás", at: "2026-12-05T16:20:00Z" },
  { what: "Rollback started", at: "2026-12-05T16:31:00Z" },
  { what: "Resolved, error rate back to 0.1%", at: "2026-12-05T16:42:00Z" },
];
// Due dates are stored as midnight UTC by the API (the classic trap).
const DUE = [
  { key: "REL-137", title: "Launch page hero copy review", due: "2026-12-04" },
  { key: "REL-141", title: "SSO enforcement toggle", due: "2026-12-05" },
  { key: "REL-139", title: "Onboarding skips invite step", due: "2026-12-11" },
];

/* ── relative formatters ─────────────────────────────────── */

function badRelative(ms: number, now: number) {
  const m = Math.round((now - ms) / 60000);
  if (m < 1) return "a few seconds ago";
  if (m < 60) return m === 1 ? "a minute ago" : `${m} minutes ago`;
  const h = Math.round(m / 60);
  if (h < 24) return h === 1 ? "an hour ago" : `${h} hours ago`;
  const d = Math.round(h / 24);
  return d === 1 ? "a day ago" : `${d} days ago`;
}

function goodRelative(ms: number, now: number, z: ZoneId) {
  const s = Math.round((now - ms) / 1000);
  if (s < 60) return "just now";
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (localDateKey(ms, z) === localDateKey(now, z)) return `${h}h ago`;
  if (localDateKey(ms + 86400000, z) === localDateKey(now, z)) return `Yesterday ${fmt(ms, ZONES[z].iana, { hour: "numeric", minute: "2-digit" })}`;
  return fmt(ms, ZONES[z].iana, { month: "short", day: "numeric" });
}

/* ── demo controls ───────────────────────────────────────── */

function Controls({
  zone,
  setZone,
  now,
  onSkip,
}: {
  zone: ZoneId;
  setZone: (z: ZoneId) => void;
  now: number;
  onSkip: () => void;
}) {
  return (
    <div className="dts-ctl" aria-label="Demo controls">
      <span className="dts-ctl__label">Viewer in</span>
      <div className="dts-seg" role="group" aria-label="Viewer location">
        {(Object.keys(ZONES) as ZoneId[]).map((z) => (
          <button key={z} aria-pressed={zone === z} onClick={() => setZone(z)}>
            {ZONES[z].city}
          </button>
        ))}
      </div>
      <span className="dk-grow" />
      <span className="dts-ctl__now">
        <Icon name="clock" size={12} /> {fmt(now, ZONES[zone].iana, { weekday: "short", hour: "numeric", minute: "2-digit" })}
      </span>
      <button className="dts-ctl__btn" onClick={onSkip}>
        +1 hour
      </button>
    </div>
  );
}

function Section({ title, icon, children, extra, wide }: { title: string; icon: string; children: ReactNode; extra?: ReactNode; wide?: boolean }) {
  return (
    <section className={`dk-card dts-card ${wide ? "dts-card--wide" : ""}`}>
      <header className="dts-card__head">
        <Icon name={icon} size={14} />
        <h4>{title}</h4>
        <span className="dk-grow" />
        {extra}
      </header>
      {children}
    </section>
  );
}

function useSimClock() {
  const [zone, setZone] = useState<ZoneId>("denver");
  const [skip, setSkip] = useState(0);
  const mounted = useRef(Date.now());
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setTick((t) => t + 1), 15000);
    return () => window.clearInterval(id);
  }, []);
  void tick;
  const now = BASE + skip * 3600000 + (Date.now() - mounted.current);
  return { zone, setZone, now, skipHour: () => setSkip((s) => s + 1), skip };
}

/* ─────────────────────────── BAD ─────────────────────────── */

export function Bad() {
  const { zone, setZone, now, skipHour, skip } = useSimClock();
  const frozen = useRef(BASE); // relative text computed once at render of the page, never refreshed
  const [note, setNote] = useState(false);
  useEffect(() => {
    if (skip === 1) {
      setNote(true);
      const t = window.setTimeout(() => setNote(false), 3800);
      return () => window.clearTimeout(t);
    }
  }, [skip]);

  return (
    <div className="dts-root">
      <Controls zone={zone} setZone={setZone} now={now} onSkip={skipHour} />
      <div className="dts-body">
        <Section title="Activity" icon="bell">
          <ul className="dts-feed">
            {FEED.map((f, i) => (
              <li key={i}>
                <Avatar id={f.who} size={22} />
                <span className="dk-grow dts-feed__text">
                  <b>{person(f.who).name.split(" ")[0]}</b> {f.what} <span className="dk-mono">{f.obj}</span>
                </span>
                <span className="dts-bad-time">{badRelative(Date.parse(f.at), frozen.current)}</span>
              </li>
            ))}
          </ul>
        </Section>
        <Section title="Audit log" icon="shield" wide>
          <table className="dk-table dts-table">
            <thead>
              <tr>
                <th>Actor</th>
                <th>Event</th>
                <th>Time</th>
              </tr>
            </thead>
            <tbody>
              {AUDIT.map((a, i) => (
                <tr key={i}>
                  <td>{person(a.who).name.split(" ")[0]}</td>
                  <td className="dk-truncate">{a.what}</td>
                  <td className="dts-bad-time">{badRelative(Date.parse(a.at), frozen.current)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Section>
        <Section title="INC-27 · Invoice PDFs failing" icon="alert" wide>
          <ol className="dts-timeline">
            {INCIDENT.map((e, i) => (
              <li key={i}>
                <span className="dts-timeline__t dk-mono">{new Date(e.at).toISOString().slice(11, 16)}</span>
                <span>{e.what}</span>
              </li>
            ))}
          </ol>
        </Section>
        <Section title="Due soon" icon="calendar">
          <ul className="dts-due">
            {DUE.map((d) => (
              <li key={d.key}>
                <span className="dk-mono dk-faint">{d.key}</span>
                <span className="dk-grow dk-truncate">{d.title}</span>
                <span className="dts-due__date">
                  {fmt(Date.parse(`${d.due}T00:00:00Z`), ZONES[zone].iana, { weekday: "short", month: "short", day: "numeric" })}
                </span>
              </li>
            ))}
          </ul>
        </Section>
      </div>
      {note && <Note tone="bad">An hour passed. Every “ago” is still what it said when the page loaded.</Note>}
    </div>
  );
}

/* ─────────────────────────── GOOD ─────────────────────────── */

function Stamp({ ms, label, zone, align = "right" }: { ms: number; label: string; zone: ZoneId; align?: "left" | "right" }) {
  const [open, setOpen] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const tipId = useId();
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const show = (delay: number) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setOpen(true), delay);
  };
  const hide = () => {
    window.clearTimeout(timer.current);
    setOpen(false);
  };
  return (
    <span className="dts-stamp">
      <time
        dateTime={new Date(ms).toISOString()}
        tabIndex={0}
        aria-describedby={open ? tipId : undefined}
        onPointerEnter={(e) => e.pointerType === "mouse" && show(250)}
        onPointerLeave={(e) => e.pointerType === "mouse" && hide()}
        onPointerDown={(e) => e.pointerType !== "mouse" && (open ? hide() : show(0))}
        onFocus={() => show(0)}
        onBlur={hide}
        onKeyDown={(e) => e.key === "Escape" && hide()}
      >
        {label}
      </time>
      {open && (
        <span role="tooltip" id={tipId} className={`dts-tip dts-tip--${align}`}>
          {longAbs(ms, zone)}
          <span className="dts-tip__utc">{isoUtc(ms)}</span>
        </span>
      )}
    </span>
  );
}

export function Good() {
  const { zone, setZone, now, skipHour } = useSimClock();
  const [asc, setAsc] = useState(false);
  const [incTz, setIncTz] = useState<"me" | "utc">("me");
  const audit = [...AUDIT].sort((a, b) => (asc ? 1 : -1) * (Date.parse(a.at) - Date.parse(b.at)));
  const todayKey = fmt(now, ZONES[zone].iana, { year: "numeric", month: "2-digit", day: "2-digit" });
  const [mm, dd, yyyy] = todayKey.split("/");
  const todayIso = `${yyyy}-${mm}-${dd}`;

  return (
    <div className="dts-root">
      <Controls zone={zone} setZone={setZone} now={now} onSkip={skipHour} />
      <div className="dts-body">
        <Section title="Activity" icon="bell" extra={<span className="dts-live" title="Updates every minute" />}>
          <ul className="dts-feed">
            {FEED.map((f, i) => {
              const ms = Date.parse(f.at);
              return (
                <li key={i}>
                  <Avatar id={f.who} size={22} />
                  <span className="dk-grow dts-feed__text">
                    <b>{person(f.who).name.split(" ")[0]}</b> {f.what} <span className="dk-mono">{f.obj}</span>
                  </span>
                  <Stamp ms={ms} label={goodRelative(ms, now, zone)} zone={zone} />
                </li>
              );
            })}
          </ul>
        </Section>
        <Section title="Audit log" icon="shield" wide>
          <table className="dk-table dts-table">
            <thead>
              <tr>
                <th>Actor</th>
                <th>Event</th>
                <th aria-sort={asc ? "ascending" : "descending"}>
                  <button className="dts-sort" onClick={() => setAsc(!asc)}>
                    Time (UTC)
                    <Icon name={asc ? "arrow-up" : "chevron-down"} size={12} stroke={2} />
                  </button>
                </th>
              </tr>
            </thead>
            <tbody>
              {audit.map((a, i) => (
                <tr key={i}>
                  <td>{person(a.who).name.split(" ")[0]}</td>
                  <td className="dk-truncate">{a.what}</td>
                  <td className="dk-mono dts-abs">
                    <time dateTime={a.at}>{isoUtc(Date.parse(a.at))}</time>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Section>
        <Section
          title="INC-27 · Invoice PDFs failing"
          icon="alert"
          wide
          extra={
            <div className="dts-seg dts-seg--sm" role="group" aria-label="Show times in">
              <button aria-pressed={incTz === "me"} onClick={() => setIncTz("me")}>
                My time
              </button>
              <button aria-pressed={incTz === "utc"} onClick={() => setIncTz("utc")}>
                UTC
              </button>
            </div>
          }
        >
          <div className="dts-timeline__date">
            {incTz === "me"
              ? fmt(Date.parse(INCIDENT[0].at), ZONES[zone].iana, { weekday: "long", month: "long", day: "numeric", year: "numeric" })
              : "Saturday, December 5, 2026"}
          </div>
          <ol className="dts-timeline">
            {INCIDENT.map((e, i) => {
              const ms = Date.parse(e.at);
              return (
                <li key={i}>
                  <time className="dts-timeline__t" dateTime={e.at}>
                    {incTz === "me" ? clock(ms, zone) : `${new Date(ms).toISOString().slice(11, 16)} UTC`}
                  </time>
                  <span>{e.what}</span>
                </li>
              );
            })}
          </ol>
        </Section>
        <Section title="Due soon" icon="calendar">
          <ul className="dts-due">
            {DUE.map((d) => {
              const overdue = d.due < todayIso;
              const today = d.due === todayIso;
              const label = fmt(Date.parse(`${d.due}T12:00:00Z`), "UTC", { weekday: "short", month: "short", day: "numeric" });
              return (
                <li key={d.key}>
                  <span className="dk-mono dk-faint">{d.key}</span>
                  <span className="dk-grow dk-truncate">{d.title}</span>
                  <time dateTime={d.due} className={`dts-due__date ${overdue ? "is-overdue" : today ? "is-today" : ""}`}>
                    {label}
                    {overdue && <span className="dts-due__flag">Overdue</span>}
                    {today && <span className="dts-due__flag dts-due__flag--today">Today</span>}
                  </time>
                </li>
              );
            })}
          </ul>
        </Section>
      </div>
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Switch the viewer between Denver, London and Bangalore, press +1 hour a few times, and hover a Good timestamp.",
  height: 540,
  frame: "browser",
};
