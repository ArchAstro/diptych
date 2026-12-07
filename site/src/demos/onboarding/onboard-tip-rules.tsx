import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import "./onboard-tip-rules.css";
import { Icon } from "../kit/Icon";
import { Avatar, Note, StatusDot } from "../kit/primitives";
import { ISSUES } from "../kit/data";
import type { DemoModule } from "../registry";

/* ── local helpers ───────────────────────────────────────── */

function useLater() {
  const ids = useRef<number[]>([]);
  useEffect(() => () => ids.current.forEach((id) => window.clearTimeout(id)), []);
  return useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    ids.current.push(id);
    return id;
  }, []);
}

const isCmdK = (e: KeyboardEvent) => (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k";

/* ── command palette (the feature the tip is about) ──────── */

function Palette({ onClose }: { onClose: (pick?: string) => void }) {
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const hits = ISSUES.filter((i) => `${i.key} ${i.title}`.toLowerCase().includes(q.trim().toLowerCase())).slice(0, 5);
  useEffect(() => {
    const raf = requestAnimationFrame(() => input.current?.focus({ preventScroll: true }));
    return () => cancelAnimationFrame(raf);
  }, []);
  return (
    <div className="obtip-pal-wrap" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div
        className="obtip-pal"
        role="dialog"
        aria-modal="true"
        aria-label="Search everything"
        onKeyDown={(e) => {
          if (e.key === "Escape" || isCmdK(e)) {
            e.preventDefault();
            e.stopPropagation();
            onClose();
          } else if (e.key === "Tab") e.preventDefault();
          else if (e.key === "ArrowDown") {
            e.preventDefault();
            setActive((a) => Math.min(a + 1, hits.length - 1));
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setActive((a) => Math.max(a - 1, 0));
          } else if (e.key === "Enter" && hits[active]) {
            e.preventDefault();
            onClose(hits[active].key);
          }
        }}
      >
        <div className="obtip-pal__field">
          <Icon name="search" size={15} />
          <input
            ref={input}
            className="obtip-pal__input"
            placeholder="Search issues, projects, people"
            value={q}
            role="combobox"
            aria-expanded="true"
            aria-controls="obtip-pal-list"
            aria-activedescendant={hits[active] ? `obtip-opt-${hits[active].key}` : undefined}
            onChange={(e) => {
              setQ(e.target.value);
              setActive(0);
            }}
          />
          <kbd className="obtip-kbd">esc</kbd>
        </div>
        <ul id="obtip-pal-list" className="obtip-pal__list" role="listbox" aria-label="Results">
          {hits.map((i, n) => (
            <li
              key={i.key}
              id={`obtip-opt-${i.key}`}
              role="option"
              aria-selected={n === active}
              className="obtip-pal__opt"
              onMouseMove={() => setActive(n)}
              onClick={() => onClose(i.key)}
            >
              <StatusDot status={i.status} />
              <span className="dk-mono dk-faint">{i.key}</span>
              <span className="dk-truncate">{i.title}</span>
            </li>
          ))}
          {!hits.length && <li className="obtip-pal__empty">No issues match “{q}”</li>}
        </ul>
      </div>
    </div>
  );
}

/* ── shared chrome ───────────────────────────────────────── */

function Header({ tip, describedBy }: { tip: ReactNode; describedBy?: string }) {
  const [q, setQ] = useState("");
  return (
    <header className="obtip-head">
      <h3 className="obtip-title">Issues</h3>
      <div className="obtip-searchwrap">
        <Icon name="search" size={14} />
        <input
          className="obtip-search"
          placeholder="Search issues"
          aria-label="Search issues"
          aria-describedby={describedBy}
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <kbd className="obtip-kbd">⌘K</kbd>
        {tip}
      </div>
    </header>
  );
}

function List({ selected }: { selected: string | null }) {
  return (
    <ul className="obtip-list" aria-label="Issues">
      {ISSUES.map((i) => (
        <li key={i.key} className={`obtip-row ${selected === i.key ? "is-selected" : ""}`}>
          <StatusDot status={i.status} />
          <span className="dk-mono dk-faint obtip-key">{i.key}</span>
          <span className="dk-truncate dk-grow">{i.title}</span>
          <Avatar id={i.assignee} size={20} />
        </li>
      ))}
    </ul>
  );
}

function Phone({ children, caption, onClose }: { children?: ReactNode; caption?: ReactNode; onClose: () => void }) {
  const back = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const raf = requestAnimationFrame(() => back.current?.focus({ preventScroll: true }));
    return () => cancelAnimationFrame(raf);
  }, []);
  return (
    <div
      className="obtip-phone-wrap"
      role="dialog"
      aria-modal="true"
      aria-label="Relay on Mina's phone"
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.stopPropagation();
          onClose();
        } else if (e.key === "Tab") {
          e.preventDefault();
          back.current?.focus();
        }
      }}
    >
      <button ref={back} className="dk-btn obtip-phone-back" onClick={onClose}>
        <Icon name="arrow-left" size={14} /> Back to laptop
      </button>
      <div className="obtip-phone">
        <div className="obtip-phone__notch" aria-hidden="true" />
        <div className="obtip-phone__title">Issues</div>
        <div className="obtip-phone__search">
          <Icon name="search" size={12} /> Search issues
          {children}
        </div>
        <ul className="obtip-phone__list" aria-hidden="true">
          {ISSUES.slice(0, 7).map((i) => (
            <li key={i.key}>
              <StatusDot status={i.status} />
              <span className="dk-truncate">{i.title}</span>
            </li>
          ))}
        </ul>
      </div>
      {caption && <p className="obtip-phone-cap">{caption}</p>}
    </div>
  );
}

/* ─────────────────────────── Bad ─────────────────────────── */

export function Bad() {
  const [tip, setTip] = useState(true);
  const [shown, setShown] = useState(14);
  const [loadKey, setLoadKey] = useState(0);
  const [pal, setPal] = useState(false);
  const [usedK, setUsedK] = useState(false);
  const [phone, setPhone] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const later = useLater();
  const flash = (s: string) => {
    setNote(s);
    later(() => setNote((n) => (n === s ? null : n)), 3600);
  };

  const openPal = () => {
    setPal(true);
    setUsedK(true);
  };
  const reload = () => {
    setPal(false);
    setPhone(false);
    setTip(true);
    setShown((n) => n + 1);
    setLoadKey((k) => k + 1);
    if (usedK) flash("Shown again to Mina, who used ⌘K a minute ago.");
  };

  return (
    <div
      ref={root}
      className="obtip"
      tabIndex={-1}
      onKeyDown={(e) => {
        if (isCmdK(e)) {
          e.preventDefault();
          openPal();
        }
      }}
    >
      <Header
        tip={
          tip && (
            <div key={loadKey} className="obtip-tip obtip-tip--bad" role="status">
              <Icon name="sparkle" size={14} />
              <span>
                <b>Pro tip:</b> press ⌘K to search everything!
              </span>
              <button className="obtip-tipx" aria-label="Close tip" onClick={() => setTip(false)}>
                <Icon name="x" size={13} />
              </button>
            </div>
          )
        }
      />
      <div className="obtip-body">
        <List selected={selected} />
      </div>
      <div className="obtip-demo" role="group" aria-label="Demo controls">
        <span className="obtip-demo__label">Demo</span>
        <button className="obtip-demo__btn" onClick={openPal}>
          Simulate ⌘K
        </button>
        <button className="obtip-demo__btn" onClick={reload}>
          <Icon name="refresh" size={12} /> Reload
        </button>
        <button
          className="obtip-demo__btn"
          onClick={() => {
            setPhone(true);
            setShown((n) => n + 1);
            flash("Same tip on the phone. The × on the laptop was never saved.");
          }}
        >
          Simulate: open on your phone
        </button>
        <span className="dk-grow" />
        <span className="obtip-count">Shown {shown} times</span>
      </div>

      {pal && (
        <Palette
          onClose={(pick) => {
            setPal(false);
            if (pick) setSelected(pick);
            root.current?.focus({ preventScroll: true });
            if (tip) flash("Mina just used ⌘K. The tip is still telling her about it.");
          }}
        />
      )}
      {phone && (
        <Phone onClose={() => setPhone(false)}>
          <div className="obtip-tip obtip-tip--bad obtip-tip--phone" role="status">
            <span>
              <b>Pro tip:</b> press ⌘K to search everything!
            </span>
            <span className="obtip-tipx" aria-hidden="true">
              <Icon name="x" size={11} />
            </span>
          </div>
        </Phone>
      )}
      {note && <Note tone="bad">{note}</Note>}
    </div>
  );
}

/* ─────────────────────────── Good ────────────────────────── */

type Outcome = "open" | "cooldown" | "used" | "dismissed";

const STATUS: Record<Outcome, string> = {
  open: "Showing now",
  cooldown: "Waiting: one tip per day",
  used: "Cancelled: feature used",
  dismissed: "Dismissed",
};

export function Good() {
  const [outcome, setOutcome] = useState<Outcome>("open");
  const [usedK, setUsedK] = useState(false);
  const [views, setViews] = useState(4);
  const [lastShown, setLastShown] = useState<"2 days ago" | "Today">("2 days ago");
  const [pal, setPal] = useState(false);
  const [phone, setPhone] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const returnTo = useRef<HTMLElement | null>(null);
  const later = useLater();
  const flash = (s: string) => {
    setNote(s);
    later(() => setNote((n) => (n === s ? null : n)), 3600);
  };

  const final = outcome === "used" || outcome === "dismissed";
  const openPal = () => {
    returnTo.current = document.activeElement instanceof HTMLElement && root.current?.contains(document.activeElement) ? document.activeElement : null;
    setPal(true);
    setUsedK(true);
    if (!final) {
      setOutcome("used");
      flash("Tip cancelled for good: Mina found ⌘K herself.");
    }
  };
  const dismiss = () => {
    setOutcome("dismissed");
    root.current?.focus({ preventScroll: true });
  };
  const reload = () => {
    setPal(false);
    setPhone(false);
    setViews((v) => v + 1);
    if (outcome === "open") {
      setLastShown("Today");
      setOutcome("cooldown");
    }
  };

  const rules: { label: string; value: string; ok: boolean }[] = [
    { label: "Opened this view 3+ times", value: `yes (${views})`, ok: true },
    { label: "Used ⌘K", value: usedK ? "yes" : "no", ok: !usedK },
    { label: "Last tip shown", value: lastShown, ok: lastShown !== "Today" },
    { label: "Shown", value: "1 of 3", ok: true },
  ];

  const phoneCap =
    outcome === "used"
      ? "No tip. Mina used ⌘K on her laptop, and that is stored on her account."
      : outcome === "dismissed"
        ? "No tip. Mina dismissed it on her laptop, and that is stored on her account."
        : "No tip. A tip was already shown today on her laptop; the count is stored on her account.";

  return (
    <div
      ref={root}
      className="obtip"
      tabIndex={-1}
      onKeyDown={(e) => {
        if (isCmdK(e)) {
          e.preventDefault();
          openPal();
        } else if (e.key === "Escape" && outcome === "open" && !pal && !phone) {
          dismiss();
        }
      }}
    >
      <Header
        describedBy={outcome === "open" ? "obtip-tip-good" : undefined}
        tip={
          outcome === "open" && (
            <div id="obtip-tip-good" className="obtip-tip obtip-tip--good" role="note" aria-label="Tip">
              <span className="obtip-tip__icon" aria-hidden="true">
                <Icon name="command" size={14} />
              </span>
              <span className="obtip-tip__text">
                <b>Search everything.</b> Press ⌘K from anywhere.
              </span>
              <button className="dk-btn obtip-gotit" onClick={dismiss}>
                Got it
              </button>
            </div>
          )
        }
      />
      <div className="obtip-body">
        <List selected={selected} />
        <aside className="obtip-why" aria-label="Why this tip">
          <h4 className="obtip-why__h">Why this tip</h4>
          <ul className="obtip-rules">
            {rules.map((r) => (
              <li key={r.label} className={r.ok ? "is-ok" : "is-no"}>
                <span className="obtip-rules__mark" aria-hidden="true">
                  <Icon name={r.ok ? "check" : "x"} size={11} stroke={2.4} />
                </span>
                <span className="obtip-rules__label">{r.label}</span>
                <span className="obtip-rules__val">{r.value}</span>
              </li>
            ))}
          </ul>
          <div className={`obtip-state obtip-state--${outcome}`} aria-live="polite">
            {(Object.keys(STATUS) as Outcome[]).map((k) => (
              <span key={k} aria-hidden={k !== outcome} className={k === outcome ? "is-on" : ""}>
                {STATUS[k]}
              </span>
            ))}
          </div>
          <p className="obtip-why__foot">
            <Icon name="cloud" size={13} /> Stored on Mina's account, so every device agrees.
          </p>
        </aside>
      </div>
      <div className="obtip-demo" role="group" aria-label="Demo controls">
        <span className="obtip-demo__label">Demo</span>
        <button className="obtip-demo__btn" onClick={openPal}>
          Simulate ⌘K
        </button>
        <button className="obtip-demo__btn" onClick={reload}>
          <Icon name="refresh" size={12} /> Reload
        </button>
        <button
          className="obtip-demo__btn"
          onClick={() => {
            if (outcome === "open") {
              setLastShown("Today");
              setOutcome("cooldown");
            }
            setPhone(true);
          }}
        >
          Simulate: open on your phone
        </button>
      </div>

      {pal && (
        <Palette
          onClose={(pick) => {
            setPal(false);
            if (pick) setSelected(pick);
            (returnTo.current ?? root.current)?.focus({ preventScroll: true });
          }}
        />
      )}
      {phone && (
        <Phone
          caption={phoneCap}
          onClose={() => {
            setPhone(false);
            root.current?.focus({ preventScroll: true });
          }}
        />
      )}
      {note && <Note tone="good">{note}</Note>}
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Press ⌘K or Simulate ⌘K, then Reload and open on your phone in both panes.",
  height: 500,
};
