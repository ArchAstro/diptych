import "./foundations-serial-position-nav.css";
import { useState, type ReactNode } from "react";
import { Icon } from "../kit/Icon";
import { Avatar, Note } from "../kit/primitives";
import { ME } from "../kit/data";
import type { DemoModule } from "../registry";

type Tab = "home" | "dms" | "activity" | "search" | "you" | "settings";
type Screen = Tab | "thread";

const TITLES: Record<Screen, string> = {
  home: "Home",
  dms: "Messages",
  activity: "Activity",
  search: "Search",
  you: "You",
  settings: "Settings",
  thread: "Ada Okafor",
};
const ICONS: Record<Tab, string> = { home: "home", dms: "message", activity: "bell", search: "search", you: "user", settings: "settings" };
const LABELS: Record<Tab, string> = { home: "Home", dms: "DMs", activity: "Activity", search: "Search", you: "You", settings: "Settings" };

const DMS = [
  { id: "ada", text: "Can you look at the launch copy before 3?", unread: true },
  { id: "tomas", text: "Pushed the currency fix to staging", unread: false },
  { id: "priya", text: "👍", unread: false },
];
const NAMES: Record<string, string> = { ada: "Ada Okafor", tomas: "Tomás Reyes", priya: "Priya Shah" };

function Row({ left, title, sub, right, onClick }: { left: ReactNode; title: string; sub?: string; right?: ReactNode; onClick?: () => void }) {
  return (
    <button className="spn-row" onClick={onClick}>
      {left}
      <span className="spn-row__text">
        <b>{title}</b>
        {sub && <span>{sub}</span>}
      </span>
      {right}
    </button>
  );
}

function DmList({ open }: { open: (id: string) => void }) {
  return (
    <>
      {DMS.map((d) => (
        <Row key={d.id} left={<Avatar id={d.id} size={32} />} title={NAMES[d.id]} sub={d.text} right={d.unread ? <span className="spn-dot" aria-label="Unread" /> : undefined} onClick={() => open(d.id)} />
      ))}
    </>
  );
}

function ScreenBody({ screen, go, dmsOnHome, sent, send }: { screen: Screen; go: (s: Screen) => void; dmsOnHome: boolean; sent: string[]; send: (t: string) => void }) {
  const [draft, setDraft] = useState("");
  switch (screen) {
    case "home":
      return (
        <div className="spn-page">
          <div className="spn-sec">Channels</div>
          {["general", "design", "atlas-launch"].map((c) => (
            <Row key={c} left={<span className="spn-hash"><Icon name="hash" size={14} /></span>} title={c} sub={c === "atlas-launch" ? "Ada: hero copy v3 is up" : undefined} />
          ))}
          {dmsOnHome && (
            <>
              <div className="spn-sec">Direct messages</div>
              <DmList open={() => go("thread")} />
            </>
          )}
        </div>
      );
    case "dms":
      return (
        <div className="spn-page">
          <DmList open={() => go("thread")} />
        </div>
      );
    case "activity":
      return (
        <div className="spn-page">
          <Row left={<Avatar id="tomas" size={32} />} title="Tomás mentioned you" sub="#billing · “@mina can you confirm the symbol?”" />
          <Row left={<Avatar id="priya" size={32} />} title="Priya reacted 🎉" sub="to your message in #design" />
          <Row left={<Avatar id="leo" size={32} />} title="Leo joined #atlas-launch" sub="Guest · Brandt Studio" />
        </div>
      );
    case "search":
      return (
        <div className="spn-page">
          <label className="spn-search">
            <Icon name="search" size={16} />
            <input placeholder="Search Halcyon Labs" aria-label="Search" />
          </label>
          <div className="spn-sec">Recent</div>
          <Row left={<span className="spn-hash"><Icon name="clock" size={14} /></span>} title="invoice currency" />
          <Row left={<span className="spn-hash"><Icon name="clock" size={14} /></span>} title="from:ada launch" />
        </div>
      );
    case "you":
      return (
        <div className="spn-page">
          <div className="spn-profile">
            <Avatar p={ME} size={64} />
            <b>{ME.name}</b>
            <span className="dk-muted dk-small">{ME.role} · Halcyon Labs</span>
          </div>
          <Row left={<span className="spn-hash"><Icon name="bell" size={14} /></span>} title="Notifications" />
          <Row left={<span className="spn-hash"><Icon name="settings" size={14} /></span>} title="Preferences" />
        </div>
      );
    case "settings":
      return (
        <div className="spn-page">
          <Row left={<span className="spn-hash"><Icon name="bell" size={14} /></span>} title="Notifications" />
          <Row left={<span className="spn-hash"><Icon name="shield" size={14} /></span>} title="Privacy" />
          <Row left={<span className="spn-hash"><Icon name="sun" size={14} /></span>} title="Appearance" />
        </div>
      );
    case "thread":
      return (
        <>
          <div className="spn-page">
            <div className="spn-msg">
              <Avatar id="ada" size={26} />
              <div className="spn-bubble">Can you look at the launch copy before 3?</div>
            </div>
            {sent.map((m, i) => (
              <div className="spn-msg spn-msg--me" key={i}>
                <div className="spn-bubble">{m}</div>
              </div>
            ))}
          </div>
          <form
            className="spn-composer"
            onSubmit={(e) => {
              e.preventDefault();
              send(draft.trim() || "On it 👍");
              setDraft("");
            }}
          >
            <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Reply to Ada" aria-label="Message" />
            <button className="spn-send" aria-label="Send">
              <Icon name="arrow-up" size={16} stroke={2.2} />
            </button>
          </form>
        </>
      );
  }
}

function App({ tabs, variant }: { tabs: Tab[]; variant: "bad" | "good" }) {
  const [screen, setScreen] = useState<Screen>("activity");
  const [taps, setTaps] = useState(0);
  const [sent, setSent] = useState<string[]>([]);
  const [wrong, setWrong] = useState<Tab | null>(null);
  const good = variant === "good";
  const go = (s: Screen) => {
    setTaps((t) => t + 1);
    setScreen(s);
  };
  const activeTab: Tab = screen === "thread" ? (good ? "dms" : "home") : screen;
  const done = sent.length > 0;

  return (
    <div className="spn-root">
      <div className="spn-top">
        {screen === "thread" && (
          <button className="spn-back" aria-label="Back" onClick={() => go(good ? "dms" : "home")}>
            <Icon name="chevron-left" size={22} />
          </button>
        )}
        {screen === "thread" && <Avatar id="ada" size={26} />}
        <h2>{TITLES[screen]}</h2>
      </div>
      <ScreenBody key={screen} screen={screen} go={go} dmsOnHome={!good} sent={sent} send={(t) => setSent((s) => [...s, t])} />
      <nav className={`spn-bar spn-bar--${variant}`} aria-label="Primary">
        {tabs.map((t) => (
          <button
            key={t}
            className="spn-tab"
            aria-current={activeTab === t ? "page" : undefined}
            aria-label={LABELS[t]}
            onClick={() => {
              go(t);
              setWrong(!good && t !== "home" && !done ? t : null);
            }}
          >
            <span className="spn-tab__ic">
              <Icon name={ICONS[t]} size={good ? 22 : 21} stroke={activeTab === t ? 2 : 1.6} />
              {good && t === "activity" && <span className="spn-badge">3</span>}
            </span>
            {good && <span>{LABELS[t]}</span>}
          </button>
        ))}
      </nav>
      {done && (
        <Note tone={good ? "good" : "bad"}>
          {good
            ? `Replied in ${taps} taps. DMs is labeled and sits in the same order as the desktop sidebar.`
            : `Replied in ${taps} taps. No DMs tab, Home buried in the middle, and no labels to tell the icons apart.`}
        </Note>
      )}
      {!done && wrong && taps >= 2 && (
        <Note tone="bad">“{LABELS[wrong]}” — not it? Unlabeled icons in an arbitrary order make you recall instead of recognize.</Note>
      )}
    </div>
  );
}

export function Bad() {
  return <App variant="bad" tabs={["search", "you", "home", "settings", "activity"]} />;
}

export function Good() {
  return <App variant="good" tabs={["home", "dms", "activity", "search", "you"]} />;
}

export const meta: DemoModule["meta"] = {
  frame: "phone-web",
  hint: "Reply to Ada's direct message. Count your taps.",
};
