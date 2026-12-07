import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CATEGORIES, PLATFORM_LABEL, PRINCIPLES, RESEARCH_DOCS, SCENARIOS, categoryOf } from "../lib/data";
import { score } from "../lib/search";
import "./CommandPalette.css";

const IS_MAC = typeof navigator !== "undefined" && /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent);
const MOD_K = IS_MAC ? "⌘K" : "Ctrl K";

interface Item {
  kind: "Pattern" | "Principle" | "Research" | "Topic";
  label: string;
  detail: string;
  to: string;
  haystack: string;
}

const ITEMS: Item[] = [
  ...SCENARIOS.map((s) => ({
    kind: "Pattern" as const,
    label: s.title,
    detail: `${categoryOf(s.category)?.name ?? s.category} · ${PLATFORM_LABEL[s.platform] ?? s.platform}`,
    to: `/p/${s.id}`,
    haystack: `${s.title} ${s.problem} ${s.bad.title} ${s.good.title} ${s.category} ${s.platform}`,
  })),
  ...CATEGORIES.map((c) => ({ kind: "Topic" as const, label: c.name, detail: c.blurb, to: `/patterns/${c.slug}`, haystack: `${c.name} ${c.blurb}` })),
  ...PRINCIPLES.map((p) => ({ kind: "Principle" as const, label: p.name, detail: p.summary, to: `/principles#${p.id}`, haystack: `${p.name} ${p.summary}` })),
  ...RESEARCH_DOCS.map((d) => ({ kind: "Research" as const, label: d.title, detail: `Research note ${d.number}`, to: `/research/${d.slug}`, haystack: d.title })),
];

export function CommandPalette({ onClose }: { onClose: () => void }) {
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const nav = useNavigate();
  const listRef = useRef<HTMLUListElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const restore = useRef<HTMLElement | null>(document.activeElement as HTMLElement);
  const navigating = useRef(false);
  const ignoreMouse = useRef(false);

  const results = useMemo(() => {
    if (!q.trim()) return ITEMS.filter((i) => i.kind === "Pattern" || i.kind === "Topic").slice(0, 40);
    return ITEMS.map((i) => ({ i, s: score(q, i.label) * 2 + score(q, i.haystack) }))
      .filter((r) => r.s > 0)
      .sort((a, b) => b.s - a.s)
      .slice(0, 40)
      .map((r) => r.i);
  }, [q]);

  useEffect(() => setActive(0), [q]);
  useEffect(() => {
    listRef.current?.querySelector(`[data-idx="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active]);
  useEffect(() => {
    document.body.style.overflow = "hidden";
    const r = restore.current;
    // Focus here, not with autoFocus: an effect re-runs when React remounts (StrictMode), so the
    // cleanup's focus restore below can never leave the open palette without focus.
    inputRef.current?.focus();
    return () => {
      document.body.style.overflow = "";
      if (!navigating.current) r?.focus?.();
    };
  }, []);

  const go = (item?: Item) => {
    if (!item) return;
    navigating.current = true;
    onClose();
    nav(item.to);
  };

  return (
    <div className="cp-backdrop" onMouseDown={onClose}>
      <div
        className="cp"
        role="dialog"
        aria-modal="true"
        aria-label="Search"
        onMouseDown={(e) => e.stopPropagation()}
        onKeyDown={(e) => {
          if (e.key === "Escape") onClose();
          else if (e.key === "ArrowDown") {
            e.preventDefault();
            ignoreMouse.current = true;
            setActive((a) => Math.min(a + 1, Math.max(results.length - 1, 0)));
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            ignoreMouse.current = true;
            setActive((a) => Math.max(a - 1, 0));
          } else if (e.key === "Enter") {
            e.preventDefault();
            go(results[active]);
          } else if (e.key === "Tab") e.preventDefault();
        }}
      >
        <div className="cp__input">
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M9 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12Zm8 2-3.8-3.8" /></svg>
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search patterns, principles, research…"
            aria-label="Search patterns, principles, and research"
            role="combobox"
            aria-autocomplete="list"
            aria-expanded="true"
            aria-controls="cp-list"
            aria-activedescendant={results[active] ? `cp-${active}` : undefined}
          />
          <button type="button" className="cp__close" onClick={onClose} aria-label="Close search">
            <span className="kbd">esc</span>
          </button>
        </div>
        <p className="visually-hidden" role="status" aria-live="polite">
          {results.length === 0
            ? `No matches for ${q}`
            : `${results.length} ${results.length === 1 ? "result" : "results"} available`}
        </p>
        {results.length === 0 ? (
          <div className="cp__empty">
            No matches for “{q}”. Try a broader word like <em>menu</em>, <em>table</em> or <em>dialog</em>.
          </div>
        ) : (
          <ul
            className="cp__list"
            id="cp-list"
            role="listbox"
            aria-label="Search results"
            ref={listRef}
            onPointerMove={() => { ignoreMouse.current = false; }}
          >
            {results.map((r, idx) => (
              <li
                key={r.kind + r.to}
                id={`cp-${idx}`}
                data-idx={idx}
                role="option"
                aria-selected={idx === active}
                className="cp__item"
                onMouseEnter={() => { if (!ignoreMouse.current) setActive(idx); }}
              >
                <Link
                  to={r.to}
                  tabIndex={-1}
                  className="cp__link"
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                    navigating.current = true;
                    onClose();
                  }}
                >
                  <span className={`cp__kind cp__kind--${r.kind.toLowerCase()}`}>{r.kind}</span>
                  <span className="cp__label">{r.label}</span>
                  <span className="cp__detail">{r.detail}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
        <div className="cp__foot">
          <span><span className="kbd">↑</span><span className="kbd">↓</span> move</span>
          <span><span className="kbd">↵</span> open</span>
          <span><span className="kbd">/</span> or <span className="kbd">{MOD_K}</span> anywhere</span>
        </div>
      </div>
    </div>
  );
}
