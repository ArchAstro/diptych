import { useState } from "react";
import "./type-caps-tracking.css";
import { Avatar, StatusDot } from "../kit/primitives";
import { Icon } from "../kit/Icon";
import { ISSUES, PROJECTS, type Status } from "../kit/data";
import type { DemoModule } from "../registry";
import { DemoStrip, StripToggle } from "./typ-shared";

interface Group {
  /** what the Bad source code literally contains */
  bad: string;
  /** what the Good source contains (sentence case; CSS uppercases it) */
  good: string;
  items: { id: string; name: string; hue: number; count: number }[];
}

const GROUPS: Group[] = [
  {
    bad: "MY PROJECTS",
    good: "Projects",
    items: PROJECTS.slice(0, 3).map((p, i) => ({ id: p.id, name: p.name, hue: p.color, count: [6, 4, 3][i] })),
  },
  {
    bad: "SHARED WITH ME",
    good: "Shared with me",
    items: [
      { id: "brand", name: "Brand refresh", hue: 330, count: 9 },
      { id: "q1", name: "Q1 planning", hue: 200, count: 2 },
    ],
  },
  {
    bad: "RECENTLY ARCHIVED BY YOUR TEAM MEMBERS",
    good: "Archive",
    items: [{ id: "infra", name: "Infra hardening", hue: 70, count: 0 }],
  },
];

function Sidebar({ v, selected, onSelect, showSource }: { v: "bad" | "good"; selected: string; onSelect: (id: string) => void; showSource: boolean }) {
  return (
    <nav className={`tct-side tct-${v}`} aria-label="Projects">
      <div className="tct-ws">
        <span className="tct-ws__logo">H</span>
        <span className="tct-ws__name">Halcyon Labs</span>
        <Icon name="chevron-down" size={14} />
      </div>
      {GROUPS.map((g) => {
        const src = v === "bad" ? g.bad : g.good;
        const headId = `tct-${v}-${g.good.replace(/\s/g, "")}`;
        return (
          <section key={g.good} className="tct-group" aria-labelledby={headId}>
            <h4 id={headId} className="tct-label">
              {src}
              {showSource && <span className="tct-src">{v === "bad" ? `"${src}" typed in caps` : `"${src}" + text-transform`}</span>}
            </h4>
            {g.items.map((it) => (
              <button key={it.id} className="tct-item" aria-current={selected === it.id ? "page" : undefined} onClick={() => onSelect(it.id)}>
                <span className="tct-swatch" style={{ background: `oklch(0.7 0.13 ${it.hue})` }} />
                <span className="dk-grow dk-truncate">{it.name}</span>
                {it.count > 0 && <span className="tct-count">{it.count}</span>}
              </button>
            ))}
          </section>
        );
      })}
    </nav>
  );
}

function Main({ selected }: { selected: string }) {
  const name = [...GROUPS.flatMap((g) => g.items)].find((i) => i.id === selected)?.name ?? "";
  const issues = ISSUES.filter((i) => i.project === selected);
  const list = issues.length ? issues : ISSUES.slice(0, 3);
  return (
    <div className="tct-main">
      <div className="tct-main__head">
        <h3>{name}</h3>
        <span className="dk-faint dk-small">{list.length} issues</span>
      </div>
      <ul className="tct-issues">
        {list.map((i) => (
          <li key={i.key}>
            <StatusDot status={i.status as Status} />
            <span className="tct-key">{i.key}</span>
            <span className="dk-grow dk-truncate">{i.title}</span>
            <Avatar id={i.assignee} size={18} />
          </li>
        ))}
      </ul>
    </div>
  );
}

function Demo({ v }: { v: "bad" | "good" }) {
  const [selected, setSelected] = useState("atlas");
  const [src, setSrc] = useState(false);
  return (
    <div className="tct-root">
      <DemoStrip>
        <StripToggle on={src} onChange={setSrc}>
          Show source strings
        </StripToggle>
      </DemoStrip>
      <div className="tct-shell">
        <Sidebar v={v} selected={selected} onSelect={setSelected} showSource={src} />
        <Main selected={selected} />
      </div>
    </div>
  );
}

export function Bad() {
  return <Demo v="bad" />;
}
export function Good() {
  return <Demo v="good" />;
}

export const meta: DemoModule["meta"] = {
  hint: "Scan each sidebar for a project name: notice whether the group labels help you jump between groups or shout over the items.",
  height: 440,
};
