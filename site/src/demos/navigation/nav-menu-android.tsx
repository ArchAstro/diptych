import "./nav-menu-android.css";
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent as RPointerEvent } from "react";
import { Icon } from "../kit/Icon";
import { Avatar, Note } from "../kit/primitives";
import { PEOPLE, PROJECTS, person, type Person } from "../kit/data";
import type { DemoModule } from "../registry";

/* ── system Back: Esc key or an edge swipe ─────────────────── */

const EDGE = 18;

function useBackGesture(onBack: () => void, onProgress?: (p: number) => void) {
  const start = useRef<{ x: number; y: number; side: 1 | -1 } | null>(null);
  const prog = useRef(0);

  const onPointerDown = (e: RPointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - r.left;
    if (x < EDGE || x > r.width - EDGE) {
      start.current = { x: e.clientX, y: e.clientY, side: x < EDGE ? 1 : -1 };
      prog.current = 0;
      e.currentTarget.setPointerCapture(e.pointerId);
      e.preventDefault();
    }
  };
  const onPointerMove = (e: RPointerEvent<HTMLDivElement>) => {
    if (!start.current) return;
    const dx = (e.clientX - start.current.x) * start.current.side;
    prog.current = Math.max(0, Math.min(1, dx / 140));
    onProgress?.(prog.current);
  };
  const onPointerUp = () => {
    if (!start.current) return;
    start.current = null;
    const p = prog.current;
    onProgress?.(0);
    if (p > 0.35) onBack();
  };
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape" || e.key === "Backspace") {
      const t = e.target as HTMLElement;
      if (e.key === "Backspace" && (t.tagName === "INPUT" || t.tagName === "TEXTAREA")) return;
      e.preventDefault();
      onBack();
    }
  };
  return { onPointerDown, onPointerMove, onPointerUp, onPointerCancel: onPointerUp, onKeyDown, tabIndex: -1 };
}

/* ── shared screens ────────────────────────────────────────── */

const ROLE_LABEL: Record<string, string> = { Owner: "Owner", Admin: "Admin", Member: "Member", Guest: "Guest" };

function MembersBar({ onBack }: { onBack: () => void }) {
  return (
    <header className="md-topbar nma-topbar">
      <button className="md-icon-btn" aria-label="Back" onClick={onBack}>
        <Icon name="arrow-left" size={22} />
      </button>
      <div className="nma-title">
        <h1>Members</h1>
        <span>Atlas launch</span>
      </div>
      <button className="md-icon-btn" aria-label="Add member">
        <Icon name="plus" size={22} />
      </button>
    </header>
  );
}

function MemberRow({ p, onMore }: { p: Person; onMore: (el: HTMLElement) => void }) {
  return (
    <div className="nma-row">
      <Avatar p={p} size={40} />
      <div className="dk-grow">
        <div className="nma-name">{p.name}</div>
        <div className="nma-sub">
          {ROLE_LABEL[p.role]} · {p.email}
        </div>
      </div>
      <button className="md-icon-btn nma-more" aria-label={`More options for ${p.name}`} aria-haspopup="dialog" onClick={(e) => onMore(e.currentTarget)}>
        <Icon name="more-v" size={22} stroke={2.4} />
      </button>
    </div>
  );
}

function ProjectsScreen({ onOpen }: { onOpen: () => void }) {
  return (
    <div className="nma-screen nma-enter-back">
      <header className="md-topbar">
        <button className="md-icon-btn" aria-label="Menu">
          <Icon name="menu" size={22} />
        </button>
        <h1>Projects</h1>
      </header>
      <div className="nma-list">
        {PROJECTS.map((pr) => (
          <button key={pr.id} className="nma-row nma-row--btn" onClick={pr.id === "atlas" ? onOpen : undefined}>
            <span className="nma-swatch" style={{ background: `oklch(0.65 0.15 ${pr.color})` }} />
            <div className="dk-grow">
              <div className="nma-name">{pr.name}</div>
              <div className="nma-sub">{pr.id === "atlas" ? "6 members" : "Halcyon Labs"}</div>
            </div>
            <Icon name="chevron-right" size={18} />
          </button>
        ))}
      </div>
    </div>
  );
}

/* ── BAD: iOS-style centered alert on Android ──────────────── */

const BAD_ACTIONS = ["View profile", "Message", "Copy link", "Change role", "Move to team", "Remove member"];

export function Bad() {
  const [screen, setScreen] = useState<"members" | "projects">("members");
  const [people, setPeople] = useState(PEOPLE);
  const [alertFor, setAlertFor] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const noteT = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(noteT.current), []);
  const flag = (m: string) => {
    setNote(m);
    window.clearTimeout(noteT.current);
    noteT.current = window.setTimeout(() => setNote(null), 3200);
  };

  // Back is wired to the screen, not the dialog.
  const back = () => {
    if (screen !== "members") return;
    if (alertFor) flag("Back closed the whole Members screen instead of the dialog.");
    setAlertFor(null);
    setScreen("projects");
  };
  const gesture = useBackGesture(back);

  const who = alertFor ? person(alertFor) : null;

  return (
    <div className="nma-root" {...gesture}>
      {screen === "projects" ? (
        <ProjectsScreen onOpen={() => setScreen("members")} />
      ) : (
        <div className="nma-screen">
          <MembersBar onBack={back} />
          <div className="nma-list">
            {people.map((p) => (
              <MemberRow key={p.id} p={p} onMore={() => setAlertFor(p.id)} />
            ))}
          </div>
        </div>
      )}

      {who && (
        <div className="nma-iosdim" onClick={() => flag("Tapping outside does nothing. Only Cancel closes it.")}>
          <div className="nma-iosalert" role="alertdialog" aria-label={who.name} onClick={(e) => e.stopPropagation()}>
            <div className="nma-iosalert__title">
              <b>{who.name}</b>
              <span>Choose an action</span>
            </div>
            {BAD_ACTIONS.map((a) => (
              <button
                key={a}
                className="nma-iosalert__btn"
                onClick={() => {
                  setAlertFor(null);
                  if (a === "Remove member") {
                    setPeople((ps) => ps.filter((x) => x.id !== who.id));
                    flag(`${who.name} removed — that button looked exactly like Copy link.`);
                  }
                }}
              >
                {a}
              </button>
            ))}
            <button className="nma-iosalert__btn nma-iosalert__btn--cancel" onClick={() => setAlertFor(null)}>
              Cancel
            </button>
          </div>
        </div>
      )}
      <div className="nma-gesture-hint" aria-hidden>
        Back: Esc or swipe from edge
      </div>
      {note && <Note tone="bad">{note}</Note>}
    </div>
  );
}

/* ── GOOD: Material 3 modal bottom sheet ───────────────────── */

const SHEET_ROWS: { id: string; label: string; icon: string }[] = [
  { id: "profile", label: "View profile", icon: "user" },
  { id: "message", label: "Message", icon: "message" },
  { id: "link", label: "Copy link", icon: "link" },
  { id: "role", label: "Change role…", icon: "shield" },
  { id: "move", label: "Move to team…", icon: "users" },
];

export function Good() {
  const [screen, setScreen] = useState<"members" | "projects">("members");
  const [people, setPeople] = useState(PEOPLE);
  const [sheetFor, setSheetFor] = useState<string | null>(null);
  const [closing, setClosing] = useState(false);
  const [dragY, setDragY] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [backP, setBackP] = useState(0);
  const [snack, setSnack] = useState<{ msg: string; undo?: () => void } | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const closeT = useRef<number | undefined>(undefined);
  const snackT = useRef<number | undefined>(undefined);
  const noteT = useRef<number | undefined>(undefined);
  const drag = useRef<{ y: number; t: number; lastY: number; lastT: number } | null>(null);
  const trigger = useRef<HTMLElement | null>(null);
  const sheetRef = useRef<HTMLDivElement>(null);

  useEffect(
    () => () => {
      [closeT, snackT, noteT].forEach((t) => window.clearTimeout(t.current));
    },
    [],
  );
  useEffect(() => {
    if (sheetFor && !closing) sheetRef.current?.focus({ preventScroll: true });
  }, [sheetFor, closing]);

  const showSnack = (msg: string, undo?: () => void) => {
    setSnack({ msg, undo });
    window.clearTimeout(snackT.current);
    snackT.current = window.setTimeout(() => setSnack(null), 4000);
  };
  const flag = (m: string) => {
    setNote(m);
    window.clearTimeout(noteT.current);
    noteT.current = window.setTimeout(() => setNote(null), 2600);
  };

  const closeSheet = (then?: () => void, why?: string) => {
    if (!sheetFor || closing) return;
    setClosing(true);
    if (why) flag(why);
    window.clearTimeout(closeT.current);
    closeT.current = window.setTimeout(() => {
      setSheetFor(null);
      setClosing(false);
      setDragY(0);
      setBackP(0);
      trigger.current?.focus({ preventScroll: true });
      then?.();
    }, 220);
  };

  const back = () => {
    if (sheetFor) closeSheet(undefined, "Back dismissed just the sheet — you’re still on Members.");
    else if (screen === "members") setScreen("projects");
  };
  const gesture = useBackGesture(back, (p) => setBackP(sheetFor ? p : 0));

  const who = sheetFor ? person(sheetFor) : null;

  const onHandleDown = (e: RPointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const now = performance.now();
    drag.current = { y: e.clientY, t: now, lastY: e.clientY, lastT: now };
    setDragging(true);
  };
  const onHandleMove = (e: RPointerEvent<HTMLDivElement>) => {
    if (!drag.current) return;
    const dy = e.clientY - drag.current.y;
    // Rubber-band when pulling up.
    setDragY(dy >= 0 ? dy : -Math.sqrt(-dy) * 2);
    drag.current.lastY = e.clientY;
    drag.current.lastT = performance.now();
  };
  const onHandleUp = (e: RPointerEvent<HTMLDivElement>) => {
    if (!drag.current) return;
    const d = drag.current;
    drag.current = null;
    setDragging(false);
    const dy = e.clientY - d.y;
    const v = (e.clientY - d.lastY) / Math.max(1, performance.now() - d.lastT);
    if (dy > 110 || (dy > 20 && v > 0.5)) closeSheet(undefined, "Dragged down to dismiss.");
    else setDragY(0);
  };

  const act = (id: string) => {
    if (!who) return;
    if (id === "remove") {
      const removed = who;
      const before = people;
      closeSheet(() => {
        setPeople(before.filter((x) => x.id !== removed.id));
        showSnack(`${removed.name.split(" ")[0]} removed from Atlas launch`, () => setPeople(before));
      });
      return;
    }
    const msg: Record<string, string> = {
      profile: `Opening ${who.name}…`,
      message: `New message to ${who.name.split(" ")[0]}`,
      link: "Link copied to clipboard",
      role: "Role picker would open here",
      move: "Team picker would open here",
    };
    closeSheet(() => showSnack(msg[id]));
  };

  const sheetStyle: CSSProperties = {
    transform: backP
      ? `translateY(${backP * 18}px) scale(${1 - backP * 0.1})`
      : dragY
        ? `translateY(${dragY}px)`
        : undefined,
    transition: dragging || backP ? "none" : undefined,
    borderRadius: backP ? `${28 + backP * 8}px` : undefined,
  };

  return (
    <div className="nma-root" {...gesture}>
      {screen === "projects" ? (
        <ProjectsScreen onOpen={() => setScreen("members")} />
      ) : (
        <div className="nma-screen">
          <MembersBar onBack={back} />
          <div className="nma-list">
            {people.map((p) => (
              <MemberRow
                key={p.id}
                p={p}
                onMore={(el) => {
                  trigger.current = el;
                  setSheetFor(p.id);
                }}
              />
            ))}
          </div>
        </div>
      )}

      {who && (
        <div className={`nma-sheetwrap ${closing ? "is-closing" : ""}`}>
          <div
            className="nma-scrim"
            style={{ opacity: backP ? 1 - backP * 0.5 : dragY > 0 ? Math.max(0.2, 1 - dragY / 300) : undefined }}
            onClick={() => closeSheet(undefined, "Tapped the scrim to dismiss.")}
          />
          <div ref={sheetRef} tabIndex={-1} className="nma-sheet" role="dialog" aria-modal="true" aria-label={`Options for ${who.name}`} style={sheetStyle}>
            <div
              className="nma-handle"
              onPointerDown={onHandleDown}
              onPointerMove={onHandleMove}
              onPointerUp={onHandleUp}
              onPointerCancel={onHandleUp}
              role="button"
              aria-label="Drag handle. Drag down to dismiss."
            >
              <span />
            </div>
            <div
              className="nma-sheethead"
              onPointerDown={onHandleDown}
              onPointerMove={onHandleMove}
              onPointerUp={onHandleUp}
              onPointerCancel={onHandleUp}
            >
              <Avatar p={who} size={40} />
              <div>
                <div className="nma-name">{who.name}</div>
                <div className="nma-sub">
                  {who.role} · {who.email}
                </div>
              </div>
            </div>
            <div className="nma-sheetrows" role="menu">
              {SHEET_ROWS.map((r) => (
                <button key={r.id} role="menuitem" className="nma-sheetrow" onClick={() => act(r.id)}>
                  <Icon name={r.icon} size={22} />
                  {r.label}
                </button>
              ))}
              <div className="nma-divider" role="separator" />
              <button role="menuitem" className="nma-sheetrow nma-sheetrow--error" onClick={() => act("remove")}>
                <Icon name="logout" size={22} />
                Remove member
              </button>
            </div>
          </div>
        </div>
      )}

      {backP > 0 && <div className="nma-backarrow" style={{ opacity: backP, transform: `translateY(-50%) scale(${0.6 + backP * 0.4})` }}><Icon name="arrow-left" size={18} /></div>}

      {snack && (
        <div className="md-snackbar nma-snack" role="status">
          <span>{snack.msg}</span>
          {snack.undo && (
            <button
              onClick={() => {
                snack.undo?.();
                setSnack(null);
              }}
            >
              Undo
            </button>
          )}
        </div>
      )}
      <div className="nma-gesture-hint" aria-hidden>
        Back: Esc or swipe from edge
      </div>
      {note && <Note tone="good">{note}</Note>}
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Tap ⋮ on a member, then press Esc (Android Back) or tap outside. In the good version, also drag the sheet down.",
};
