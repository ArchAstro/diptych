import { useState, type CSSProperties, type UIEvent } from "react";
import "./craft-worst-case-content.css";
import { Icon } from "../kit/Icon";
import { Note } from "../kit/primitives";
import type { DemoModule } from "../registry";
import { CfaChip, CfaSeg, CfaStrip } from "./craft-shared-a";

interface Member {
  id: string;
  name: string;
  role: string;
  email: string;
  tasks: number;
  last: string | null;
  avatar?: string;
}

const BROKEN = "/__missing__/avatar-404.png";

const DEMO: Member[] = [
  { id: "jane", name: "Jane Doe", role: "Designer", email: "jane@halcyon.test", tasks: 3, last: "2h ago" },
  { id: "ada", name: "Ada Okafor", role: "Owner", email: "ada@halcyon.test", tasks: 5, last: "5m ago" },
  { id: "tomas", name: "Tomás Reyes", role: "Engineer", email: "tomas@halcyon.test", tasks: 2, last: "1d ago" },
];
const WORST: Member[] = [
  { id: "maxi", name: "Maximiliano Fernández-Castellanos de la Vega", role: "Senior Staff Platform Reliability Engineer", email: "maxi@halcyon.test", tasks: 1, last: "5m ago" },
  { id: "oncall", name: "DevOps on-call", role: "Service account", email: "devops-oncall-escalations@internal.example-corp.com", tasks: 12847, last: null, avatar: BROKEN },
  { id: "li", name: "Li", role: "Guest", email: "li@studio.test", tasks: 0, last: "3w ago" },
];
const ONE: Member[] = [DEMO[0]];
const FIRST = ["Ada", "Mina", "Tomás", "Priya", "Leo", "Sam", "Noor", "Kai", "Elif", "Jonas"];
const LAST = ["Okafor", "Park", "Reyes", "Shah", "Brandt", "Whitfield", "Haddad", "Tanaka", "Demir", "Berg"];
const HUGE: Member[] = Array.from({ length: 1000 }, (_, i) => {
  const f = FIRST[i % 10];
  const l = LAST[Math.floor(i / 10) % 10];
  return { id: `u${i}`, name: `${f} ${l}`, role: i % 7 === 0 ? "Admin" : "Member", email: `${f.toLowerCase()}.${l.toLowerCase()}${i}@halcyon.test`.replace("á", "a"), tasks: (i * 37) % 41, last: `${(i % 23) + 1}h ago` };
});

type Mode = "demo" | "worst" | "empty" | "one" | "huge";
const SETS: Record<Mode, Member[]> = { demo: DEMO, worst: WORST, empty: [], one: ONE, huge: HUGE };

const initials = (n: string) =>
  n
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
const hueOf = (id: string) => [...id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 7);

/* ───────────── Bad ───────────── */

function BadCard({ m }: { m: Member }) {
  return (
    <div className="wc-bcard">
      {m.avatar ? (
        <img className="wc-bav" src={m.avatar} alt={`${m.name} profile photo`} width={40} height={40} />
      ) : (
        <span className="wc-bav wc-bav--ini" style={{ background: `oklch(0.86 0.07 ${hueOf(m.id)})` }}>
          {initials(m.name)}
        </span>
      )}
      <div className="wc-bbody">
        <div className="wc-bname">{m.name}</div>
        <div className="wc-bmeta">{m.role}</div>
        <div className="wc-bmeta">{m.email}</div>
        <div className="wc-bmeta">
          {m.tasks} tasks · last active: {String(m.last)}
        </div>
      </div>
    </div>
  );
}

export function Bad() {
  const [mode, setMode] = useState<Mode>("worst");
  const list = SETS[mode];
  return (
    <div className="wc-root">
      <CfaStrip>
        <CfaSeg
          label="Fixture"
          value={mode}
          onChange={setMode}
          options={[
            { id: "demo", label: "Demo" },
            { id: "worst", label: "Worst" },
            { id: "empty", label: "Empty" },
          ]}
        />
      </CfaStrip>
      <div className="wc-page wc-page--bad">
        <h2 className="wc-h">Team</h2>
        <div className="wc-blist">
          {list.map((m) => (
            <BadCard key={m.id} m={m} />
          ))}
        </div>
      </div>
      <div className="wc-foot">
        <CfaChip tone="bad" technique="built for the demo row" source="caught by Emil Kowalski break-ui" />
      </div>
      {mode === "worst" && <Note tone="bad">The email forces sideways scroll; “1 tasks”, “12847”, “null”.</Note>}
      {mode === "empty" && <Note tone="bad">Empty: a blank page that looks like it failed to load.</Note>}
    </div>
  );
}

/* ───────────── Good ───────────── */

const plural = new Intl.PluralRules("en-US");
const num = new Intl.NumberFormat("en-US");
const tasksLabel = (n: number) => (n === 0 ? "No open tasks" : `${num.format(n)} ${plural.select(n) === "one" ? "task" : "tasks"}`);

function GoodAvatar({ m }: { m: Member }) {
  const [failed, setFailed] = useState(false);
  if (m.avatar && !failed) {
    return <img className="wc-gav" src={m.avatar} alt="" width={36} height={36} onError={() => setFailed(true)} />;
  }
  const h = hueOf(m.id);
  return (
    <span className="wc-gav" aria-hidden style={{ background: `oklch(0.88 0.06 ${h})`, color: `oklch(0.38 0.1 ${h})` }}>
      {initials(m.name)}
    </span>
  );
}

function MiddleEmail({ email }: { email: string }) {
  // middle ellipsis: the head truncates, the domain end stays visible
  const tail = email.length > 22 ? email.slice(-16) : "";
  const head = tail ? email.slice(0, email.length - 16) : email;
  return (
    <span className="wc-email" title={email} aria-label={email}>
      <span className="wc-email__head">{head}</span>
      {tail && <span className="wc-email__tail">{tail}</span>}
    </span>
  );
}

function GoodCard({ m, style }: { m: Member; style?: CSSProperties }) {
  const [copied, setCopied] = useState(false);
  return (
    <li className="wc-gcard" style={style}>
      <GoodAvatar m={m} />
      <div className="wc-gbody">
        <div className="wc-gname" title={m.name}>
          {m.name}
        </div>
        <div className="wc-grole">{m.role}</div>
        <div className="wc-gemail">
          <MiddleEmail email={m.email} />
          <button
            type="button"
            className="wc-copy"
            aria-label={`Copy ${m.email}`}
            onClick={() => {
              void navigator.clipboard?.writeText(m.email).catch(() => {});
              setCopied(true);
              window.setTimeout(() => setCopied(false), 1400);
            }}
          >
            <Icon name={copied ? "check" : "copy"} size={13} stroke={1.8} />
          </button>
        </div>
        <div className="wc-gstats">
          <span>{tasksLabel(m.tasks)}</span>
          <span className={m.last ? "" : "wc-never"}>{m.last ? `Active ${m.last}` : "Never signed in"}</span>
        </div>
      </div>
    </li>
  );
}

const ROW_H = 108;

function Virtual({ list }: { list: Member[] }) {
  const [top, setTop] = useState(0);
  const viewport = 420;
  const start = Math.max(0, Math.floor(top / ROW_H) - 2);
  const end = Math.min(list.length, Math.ceil((top + viewport) / ROW_H) + 2);
  return (
    <div className="wc-virtwrap">
      <div className="wc-virt" onScroll={(e: UIEvent<HTMLDivElement>) => setTop(e.currentTarget.scrollTop)}>
        <ul className="wc-glist" style={{ height: list.length * ROW_H, position: "relative" }}>
          {list.slice(start, end).map((m, i) => (
            <GoodCard key={m.id} m={m} style={{ position: "absolute", left: 0, right: 0, top: 0, height: ROW_H - 8, transform: `translateY(${(start + i) * ROW_H}px)` }} />
          ))}
        </ul>
      </div>
      <span className="wc-vcount">
        Rendering {end - start} of {num.format(list.length)} rows
      </span>
    </div>
  );
}

export function Good() {
  const [mode, setMode] = useState<Mode>("worst");
  const list = SETS[mode];
  return (
    <div className="wc-root">
      <CfaStrip>
        <CfaSeg
          label="Fixture"
          value={mode}
          onChange={setMode}
          options={[
            { id: "demo", label: "Demo" },
            { id: "worst", label: "Worst" },
            { id: "empty", label: "Empty" },
            { id: "one", label: "One" },
            { id: "huge", label: "Huge" },
          ]}
        />
      </CfaStrip>
      <div className="wc-page">
        <h2 className="wc-h">
          Team <span className="wc-count">{list.length ? num.format(list.length) : ""}</span>
        </h2>
        {list.length === 0 ? (
          <div className="wc-empty">
            <span className="wc-empty__icon">
              <Icon name="users" size={20} />
            </span>
            <strong>No teammates yet</strong>
            <span>Invite people to assign them issues in Halcyon Labs.</span>
            <button type="button" className="wc-invite">
              <Icon name="plus" size={14} stroke={2} /> Invite teammates
            </button>
          </div>
        ) : mode === "huge" ? (
          <Virtual list={list} />
        ) : (
          <ul className="wc-glist">
            {list.map((m) => (
              <GoodCard key={m.id} m={m} />
            ))}
          </ul>
        )}
      </div>
      <div className="wc-foot">
        <CfaChip tone="good" technique="Demo / Worst / Empty / One / Huge" source="Emil Kowalski break-ui" />
      </div>
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  frame: "phone-web",
  hint: "Switch the fixture between Demo, Worst and Empty in both. Try One and Huge in Good.",
};
