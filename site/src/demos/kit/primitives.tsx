import { useEffect, useRef, useState, type ReactNode } from "react";
import { person, type Person } from "./data";
import { Icon } from "./Icon";

export function Avatar({ id, p, size = 24, ring }: { id?: string; p?: Person; size?: number; ring?: string }) {
  const who = p ?? person(id!);
  return (
    <span
      className="dk-avatar"
      title={who.name}
      style={{
        width: size,
        height: size,
        fontSize: Math.round(size * 0.4),
        background: `oklch(0.86 0.07 ${who.hue})`,
        color: `oklch(0.35 0.1 ${who.hue})`,
        boxShadow: ring ? `0 0 0 2px ${ring}` : undefined,
      }}
    >
      {who.initials}
    </span>
  );
}

const STATUS_HUE: Record<string, string> = {
  Backlog: "oklch(0.7 0.01 260)",
  Todo: "oklch(0.6 0.02 260)",
  "In progress": "oklch(0.75 0.15 75)",
  "In review": "oklch(0.6 0.16 263)",
  Done: "oklch(0.62 0.14 155)",
};

export function StatusDot({ status }: { status: string }) {
  return <span className="dk-status-dot" style={{ color: STATUS_HUE[status] }} aria-label={status} />;
}

/** Toast that lives inside a demo frame (absolute positioned to the frame). */
export function useToast(timeout = 3200) {
  const [msg, setMsg] = useState<ReactNode>(null);
  const t = useRef<number | undefined>(undefined);
  const show = (m: ReactNode) => {
    setMsg(m);
    window.clearTimeout(t.current);
    t.current = window.setTimeout(() => setMsg(null), timeout);
  };
  useEffect(() => () => window.clearTimeout(t.current), []);
  const node = msg ? (
    <div className="dk-toast" role="status">
      {msg}
    </div>
  ) : null;
  return { show, hide: () => setMsg(null), node };
}

/** A small annotation bubble that explains what just happened in the demo. */
export function Note({ children, tone = "neutral" }: { children: ReactNode; tone?: "neutral" | "bad" | "good" }) {
  return <div className={`dk-note dk-note--${tone}`}>{children}</div>;
}

/** Desktop app chrome: optional sidebar + header slots. */
export function AppShell({
  sidebar,
  header,
  children,
}: {
  sidebar?: ReactNode;
  header?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="dk-shell">
      {sidebar && <aside className="dk-shell__side">{sidebar}</aside>}
      <div className="dk-shell__main">
        {header && <header className="dk-shell__header">{header}</header>}
        <div className="dk-shell__body">{children}</div>
      </div>
    </div>
  );
}

/** iOS-style large-title navigation bar. */
export function IOSNav({ title, left, right, large = false }: { title: string; left?: ReactNode; right?: ReactNode; large?: boolean }) {
  return (
    <div className="ios-nav">
      <div className="ios-nav__bar">
        <div className="ios-nav__side">{left}</div>
        {!large && <div className="ios-nav__title">{title}</div>}
        <div className="ios-nav__side ios-nav__side--r">{right}</div>
      </div>
      {large && <h1 className="ios-nav__large">{title}</h1>}
    </div>
  );
}

export function IOSTabBar({
  items,
  active,
  onChange,
}: {
  items: { id: string; label: string; icon: string; badge?: number }[];
  active: string;
  onChange?: (id: string) => void;
}) {
  return (
    <nav className="ios-tabbar" aria-label="Tabs">
      {items.map((it) => (
        <button
          key={it.id}
          className="ios-tabbar__item"
          aria-current={active === it.id ? "page" : undefined}
          onClick={() => onChange?.(it.id)}
        >
          <span className="ios-tabbar__icon">
            <Icon name={it.icon} size={24} stroke={active === it.id ? 2 : 1.6} />
            {it.badge ? <span className="ios-badge">{it.badge}</span> : null}
          </span>
          <span>{it.label}</span>
        </button>
      ))}
    </nav>
  );
}

/** Generic bottom sheet with backdrop. Works for iOS action sheets & Android bottom sheets. */
export function Sheet({ open, onClose, children, label }: { open: boolean; onClose: () => void; children: ReactNode; label: string }) {
  if (!open) return null;
  return (
    <div className="dk-sheet-wrap">
      <div className="dk-sheet-backdrop" onClick={onClose} />
      <div className="dk-sheet" role="dialog" aria-label={label}>
        <div className="dk-sheet__grabber" />
        {children}
      </div>
    </div>
  );
}
