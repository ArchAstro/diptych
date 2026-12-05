import { useState } from "react";
import "./visual-hierarchy-levers.css";
import { Icon } from "../kit/Icon";
import { Avatar, Note } from "../kit/primitives";
import { person } from "../kit/data";
import type { DemoModule } from "../registry";
import { VisControls, VisToggle } from "./vis-shared";

type Health = "On track" | "At risk" | "Paused";
interface Row {
  name: string;
  owner: string;
  status: Health;
  updated: string;
  updatedLong: string;
  members: string[];
}

const ROWS: Row[] = [
  { name: "Atlas launch", owner: "ada", status: "On track", updated: "3h", updatedLong: "3 hours ago", members: ["ada", "mina", "leo", "sam", "priya", "tomas"] },
  { name: "Billing v2", owner: "tomas", status: "At risk", updated: "5h", updatedLong: "5 hours ago", members: ["tomas", "sam", "mina"] },
  { name: "Mobile onboarding", owner: "priya", status: "On track", updated: "1d", updatedLong: "1 day ago", members: ["priya", "mina", "ada", "sam"] },
  { name: "Infra hardening", owner: "mina", status: "Paused", updated: "2d", updatedLong: "2 days ago", members: ["mina", "tomas"] },
  { name: "Design system audit", owner: "sam", status: "On track", updated: "4d", updatedLong: "4 days ago", members: ["sam", "leo", "ada", "priya", "mina", "tomas"] },
  { name: "Q1 planning", owner: "ada", status: "At risk", updated: "1w", updatedLong: "1 week ago", members: ["ada", "mina", "tomas", "priya", "sam"] },
];

function useSquint() {
  const [squint, setSquint] = useState(false);
  const controls = (
    <VisControls>
      <VisToggle on={squint} onChange={setSquint}>
        Squint
      </VisToggle>
    </VisControls>
  );
  return { squint, controls };
}

export function Bad() {
  const { squint, controls } = useSquint();
  return (
    <div className="vh-root vh-bad">
      <header className="vh-bad__head">Projects</header>
      <ul className={`vh-bad__list${squint ? " is-squint" : ""}`}>
        {ROWS.map((r) => (
          <li key={r.name} className="vh-bad__row">
            <span className="vh-bad__name">{r.name}</span>
            <span className="vh-bad__owner">Owner: {person(r.owner).name}</span>
            <span className="vh-bad__status">Status: {r.status}</span>
            <span className="vh-bad__date">Updated: {r.updatedLong}</span>
            <span className="vh-bad__count">Members: {r.members.length}</span>
          </li>
        ))}
      </ul>
      {squint && <Note tone="bad">Squinted: every row is one grey slab. Nothing tells your eye where the names are.</Note>}
      {controls}
    </div>
  );
}

const HEALTH_ICON: Record<Health, { icon: string; cls: string }> = {
  "On track": { icon: "check", cls: "vh-pill--ok" },
  "At risk": { icon: "alert", cls: "vh-pill--risk" },
  Paused: { icon: "clock", cls: "vh-pill--paused" },
};

export function Good() {
  const { squint, controls } = useSquint();
  return (
    <div className="vh-root vh-good">
      <header className="vh-good__head">
        <h2>Projects</h2>
        <span className="vh-good__count">{ROWS.length}</span>
      </header>
      <ul className={`vh-good__list${squint ? " is-squint" : ""}`} role="list">
        {ROWS.map((r) => {
          const h = HEALTH_ICON[r.status];
          const shown = r.members.slice(0, 3);
          const extra = r.members.length - shown.length;
          return (
            <li key={r.name}>
              <a href="#" className="vh-good__row" onClick={(e) => e.preventDefault()}>
                <div className="vh-good__main">
                  <span className="vh-good__name">{r.name}</span>
                  <span className="vh-good__meta">
                    <Avatar id={r.owner} size={16} />
                    {person(r.owner).name}
                    <span aria-hidden>·</span>
                    <time>{r.updated} ago</time>
                  </span>
                </div>
                <span className={`vh-pill ${h.cls}`}>
                  <Icon name={h.icon} size={12} stroke={2} />
                  {r.status}
                </span>
                <span className="vh-good__stack" aria-label={`${r.members.length} members`}>
                  {shown.map((m) => (
                    <Avatar key={m} id={m} size={22} ring="#fff" />
                  ))}
                  <span className="vh-good__extra">{extra > 0 ? `+${extra}` : ""}</span>
                </span>
              </a>
            </li>
          );
        })}
      </ul>
      {squint && <Note tone="good">Squinted: the bold names still form a clear column. Meta fades back.</Note>}
      {controls}
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Find “Infra hardening” in each list, then flip Squint to see what your eye lands on.",
  height: 480,
};
