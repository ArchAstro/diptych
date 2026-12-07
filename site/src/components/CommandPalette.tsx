import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CATEGORIES, PLATFORM_LABEL, PRINCIPLES, RESEARCH_DOCS, SCENARIOS, categoryOf } from "../lib/data";
import { guideUrl, libraryUrl, patternUrl, principleUrl, topicUrl } from "../lib/routes";
import { score } from "../lib/search";
import "./CommandPalette.css";

type Kind = "Patterns" | "Principles" | "Guides" | "Pages";
interface Item {
  kind: Kind;
  label: string;
  detail: string;
  to: string;
  haystack: string;
}
const KINDS: Kind[] = ["Patterns", "Principles", "Guides", "Pages"];
/** Most results a group shows, so one kind cannot push the others out of the list. */
const CAP: Record<Kind, number> = { Patterns: 8, Principles: 6, Guides: 5, Pages: 6 };

const PAGES: Item[] = [
  { kind: "Pages", label: "Library", detail: `All ${SCENARIOS.length} patterns`, to: libraryUrl(), haystack: "library patterns index browse all" },
  { kind: "Pages", label: "Guides", detail: `${RESEARCH_DOCS.length} long-form guides`, to: "/guides", haystack: "guides research reading notes" },
  { kind: "Pages", label: "Skills", detail: "Install for coding agents", to: "/skills", haystack: "skills install agent npx claude" },
  { kind: "Pages", label: "Principles", detail: `${PRINCIPLES.length} principles, in the Library`, to: libraryUrl({ lens: "principle" }), haystack: "principles laws heuristics" },
  { kind: "Pages", label: "Home", detail: "What Diptych is", to: "/", haystack: "home start about" },
];

const ITEMS: Item[] = [
  ...SCENARIOS.map((s) => ({
    kind: "Patterns" as const,
    label: s.title,
    detail: `${categoryOf(s.category)?.name ?? s.category} · ${PLATFORM_LABEL[s.platform] ?? s.platform}`,
    to: patternUrl(s.id),
    haystack: `${s.title} ${s.problem} ${s.bad.title} ${s.good.title} ${s.category} ${s.platform}`,
  })),
  ...PRINCIPLES.map((p) => ({ kind: "Principles" as const, label: p.name, detail: p.summary, to: principleUrl(p.id), haystack: `${p.name} ${p.summary}` })),
  ...RESEARCH_DOCS.map((d) => ({ kind: "Guides" as const, label: d.title, detail: `Guide ${d.number}`, to: guideUrl(d.slug), haystack: d.title })),
  ...PAGES,
  ...CATEGORIES.map((c) => ({ kind: "Pages" as const, label: c.name, detail: `Topic · ${c.blurb}`, to: topicUrl(c.slug), haystack: `${c.name} ${c.blurb} topic` })),
];

/** Groups in display order (best match first when searching), each with its rows. */
function search(q: string): { kind: Kind; items: Item[] }[] {
  if (!q.trim()) {
    return [
      { kind: "Pages", items: PAGES.slice(0, 4) },
      { kind: "Patterns", items: ITEMS.filter((i) => i.kind === "Patterns").slice(0, 24) },
    ];
  }
  const needle = q.trim().toLowerCase();
  const slug = needle.split(" ").filter(Boolean).join("-");
  // Title match counts most; a hit in the id or body text is a flat bonus. Where a word sits in a long
  // text says nothing about relevance, and fuzzy-matching long text matches nearly everything.
  const scored = ITEMS.map((i) => ({ i, s: score(q, i.label) * 2 + (i.to.toLowerCase().includes(slug) ? 60 : 0) + (i.haystack.toLowerCase().includes(needle) ? 40 : 0) })).filter((r) => r.s > 0).sort((a, b) => b.s - a.s);
  return KINDS.map((kind) => {
    const rows = scored.filter((r) => r.i.kind === kind).slice(0, CAP[kind]);
    return { kind, items: rows.map((r) => r.i), best: rows[0]?.s ?? 0 };
  })
    .filter((g) => g.items.length > 0)
    .sort((a, b) => b.best - a.best);
}

export function CommandPalette({ onClose }: { onClose: () => void }) {
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const nav = useNavigate();
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const restore = useRef<HTMLElement | null>(document.activeElement as HTMLElement);
  const navigating = useRef(false);
  const ignoreMouse = useRef(false);

  const groups = useMemo(() => search(q), [q]);
  const results = useMemo(() => groups.flatMap((g) => g.items), [groups]);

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
            placeholder="Search patterns, principles, guides"
            aria-label="Search patterns, principles and guides"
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
            : `${results.length} ${results.length === 1 ? "result" : "results"}: ${groups.map((g) => `${g.items.length} ${g.kind.toLowerCase()}`).join(", ")}`}
        </p>
        {results.length === 0 ? (
          <div className="cp__empty">
            No matches for “{q}”. Try a broader word like <em>menu</em>, <em>table</em> or <em>dialog</em>.
          </div>
        ) : (
          <div
            className="cp__list"
            id="cp-list"
            role="listbox"
            aria-label="Search results"
            ref={listRef}
            onPointerMove={() => { ignoreMouse.current = false; }}
          >
            {groups.map((g) => {
              const start = results.indexOf(g.items[0]);
              return (
                <div key={g.kind} role="group" aria-labelledby={`cp-g-${g.kind}`} className="cp__group">
                  <div id={`cp-g-${g.kind}`} className="label cp__group-name" role="presentation">{g.kind}</div>
                  {g.items.map((r, k) => {
                    const idx = start + k;
                    return (
                      <div
                        key={r.to}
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
                          <span className="cp__label">{r.label}</span>
                          <span className="cp__detail">{r.detail}</span>
                        </Link>
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        )}
        <div className="cp__foot">
          <span><span className="kbd">↑</span><span className="kbd">↓</span> move</span>
          <span><span className="kbd">↵</span> open</span>
        </div>
      </div>
    </div>
  );
}
