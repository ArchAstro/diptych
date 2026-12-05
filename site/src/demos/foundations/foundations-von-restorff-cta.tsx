import "./foundations-von-restorff-cta.css";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { Icon } from "../kit/Icon";
import { Note, useToast } from "../kit/primitives";
import type { DemoModule } from "../registry";
import { Spinner } from "./fnd-shared";

type Action = "Share" | "Export" | "Publish" | "Duplicate" | "Move" | "Version history";
const DOC = "Q1 launch plan";

function Body({ copies }: { copies: number }) {
  return (
    <div className="vr-body">
      <div className="vr-h">{DOC}</div>
      {[92, 100, 86, 97, 60].map((w, i) => (
        <div key={i} className="vr-line" style={{ width: `${w}%` }} />
      ))}
      <div style={{ height: 10 }} />
      {[100, 78, 94, 40].map((w, i) => (
        <div key={i} className="vr-line" style={{ width: `${w}%` }} />
      ))}
      {copies > 0 && (
        <div className="vr-copies">
          {Array.from({ length: copies }, (_, i) => (
            <span className="vr-copy" key={i}>
              <Icon name="copy" size={13} /> Copy of {DOC} {i > 0 ? `(${i + 1})` : ""} created in Drafts
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

function useDocActions() {
  const toast = useToast(4200);
  const [copies, setCopies] = useState(0);
  const [pub, setPub] = useState<"idle" | "busy" | "done">("idle");
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const run = (a: Action) => {
    switch (a) {
      case "Publish":
        if (pub !== "idle") return;
        setPub("busy");
        timer.current = window.setTimeout(() => {
          setPub("done");
          toast.show(
            <>
              <Icon name="globe" size={15} /> <span>Published to relay.app/halcyon/q1-launch</span>
              <button className="vr-toast-link" onClick={() => toast.hide()}>Copy link</button>
            </>,
          );
        }, 900);
        return;
      case "Duplicate":
        setCopies((c) => c + 1);
        toast.show(<span>Duplicated “{DOC}”</span>);
        return;
      case "Export":
        toast.show(<span>Exporting “{DOC}.pdf”…</span>);
        return;
      case "Share":
        toast.show(<span>Share dialog would open</span>);
        return;
      case "Move":
        toast.show(<span>Move to… folder picker would open</span>);
        return;
      case "Version history":
        toast.show(<span>Version history would open</span>);
        return;
    }
  };
  return { run, copies, pub, toast };
}

function Title({ published }: { published: boolean }) {
  return (
    <div className="vr-title">
      <span className="vr-crumb">Atlas launch / Docs</span>
      <h3>
        {DOC}
        {published ? <span className="dk-badge dk-badge--success">Published</span> : <span className="dk-badge">Draft</span>}
      </h3>
    </div>
  );
}

const LOUD: { a: Action; color: string }[] = [
  { a: "Share", color: "#2f6fed" },
  { a: "Export", color: "#1f9d55" },
  { a: "Publish", color: "#7c3aed" },
  { a: "Duplicate", color: "#ea7a12" },
  { a: "Move", color: "#0e9aa7" },
  { a: "Version history", color: "#d6336c" },
];

export function Bad() {
  const { run, copies, pub, toast } = useDocActions();
  const [misses, setMisses] = useState<Action[]>([]);
  return (
    <div className="vr-root">
      <div className="vr-head">
        <Title published={pub === "done"} />
        <div className="vr-tools">
          {LOUD.map(({ a, color }) => (
            <button
              key={a}
              className="vr-loud"
              style={{ background: color }}
              onClick={() => {
                if (a !== "Publish" && pub !== "done") setMisses((m) => [...m, a]);
                run(a);
              }}
            >
              {a === "Publish" && pub === "busy" ? "Publishing…" : a === "Publish" && pub === "done" ? "Published" : a}
            </button>
          ))}
        </div>
      </div>
      <Body copies={copies} />
      {misses.length > 0 && pub !== "done" && (
        <Note tone="bad">
          Clicked {misses[misses.length - 1]}. Six bright, equal buttons: none stands out, so the eye has no first place to land.
        </Note>
      )}
      {toast.node}
    </div>
  );
}

const OVERFLOW: { a: Action; icon: string }[] = [
  { a: "Export", icon: "download" },
  { a: "Duplicate", icon: "copy" },
  { a: "Move", icon: "folder" },
  { a: "Version history", icon: "clock" },
];

export function Good() {
  const { run, copies, pub, toast } = useDocActions();
  const [open, setOpen] = useState(false);
  const [cursor, setCursor] = useState(0);
  const moreRef = useRef<HTMLButtonElement>(null);
  const wrap = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const h = (e: PointerEvent) => {
      if (wrap.current && !wrap.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", h);
    return () => document.removeEventListener("pointerdown", h);
  }, [open]);

  useEffect(() => {
    if (open) wrap.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]')[cursor]?.focus();
  }, [open, cursor]);

  const onMenuKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowDown") { setCursor((c) => (c + 1) % OVERFLOW.length); e.preventDefault(); }
    else if (e.key === "ArrowUp") { setCursor((c) => (c - 1 + OVERFLOW.length) % OVERFLOW.length); e.preventDefault(); }
    else if (e.key === "Escape") { setOpen(false); moreRef.current?.focus(); e.preventDefault(); }
  };

  return (
    <div className="vr-root">
      <div className="vr-head">
        <Title published={pub === "done"} />
        <div className="vr-tools" ref={wrap}>
          <button
            ref={moreRef}
            className="dk-btn dk-btn--ghost dk-btn--icon"
            aria-label="More actions"
            aria-haspopup="menu"
            aria-expanded={open}
            onClick={() => { setCursor(0); setOpen((o) => !o); }}
          >
            <Icon name="more-h" size={18} />
          </button>
          {open && (
            <div className="dk-menu vr-more-menu" role="menu" aria-label="More actions" onKeyDown={onMenuKey}>
              {OVERFLOW.map(({ a, icon }, i) => (
                <button
                  key={a}
                  role="menuitem"
                  className="dk-menu__item"
                  tabIndex={i === cursor ? 0 : -1}
                  data-active={i === cursor}
                  onMouseEnter={() => setCursor(i)}
                  onClick={() => { setOpen(false); run(a); }}
                >
                  <Icon name={icon} size={15} /> {a}
                </button>
              ))}
            </div>
          )}
          <button className="dk-btn" onClick={() => run("Share")}>
            <Icon name="users" size={15} /> Share
          </button>
          <button
            className="dk-btn dk-btn--primary vr-publish"
            data-state={pub}
            disabled={pub === "busy"}
            aria-busy={pub === "busy"}
            onClick={() => run("Publish")}
          >
            {pub === "busy" ? (<><Spinner size={13} /> Publishing</>) : pub === "done" ? (<><Icon name="check" size={14} stroke={2.2} /> Published</>) : "Publish"}
          </button>
        </div>
      </div>
      <Body copies={copies} />
      {pub === "done" && <Note tone="good">One filled button, at the end of the scan path. You found it without reading the others.</Note>}
      {toast.node}
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  height: 400,
  hint: "Publish this doc. Notice where your eye lands first.",
};
