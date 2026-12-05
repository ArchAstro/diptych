import { useRef, useState } from "react";
import "./feedback-confirm-ios.css";
import { Icon } from "../kit/Icon";
import { Avatar, Note } from "../kit/primitives";
import { PEOPLE, ME, type Person } from "../kit/data";
import type { DemoModule } from "../registry";
import { DrainBar, trapKeys, useCountdown, useModalFocus, useTimeouts } from "./fb-shared";

const MEMBERS = PEOPLE.filter((p) => p.id !== ME.id);
const DOCS: Record<string, number> = { ada: 31, tomas: 8, priya: 12, leo: 3, sam: 6 };
const first = (p: Person) => p.name.split(" ")[0];

function Page({
  members,
  onMore,
  menuFor,
  onPick,
  closeMenu,
}: {
  members: Person[];
  onMore: (id: string, btn: HTMLButtonElement) => void;
  menuFor: string | null;
  onPick: () => void;
  closeMenu: () => void;
}) {
  return (
    <div className="cio-page">
      <header className="cio-top">
        <span className="cio-back">
          <Icon name="chevron-left" size={18} /> Atlas launch
        </span>
        <h1>Members</h1>
        <p>{members.length + 1} people · Project</p>
      </header>
      {menuFor && <div className="cio-menuscrim" onClick={closeMenu} />}
      <ul className="cio-list">
        <li className="cio-row">
          <Avatar p={ME} size={34} />
          <div className="dk-grow">
            <div className="cio-name">{ME.name} (you)</div>
            <div className="cio-sub">Admin</div>
          </div>
        </li>
        {members.map((p, i) => (
          <li key={p.id} className="cio-row">
            <Avatar p={p} size={34} />
            <div className="dk-grow">
              <div className="cio-name">{p.name}</div>
              <div className="cio-sub">{p.role} · {DOCS[p.id]} docs</div>
            </div>
            <button className="cio-more" aria-label={`More for ${p.name}`} aria-haspopup="menu" onClick={(e) => onMore(p.id, e.currentTarget)}>
              <Icon name="more-h" size={20} />
            </button>
            {menuFor === p.id && (
              <>
                <div className={`ios-context-menu cio-menu ${i >= members.length - 2 ? "cio-menu--up" : ""}`} role="menu">
                  <button role="menuitem" onClick={closeMenu}>
                    Change role <Icon name="user" size={18} />
                  </button>
                  <button role="menuitem" className="cio-red" onClick={onPick} autoFocus>
                    Remove from project <Icon name="trash" size={18} />
                  </button>
                </div>
              </>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ─────────────────────────── Bad ─────────────────────────── */

export function Bad() {
  const [members, setMembers] = useState(MEMBERS);
  const [menuFor, setMenuFor] = useState<string | null>(null);
  const [target, setTarget] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const later = useTimeouts();

  return (
    <div className="cio cio--touch">
      <Page
        members={members}
        menuFor={menuFor}
        onMore={(id) => setMenuFor(id)}
        closeMenu={() => setMenuFor(null)}
        onPick={() => {
          setTarget(menuFor);
          setMenuFor(null);
        }}
      />
      {target && (
        <div className="cio-badscrim" onClick={() => setTarget(null)}>
          <div className="cio-baddlg" role="dialog" aria-label="Confirm" onClick={(e) => e.stopPropagation()}>
            <div className="cio-baddlg__title">Confirm</div>
            <div className="cio-baddlg__body">Are you sure?</div>
            <div className="cio-baddlg__btns">
              <button
                className="cio-baddlg__ok"
                onClick={() => {
                  const who = members.find((m) => m.id === target)!;
                  setMembers((m) => m.filter((x) => x.id !== target));
                  setTarget(null);
                  setNote(`${who.name} removed. Lost access to ${DOCS[who.id]} docs. No undo.`);
                  later(() => setNote(null), 3600);
                }}
              >
                OK
              </button>
              <button className="cio-baddlg__cancel" onClick={() => setTarget(null)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
      {note && <Note tone="bad">{note}</Note>}
    </div>
  );
}

/* ─────────────────────────── Good ────────────────────────── */

export function Good() {
  const [members, setMembers] = useState(MEMBERS);
  const [menuFor, setMenuFor] = useState<string | null>(null);
  const [target, setTarget] = useState<string | null>(null);
  const [toast, setToast] = useState<{ p: Person; idx: number; n: number } | null>(null);
  const [paused, setPaused] = useState(false);
  const sheet = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const seq = useRef(0);
  useModalFocus(!!target, sheet, cancelRef, trigger);
  useCountdown(toast ? toast.n : null, 6000, paused, () => setToast(null));

  const who = target ? members.find((m) => m.id === target) : undefined;
  const remove = () => {
    if (!who) return;
    const idx = members.findIndex((m) => m.id === who.id);
    setMembers((m) => m.filter((x) => x.id !== who.id));
    setTarget(null);
    setToast({ p: who, idx, n: ++seq.current });
  };
  const undo = () => {
    if (!toast) return;
    const { p, idx } = toast;
    setMembers((m) => [...m.slice(0, idx), p, ...m.slice(idx)]);
    setToast(null);
  };

  return (
    <div className="cio cio--touch">
      <Page
        members={members}
        menuFor={menuFor}
        onMore={(id, btn) => {
          trigger.current = btn;
          setMenuFor(id);
        }}
        closeMenu={() => setMenuFor(null)}
        onPick={() => {
          setTarget(menuFor);
          setMenuFor(null);
        }}
      />
      {who && (
        <div className="dk-sheet-wrap" onKeyDown={(e) => trapKeys(e, sheet.current, () => setTarget(null))}>
          <div className="dk-sheet-backdrop" onClick={() => setTarget(null)} />
          <div ref={sheet} className="ios-action-sheet cio-sheet" role="alertdialog" aria-modal="true" aria-labelledby="cio-sheet-title">
            <div className="ios-action-sheet__group">
              <div id="cio-sheet-title" className="ios-action-sheet__title">
                <b>Remove {who.name} from Atlas launch?</b>
                <br />
                They’ll lose access to {DOCS[who.id]} docs.
              </div>
              <button className="ios-action-sheet__btn ios-action-sheet__btn--destructive" onClick={remove}>
                Remove {first(who)}
              </button>
            </div>
            <button ref={cancelRef} className="ios-action-sheet__btn ios-action-sheet__btn--cancel" onClick={() => setTarget(null)}>
              Cancel
            </button>
          </div>
        </div>
      )}
      {toast && (
        <div
          key={toast.n}
          className="cio-toast"
          role="status"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          <span className="dk-grow">{first(toast.p)} removed</span>
          <button onClick={undo}>Undo</button>
          <DrainBar ms={6000} paused={paused} />
        </div>
      )}
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  frame: "phone-web",
  hint: "Tap ⋯ next to Priya, choose Remove from project, then confirm with your thumb.",
};
