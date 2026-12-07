import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigationType, useSearchParams } from "react-router-dom";
import { CATEGORIES, PLATFORM_LABEL, PRINCIPLES, PRINCIPLE_BY_ID, SCENARIOS, categoryOf } from "../lib/data";
import type { Principle, Scenario } from "../lib/types";
import { libraryUrl, patternUrl } from "../lib/routes";
import "./LibraryPage.css";

const LENSES = [
  { id: "topic", label: "Topic" },
  { id: "platform", label: "Platform" },
  { id: "principle", label: "Principle" },
] as const;
type Lens = (typeof LENSES)[number]["id"];
const PLATFORM_ORDER = ["desktop", "mobile-web", "ios", "android", "all"];

const HAY = new Map(
  SCENARIOS.map((s) => [
    s.id,
    `${s.title} ${s.problem} ${s.bad.title} ${s.good.title} ${categoryOf(s.category)?.name ?? ""} ${s.id} ${s.approaches.map((a) => a.name).join(" ")}`.toLowerCase(),
  ]),
);
const BY_PRINCIPLE = new Map<string, Scenario[]>();
for (const s of SCENARIOS) for (const id of s.principles) BY_PRINCIPLE.set(id, [...(BY_PRINCIPLE.get(id) ?? []), s]);

function PatternRow({ s, showTopic }: { s: Scenario; showTopic: boolean }) {
  return (
    <li className="lib-row">
      <Link to={patternUrl(s.id)} className="lib-row__link">
        <span className="lib-row__title">{s.title}</span>
        <span className="lib-row__pair">
          <span className="lib-row__bad"><span aria-hidden="true">✕</span><span className="visually-hidden">Don’t:</span> {s.bad.title}</span>
          <span className="lib-row__good"><span aria-hidden="true">✓</span><span className="visually-hidden">Do:</span> {s.good.title}</span>
        </span>
        <span className="lib-row__meta">{showTopic ? categoryOf(s.category)?.name : PLATFORM_LABEL[s.platform] ?? s.platform}</span>
      </Link>
    </li>
  );
}

function PrincipleGroup({ p, patterns, solo }: { p: Principle; patterns: Scenario[]; solo: boolean }) {
  return (
    <section className="lib-principle" data-principle={p.id} id={p.id} aria-labelledby={`pr-${p.id}`}>
      <div className="lib-principle__def">
        <h2 id={`pr-${p.id}`}>
          {solo ? p.name : <Link to={libraryUrl({ lens: "principle", principle: p.id })}>{p.name}</Link>}
        </h2>
        <p>{p.summary}</p>
        {p.source && (
          <a className="lib-principle__src" href={p.source.url} target="_blank" rel="noreferrer">
            {p.source.title}<span className="visually-hidden"> (opens in new tab)</span>
          </a>
        )}
      </div>
      {patterns.length > 0 ? (
        <ul className="lib-principle__patterns">
          {patterns.map((s) => (
            <li key={s.id}><Link to={patternUrl(s.id)}>{s.title}</Link></li>
          ))}
        </ul>
      ) : (
        <p className="lib-principle__none">No pattern demonstrates this one yet.</p>
      )}
    </section>
  );
}

export function LibraryPage() {
  const [params, setParams] = useSearchParams();
  const lensParam = params.get("lens");
  const lens: Lens = lensParam === "platform" || lensParam === "principle" ? lensParam : "topic";
  const q = params.get("q") ?? "";
  const topic = params.get("topic") ?? "";
  const platform = params.get("platform") ?? "";
  const principle = params.get("principle") ?? "";

  // The box owns its text: the URL follows it. Reading the value back from the URL on every key
  // lets a render that still has the previous ?q= overwrite letters typed since.
  const [text, setText] = useState(q);
  const navType = useNavigationType();
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    // While typing, the box leads. Back and Forward (POP) always win, even with the cursor in the box.
    if (navType === "POP" || document.activeElement !== inputRef.current) setText(q);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);
  /** Clear filters removes itself from the page: put focus in the filter box, not nowhere. */
  const afterClear = () => { setText(""); inputRef.current?.focus({ preventScroll: true }); };

  const set = (patch: Record<string, string>) => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(patch)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    if (next.get("lens") === "topic") next.delete("lens");
    setParams(next, { replace: true, preventScrollReset: true });
  };

  useEffect(() => {
    document.title = "Library — Diptych";
    return () => { document.title = "Diptych — a field guide to interface design"; };
  }, []);

  const tokens = useMemo(() => q.trim().toLowerCase().split(/\s+/).filter(Boolean), [q]);
  const patterns = useMemo(
    () =>
      SCENARIOS.filter((s) => {
        if (topic && s.category !== topic) return false;
        if (platform && s.platform !== platform && s.platform !== "all") return false;
        const hay = HAY.get(s.id) ?? "";
        return tokens.every((t) => hay.includes(t));
      }),
    [topic, platform, tokens],
  );
  const shown = useMemo(() => new Set(patterns.map((s) => s.id)), [patterns]);

  const principles = useMemo(() => {
    if (lens !== "principle") return [];
    const narrowed = Boolean(topic || platform);
    return PRINCIPLES.filter((p) => {
      if (principle) return p.id === principle;
      const mine = (BY_PRINCIPLE.get(p.id) ?? []).filter((s) => shown.has(s.id));
      if (narrowed && mine.length === 0) return false;
      if (!tokens.length) return true;
      const own = `${p.name} ${p.summary}`.toLowerCase();
      return tokens.every((t) => own.includes(t)) || mine.length > 0;
    });
  }, [lens, principle, topic, platform, tokens, shown]);

  const groups = useMemo(() => {
    if (lens === "topic") {
      return CATEGORIES.map((c) => ({ key: c.slug, index: c.index, name: c.name, blurb: c.blurb, items: patterns.filter((s) => s.category === c.slug) })).filter((g) => g.items.length);
    }
    if (lens === "platform") {
      return PLATFORM_ORDER.map((pl) => ({ key: pl, index: "", name: PLATFORM_LABEL[pl] ?? pl, blurb: "", items: patterns.filter((s) => s.platform === pl) })).filter((g) => g.items.length);
    }
    return [];
  }, [lens, patterns]);

  const filtered = Boolean(q || topic || platform || principle);
  const count = lens === "principle" ? principles.length : patterns.length;
  const noun = lens === "principle" ? (count === 1 ? "principle" : "principles") : count === 1 ? "pattern" : "patterns";
  const total = lens === "principle" ? PRINCIPLES.length : SCENARIOS.length;
  const soloPrinciple = principle ? PRINCIPLE_BY_ID.get(principle) : undefined;

  return (
    <div className="lib">
      <header className="lib__head">
        <h1>Library</h1>
        <p className="lib__count num" role="status" aria-live="polite">
          {filtered ? `${count} of ${total} ${lens === "principle" ? "principles" : "patterns"}` : `${count} ${noun}`}
        </p>
      </header>

      <div className="lib__bar">
        <label className="lib__search">
          <span className="visually-hidden">Filter the library</span>
          <svg aria-hidden="true" width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M9 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12Zm8 2-3.8-3.8" /></svg>
          <input
            type="search"
            ref={inputRef}
            value={text}
            onChange={(e) => { setText(e.target.value); set({ q: e.target.value, principle: "" }); }}
            placeholder={lens === "principle" ? "Filter principles" : "Filter patterns"}
            enterKeyHint="search"
            autoComplete="off"
            spellCheck={false}
          />
        </label>
        <div className="lib__lens" role="group" aria-label="Group by">
          <span className="label" aria-hidden="true">Group by</span>
          {LENSES.map((l) => (
            <button key={l.id} type="button" aria-pressed={lens === l.id} onClick={() => set({ lens: l.id, principle: "" })}>{l.label}</button>
          ))}
        </div>
        <label className="lib__select">
          <span className="visually-hidden">Topic</span>
          <select value={topic} onChange={(e) => set({ topic: e.target.value })}>
            <option value="">All topics</option>
            {CATEGORIES.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
          </select>
        </label>
        <label className="lib__select">
          <span className="visually-hidden">Platform</span>
          <select value={platform} onChange={(e) => set({ platform: e.target.value })}>
            <option value="">Any platform</option>
            {PLATFORM_ORDER.filter((p) => p !== "all").map((p) => <option key={p} value={p}>{PLATFORM_LABEL[p]}</option>)}
          </select>
        </label>
        {filtered && <Link className="ctl lib__clear" to={libraryUrl({ lens: lens === "topic" ? undefined : lens })} replace onClick={afterClear}>Clear filters</Link>}
      </div>

      {principle && !soloPrinciple && (
        <p className="lib__empty">There is no principle called “{principle}”. <Link to={libraryUrl({ lens: "principle" })}>See all {PRINCIPLES.length} principles</Link>.</p>
      )}

      {count === 0 && !(principle && !soloPrinciple) && (
        <div className="lib__empty">
          <p>Nothing matches {q ? <>“{q}”</> : "these filters"}{topic ? <> in {categoryOf(topic)?.name ?? topic}</> : null}{platform ? <> on {PLATFORM_LABEL[platform] ?? platform}</> : null}.</p>
          <p className="lib__empty-actions">
            <Link className="ctl" to={libraryUrl({ lens: lens === "topic" ? undefined : lens })} replace onClick={afterClear}>Clear filters</Link>
            {lens !== "principle" && q && <Link className="ctl" to={libraryUrl({ lens: "principle", q })} replace>Look for “{q}” in principles</Link>}
          </p>
        </div>
      )}

      {groups.map((g) => (
        <section key={g.key} className="lib-group" aria-labelledby={`g-${g.key}`}>
          <header className="lib-group__head">
            <h2 id={`g-${g.key}`}>
              {g.index && <span className="num">{g.index}</span>}
              {g.name}
              <span className="num lib-group__n">{g.items.length}</span>
            </h2>
            {g.blurb && <p>{g.blurb}</p>}
          </header>
          <ul className="lib-rows">
            {g.items.map((s) => <PatternRow key={s.id} s={s} showTopic={lens === "platform"} />)}
          </ul>
        </section>
      ))}

      {lens === "principle" && principles.length > 0 && (
        <div className="lib-principles">
          {principles.map((p) => (
            <PrincipleGroup key={p.id} p={p} solo={Boolean(principle)} patterns={(BY_PRINCIPLE.get(p.id) ?? []).filter((s) => principle || shown.has(s.id))} />
          ))}
        </div>
      )}
    </div>
  );
}
