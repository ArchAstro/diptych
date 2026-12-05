import { useEffect, useRef, useState, type PointerEvent as RPointerEvent } from "react";
import "./visual-shadow-elevation.css";
import { Icon } from "../kit/Icon";
import { Avatar, Note } from "../kit/primitives";
import { ISSUES, type Issue, type Status } from "../kit/data";
import type { DemoModule } from "../registry";

const COLS: Status[] = ["Todo", "In progress", "Done"];
const START = ISSUES.filter((i) => COLS.includes(i.status)).slice(0, 7);

interface Drag {
  key: string;
  startX: number;
  startY: number;
  dx: number;
  dy: number;
  active: boolean;
}

function Board({ variant }: { variant: "bad" | "good" }) {
  const [issues, setIssues] = useState<Issue[]>(START);
  const [drag, setDrag] = useState<Drag | null>(null);
  const [menu, setMenu] = useState<{ key: string; x: number; y: number } | null>(null);
  const [dropped, setDropped] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const colRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    if (!menu) return;
    const onDown = (e: PointerEvent) => {
      if (!(e.target as HTMLElement).closest(".vse-menu")) setMenu(null);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [menu]);

  const move = (key: string, status: Status) => setIssues((xs) => xs.map((x) => (x.key === key ? { ...x, status } : x)));

  const onPointerDown = (e: RPointerEvent<HTMLElement>, key: string) => {
    if (e.button !== 0 || (e.target as HTMLElement).closest("button")) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setDrag({ key, startX: e.clientX, startY: e.clientY, dx: 0, dy: 0, active: false });
  };
  const onPointerMove = (e: RPointerEvent<HTMLElement>) => {
    if (!drag) return;
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    setDrag({ ...drag, dx, dy, active: drag.active || Math.hypot(dx, dy) > 4 });
  };
  const onPointerUp = (e: RPointerEvent<HTMLElement>) => {
    if (!drag) return;
    if (drag.active) {
      const idx = colRefs.current.findIndex((c) => {
        if (!c) return false;
        const r = c.getBoundingClientRect();
        return e.clientX >= r.left && e.clientX <= r.right;
      });
      if (idx >= 0) move(drag.key, COLS[idx]);
      setDropped(true);
    }
    setDrag(null);
  };

  const openMenu = (key: string, clientX: number, clientY: number) => {
    const r = rootRef.current!.getBoundingClientRect();
    const x = Math.min(clientX - r.left, r.width - 190);
    const y = Math.min(clientY - r.top, r.height - 150);
    setMenu({ key, x, y });
  };

  return (
    <div className={`vse-root vse-${variant}`} ref={rootRef}>
      <div className="vse-board">
        {COLS.map((col, ci) => {
          const items = issues.filter((i) => i.status === col);
          return (
            <div key={col} className="vse-col" ref={(el) => void (colRefs.current[ci] = el)}>
              <div className="vse-col__head">
                {col} <span>{items.length}</span>
              </div>
              <div className="vse-col__list">
                {items.map((is) => {
                  const d = drag?.key === is.key && drag.active ? drag : null;
                  return (
                    <article
                      key={is.key}
                      className={`vse-card${d ? " is-dragging" : ""}`}
                      style={d ? { transform: `translate(${d.dx}px, ${d.dy}px)${variant === "good" ? " rotate(2deg) scale(1.02)" : ""}` } : undefined}
                      onPointerDown={(e) => onPointerDown(e, is.key)}
                      onPointerMove={onPointerMove}
                      onPointerUp={onPointerUp}
                      onPointerCancel={() => setDrag(null)}
                      onContextMenu={(e) => {
                        e.preventDefault();
                        openMenu(is.key, e.clientX, e.clientY);
                      }}
                    >
                      <div className="vse-card__top">
                        <span className="vse-key">{is.key}</span>
                        <button
                          className="vse-more"
                          aria-label={`Actions for ${is.key}`}
                          aria-haspopup="menu"
                          onClick={(e) => {
                            const r = e.currentTarget.getBoundingClientRect();
                            openMenu(is.key, r.left, r.bottom + 4);
                          }}
                        >
                          <Icon name="more-h" size={14} stroke={2.4} />
                        </button>
                      </div>
                      <div className="vse-card__title">{is.title}</div>
                      <div className="vse-card__foot">
                        <span className="vse-label">{is.labels[0]}</span>
                        <Avatar id={is.assignee} size={18} />
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
      {menu && (
        <div className="vse-menu" role="menu" style={{ left: menu.x, top: menu.y }}>
          {COLS.map((c) => (
            <button
              key={c}
              role="menuitem"
              className="vse-menu__item"
              onClick={() => {
                move(menu.key, c);
                setMenu(null);
              }}
            >
              <Icon name="arrow-right" size={13} /> Move to {c}
            </button>
          ))}
          <div className="vse-menu__sep" />
          <button role="menuitem" className="vse-menu__item" onClick={() => setMenu(null)}>
            <Icon name="copy" size={13} /> Copy link
          </button>
        </div>
      )}
      {dropped && !drag && (
        <Note tone={variant}>
          {variant === "bad"
            ? "While dragging, the card looked exactly like the ones resting. Nothing said it was lifted."
            : "The dragged card lifted: deeper shadow, slight tilt, 2% larger. Rest, hover, drag, menu each sit on their own level."}
        </Note>
      )}
    </div>
  );
}

export function Bad() {
  return <Board variant="bad" />;
}
export function Good() {
  return <Board variant="good" />;
}

export const meta: DemoModule["meta"] = {
  hint: "Hover a card, drag it to another column, then right-click a card to open its menu.",
  height: 460,
};
