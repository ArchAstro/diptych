import "./nav-primary-mobile.css";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Icon } from "../kit/Icon";
import { Avatar, IOSNav, Note, StatusDot } from "../kit/primitives";
import { ISSUES, PROJECTS, ME, person } from "../kit/data";
import type { DemoModule } from "../registry";

type Section = "inbox" | "mine" | "projects" | "search" | "profile";

const INBOX = [
  { who: "tomas", text: "mentioned you on REL-142", time: "9m", unread: true },
  { who: "ada", text: "assigned you REL-141", time: "34m", unread: true },
  { who: "priya", text: "commented on REL-139", time: "1h", unread: true },
  { who: "sam", text: "closed REL-130", time: "Yesterday", unread: false },
  { who: "leo", text: "shared Press kit download page", time: "Tue", unread: false },
];

/* ── screens (shared by both versions) ─────────────────────── */

function InboxList() {
  return (
    <div className="ios-list npm-list">
      {INBOX.map((n, i) => (
        <div key={i} className="ios-cell npm-cell">
          {n.unread ? <span className="npm-dot" /> : <span className="npm-dot npm-dot--read" />}
          <Avatar id={n.who} size={30} />
          <div className="dk-grow">
            <div className="npm-line">
              <b>{person(n.who).name.split(" ")[0]}</b> {n.text}
            </div>
          </div>
          <span className="npm-time">{n.time}</span>
        </div>
      ))}
    </div>
  );
}

function MyIssues() {
  const mine = ISSUES.filter((i) => i.assignee === ME.id || i.assignee === "priya").slice(0, 5);
  return (
    <div className="ios-list npm-list">
      {mine.map((i) => (
        <div key={i.key} className="ios-cell npm-cell">
          <StatusDot status={i.status} />
          <div className="dk-grow">
            <div className="npm-line dk-truncate">{i.title}</div>
            <div className="npm-sub">{i.key}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

function ProjectList({ onOpen }: { onOpen?: (id: string) => void }) {
  return (
    <div className="ios-list npm-list">
      {PROJECTS.map((p) => (
        <button key={p.id} className="ios-cell npm-cell" onClick={() => onOpen?.(p.id)}>
          <span className="npm-swatch" style={{ background: `oklch(0.64 0.15 ${p.color})` }} />
          <span className="dk-grow npm-line">{p.name}</span>
          <span className="npm-time">{ISSUES.filter((i) => i.project === p.id).length}</span>
          <Icon name="chevron-right" size={16} className="npm-chev" />
        </button>
      ))}
    </div>
  );
}

function ProjectIssues({ id }: { id: string }) {
  return (
    <div className="ios-list npm-list">
      {ISSUES.filter((i) => i.project === id).map((i) => (
        <div key={i.key} className="ios-cell npm-cell">
          <StatusDot status={i.status} />
          <div className="dk-grow">
            <div className="npm-line dk-truncate">{i.title}</div>
            <div className="npm-sub">
              {i.key} · {person(i.assignee).name}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function SearchScreen() {
  return (
    <>
      <div className="ios-search">
        <Icon name="search" size={16} />
        <input placeholder="Issues, projects, people" aria-label="Search" />
      </div>
      <div className="ios-list__header">Recent</div>
      <div className="ios-list npm-list">
        {["Invoice PDF currency", "SSO enforcement", "Atlas launch"].map((r) => (
          <div key={r} className="ios-cell npm-cell">
            <Icon name="clock" size={16} className="npm-chev" />
            <span className="npm-line">{r}</span>
          </div>
        ))}
      </div>
    </>
  );
}

function ProfileScreen() {
  return (
    <>
      <div className="ios-list npm-list npm-me">
        <div className="ios-cell npm-cell">
          <Avatar p={ME} size={44} />
          <div className="dk-grow">
            <div className="npm-line">
              <b>{ME.name}</b>
            </div>
            <div className="npm-sub">
              {ME.role} · Halcyon Labs
            </div>
          </div>
        </div>
      </div>
      <div className="ios-list npm-list" style={{ marginTop: 20 }}>
        {[
          ["bell", "Notifications"],
          ["settings", "Settings"],
          ["users", "Members"],
        ].map(([ic, l]) => (
          <div key={l} className="ios-cell npm-cell">
            <Icon name={ic} size={18} className="npm-chev" />
            <span className="dk-grow npm-line">{l}</span>
            <Icon name="chevron-right" size={16} className="npm-chev" />
          </div>
        ))}
      </div>
    </>
  );
}

/* ── BAD: hamburger + drawer ───────────────────────────────── */

const DRAWER: { id: Section; label: string }[] = [
  { id: "inbox", label: "Inbox" },
  { id: "mine", label: "My Issues" },
  { id: "projects", label: "Projects" },
  { id: "search", label: "Search" },
  { id: "profile", label: "Settings" },
];

export function Bad() {
  const [section, setSection] = useState<Section>("inbox");
  const [drawer, setDrawer] = useState(false);
  const [taps, setTaps] = useState(0);
  const [switches, setSwitches] = useState(0);
  const [project, setProject] = useState<string | null>(null);

  const body: Record<Section, ReactNode> = {
    inbox: <InboxList />,
    mine: <MyIssues />,
    projects: project ? <ProjectIssues id={project} /> : <ProjectList onOpen={setProject} />,
    search: <SearchScreen />,
    profile: <ProfileScreen />,
  };

  return (
    <div className="npm-root ios-group">
      <div className="npm-badbar">
        <button
          className="npm-burger"
          aria-label="Menu"
          onClick={() => {
            setDrawer(true);
            setTaps((t) => t + 1);
          }}
        >
          <Icon name="menu" size={18} stroke={1.4} />
        </button>
        <span className="npm-wordmark">relay</span>
        <span style={{ width: 32 }} />
      </div>
      <div className="npm-badbody">{body[section]}</div>

      <div className={`npm-drawer-wrap ${drawer ? "is-open" : ""}`} aria-hidden={!drawer}>
        <div className="npm-scrim" onClick={() => setDrawer(false)} />
        <nav className="npm-drawer">
          <div className="npm-drawer__head">
            <Avatar p={ME} size={36} />
            <div>
              <div className="npm-line">
                <b>{ME.name}</b>
              </div>
              <div className="npm-sub">Halcyon Labs</div>
            </div>
          </div>
          {DRAWER.map((d) => (
            <button
              key={d.id}
              className="npm-drawer__item"
              tabIndex={drawer ? 0 : -1}
              onClick={() => {
                setTaps((t) => t + 1);
                if (d.id !== section) setSwitches((s) => s + 1);
                setSection(d.id);
                setProject(null); // every switch starts the section over
                setDrawer(false);
              }}
            >
              {d.label}
            </button>
          ))}
        </nav>
      </div>
      {switches >= 2 && !drawer && (
        <Note tone="bad">
          {taps} taps for {switches} section switches — and the screen never says where you are.
        </Note>
      )}
    </div>
  );
}

/* ── GOOD: labeled tab bar with per-tab stacks ─────────────── */

const TABS: { id: Section; label: string; icon: string; badge?: number }[] = [
  { id: "inbox", label: "Inbox", icon: "inbox", badge: 3 },
  { id: "mine", label: "My Issues", icon: "check" },
  { id: "projects", label: "Projects", icon: "folder" },
  { id: "search", label: "Search", icon: "search" },
  { id: "profile", label: "Profile", icon: "user" },
];
const TITLES: Record<Section, string> = {
  inbox: "Inbox",
  mine: "My Issues",
  projects: "Projects",
  search: "Search",
  profile: "Profile",
};

export function Good() {
  const [tab, setTab] = useState<Section>("inbox");
  const [projectStack, setProjectStack] = useState<string | null>(null);
  const [restored, setRestored] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const t = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(t.current), []);

  const change = (id: string) => {
    const next = id as Section;
    if (next === tab) {
      // Re-tapping the active tab pops to root, as on iOS.
      if (next === "projects") setProjectStack(null);
      scrollRef.current?.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (next === "projects" && projectStack) {
      setRestored(true);
      window.clearTimeout(t.current);
      t.current = window.setTimeout(() => setRestored(false), 2600);
    }
    setTab(next);
  };

  const proj = projectStack ? PROJECTS.find((p) => p.id === projectStack)! : null;
  const inDetail = tab === "projects" && proj;

  return (
    <div className="npm-root ios-group">
      {inDetail ? (
        <IOSNav
          title={proj.name}
          left={
            <button className="ios-btn-text npm-back" onClick={() => setProjectStack(null)}>
              <Icon name="chevron-left" size={22} stroke={2.2} /> Projects
            </button>
          }
        />
      ) : (
        <IOSNav title={TITLES[tab]} large />
      )}
      <div className="npm-goodbody" ref={scrollRef} key={tab + (projectStack ?? "")}>
        {tab === "inbox" && <InboxList />}
        {tab === "mine" && <MyIssues />}
        {tab === "projects" && (proj ? <ProjectIssues id={proj.id} /> : <ProjectList onOpen={setProjectStack} />)}
        {tab === "search" && <SearchScreen />}
        {tab === "profile" && <ProfileScreen />}
      </div>
      <IOSTabBarFilled items={TABS} active={tab} onChange={change} />
      {restored && <Note tone="good">Projects kept its own stack — you’re back where you left off.</Note>}
    </div>
  );
}

/** Tab bar with filled active glyph + bold label (kit IOSTabBar plus a filled state). */
function IOSTabBarFilled({
  items,
  active,
  onChange,
}: {
  items: { id: string; label: string; icon: string; badge?: number }[];
  active: string;
  onChange: (id: string) => void;
}) {
  return (
    <nav className="ios-tabbar" aria-label="Tabs">
      {items.map((it) => {
        const on = active === it.id;
        return (
          <button
            key={it.id}
            className={`ios-tabbar__item npm-tab ${on ? "is-on" : ""}`}
            aria-current={on ? "page" : undefined}
            onClick={() => onChange(it.id)}
          >
            <span className="ios-tabbar__icon npm-tab__icon">
              <Icon name={it.icon} size={24} stroke={on ? 2.1 : 1.6} />
              {it.badge ? <span className="ios-badge">{it.badge}</span> : null}
            </span>
            <span>{it.label}</span>
          </button>
        );
      })}
    </nav>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Open a project, jump to Inbox, then come back to Projects. Count the taps in each version.",
};
