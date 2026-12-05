import { useEffect, useRef, useState, type MouseEvent } from "react";
import "./mobile-safe-area.css";
import { Icon } from "../kit/Icon";
import { Avatar, Note, StatusDot, useToast } from "../kit/primitives";
import { ISSUES, PROJECTS } from "../kit/data";
import type { DemoModule } from "../registry";
import { DemoChip, useFinger } from "./mob-shared";

const TABS = [
  { id: "inbox", label: "Inbox", icon: "inbox" },
  { id: "issues", label: "Issues", icon: "list" },
  { id: "projects", label: "Projects", icon: "layers" },
  { id: "search", label: "Search", icon: "search" },
];

function Content({ tab }: { tab: string }) {
  if (tab === "projects") {
    return (
      <ul className="sa-list">
        {PROJECTS.map((p) => (
          <li key={p.id} className="sa-cell">
            <span className="sa-swatch" style={{ background: `oklch(0.7 0.14 ${p.color})` }} />
            <span className="sa-cell__t">{p.name}</span>
            <Icon name="chevron-right" size={16} />
          </li>
        ))}
      </ul>
    );
  }
  const items = tab === "issues" ? ISSUES : tab === "search" ? ISSUES.slice(0, 3) : ISSUES.slice(0, 8);
  return (
    <ul className="sa-list">
      {items.map((i) => (
        <li key={i.key} className="sa-cell">
          {tab === "inbox" ? <Avatar id={i.assignee} size={30} /> : <StatusDot status={i.status} />}
          <span className="sa-cell__t">
            <span className="sa-cell__k">{i.key}</span>
            {i.title}
          </span>
        </li>
      ))}
    </ul>
  );
}

function App({ variant }: { variant: "bad" | "good" }) {
  const bad = variant === "bad";
  const rootRef = useRef<HTMLDivElement>(null);
  const finger = useFinger(rootRef, 5, 6);
  const toast = useToast(2200);
  const [tab, setTab] = useState("inbox");
  const [insets, setInsets] = useState(false);
  const [switcher, setSwitcher] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  const flash = (s: string, ms = 3400) => {
    setNote(s);
    timers.current.push(window.setTimeout(() => setNote(null), ms));
  };

  const onTabs = (e: MouseEvent<HTMLElement>) => {
    const btn = (e.target as HTMLElement).closest<HTMLElement>("[data-tab]");
    if (!btn) return;
    const id = btn.dataset.tab!;
    if (e.detail === 0) return setTab(id);
    const root = rootRef.current!;
    const r = finger.land(e.clientX, e.clientY, "[data-tab]");
    const rect = root.getBoundingClientRect();
    const scale = rect.width / root.offsetWidth;
    const fromBottom = (rect.bottom - r.y) / scale;
    // The home-indicator strip belongs to the system: a touch that starts there is
    // read as the swipe-up gesture, not a tap on your tab.
    if (fromBottom < 30) {
      finger.show(r.x, r.y, "miss");
      setSwitcher(true);
      timers.current.push(window.setTimeout(() => setSwitcher(false), 1100));
      flash("Your touch started on the home indicator, so iOS treated it as the app-switch gesture.");
      return;
    }
    finger.show(r.x, r.y, "ok");
    setTab((r.hit?.dataset.tab as string) ?? id);
  };

  const title = TABS.find((t) => t.id === tab)!.label;

  return (
    <div ref={rootRef} className={`sa-root ${bad ? "sa-root--bad" : "sa-root--good"}`}>
      <div className={`sa-app ${switcher ? "is-switching" : ""}`}>
        <header className="sa-head">
          <div className="sa-head__bar">
            <button className="sa-hbtn" onClick={() => bad && flash("That button is drawn under the clock. Users can’t see it.")}>
              Edit
            </button>
            <b className="sa-head__t">{title}</b>
            <button
              className="sa-hbtn sa-hbtn--icon"
              aria-label="New issue"
              onClick={() => (bad ? flash("“New issue” sits under the battery icon. Did you even see it?") : toast.show("New issue"))}
            >
              <Icon name="edit" size={20} />
            </button>
          </div>
        </header>

        <main className="sa-main">
          <Content tab={tab} />
        </main>

        <nav className="sa-tabs" aria-label="Tabs" onClick={onTabs}>
          {TABS.map((t) => (
            <button key={t.id} data-tab={t.id} className="sa-tab" aria-current={tab === t.id ? "page" : undefined}>
              <Icon name={t.icon} size={22} stroke={tab === t.id ? 2 : 1.6} />
              <span>{t.label}</span>
            </button>
          ))}
        </nav>
      </div>

      {insets && (
        <div className="sa-insets" aria-hidden>
          <div className="sa-inset sa-inset--top">
            <span>safe-area-inset-top · 47px</span>
          </div>
          <div className="sa-inset sa-inset--bottom">
            <span>safe-area-inset-bottom · 34px</span>
          </div>
        </div>
      )}

      <div className="sa-demo">
        <DemoChip pressed={insets} onClick={() => setInsets((v) => !v)}>
          <span className="mob-chip__dot" /> Show insets
        </DemoChip>
      </div>

      {finger.node}
      {note && <Note tone="bad">{note}</Note>}
      {toast.node}
    </div>
  );
}

export function Bad() {
  return <App variant="bad" />;
}
export function Good() {
  return <App variant="good" />;
}

export const meta: DemoModule["meta"] = {
  frame: "iphone",
  hint: "Switch tabs a few times with a “fingertip”, then turn on “Show insets”.",
};
