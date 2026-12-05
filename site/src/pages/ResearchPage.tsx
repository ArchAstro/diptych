import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { marked } from "marked";
import { RESEARCH_DOCS, loadResearchBody } from "../lib/data";
import { NotFound } from "./NotFound";
import "./ResearchPage.css";

function decode(t: string) {
  return t
    .replace(/<[^>]+>/g, "")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
}

function slugify(t: string) {
  return t.toLowerCase().replace(/<[^>]+>/g, "").replace(/[^\w]+/g, "-").replace(/^-|-$/g, "");
}


export function ResearchIndex() {
  useEffect(() => {
    document.title = "Research — Diptych";
    return () => { document.title = "Diptych — a field guide to interface design"; };
  }, []);

  return (
    <div className="page research">
      <header className="research__head">
        <p className="eyebrow rise">Primary notes</p>
        <h1 className="rise" style={{ ["--i" as string]: 1 }}>Research</h1>
        <p className="rise" style={{ ["--i" as string]: 2 }}>
          Everything this guide is built on: dense notes gathered from books, papers, design systems and practitioners,
          with sources linked inline. The patterns are the summary; this is the evidence.
        </p>
      </header>
      <ol className="rlist">
        {RESEARCH_DOCS.map((d, i) => {
          const words = d.words;
          return (
            <li key={d.slug} className="rise" style={{ ["--i" as string]: Math.min(i + 3, 6) }}>
              <Link to={`/research/${d.slug}`} className="rlist__item">
                <span className="rlist__n">{d.number}</span>
                <span className="rlist__title">{d.title}</span>
                <span className="rlist__meta">{Math.max(1, Math.round(words / 230))} min read · {words.toLocaleString()} words</span>
              </Link>
            </li>
          );
        })}
      </ol>
      {RESEARCH_DOCS.length === 0 && <p className="research__empty">Research notes are being written.</p>}
    </div>
  );
}

export function ResearchDocPage() {
  const { slug = "" } = useParams();
  const { hash } = useLocation();
  const doc = RESEARCH_DOCS.find((d) => d.slug === slug);
  const [active, setActive] = useState("");
  const [body, setBody] = useState<string | null>(null);
  const [err, setErr] = useState(false);

  const loadDoc = useCallback(() => {
    if (!doc) return;
    let live = true;
    setBody(null);
    setErr(false);
    loadResearchBody(doc.slug)
      .then((b) => { if (live) setBody(b); })
      .catch(() => { if (live) setErr(true); });
    return () => { live = false; };
  }, [doc]);

  useEffect(() => loadDoc(), [loadDoc]);

  const { html, toc } = useMemo(() => {
    if (!doc || body == null) return { html: "", toc: [] as { id: string; text: string; depth: number }[] };
    const toc: { id: string; text: string; depth: number }[] = [];
    const seen = new Map<string, number>();
    const renderer = new marked.Renderer();
    renderer.heading = function ({ tokens, depth }) {
      const text = this.parser.parseInline(tokens);
      let id = slugify(text);
      const n = seen.get(id) ?? 0;
      seen.set(id, n + 1);
      if (n) id = `${id}-${n}`;
      if (depth === 2 || depth === 3) toc.push({ id, text: decode(text), depth });
      return `<h${depth} id="${id}" tabindex="-1">${text}</h${depth}>`;
    };
    renderer.link = function ({ href, title, tokens }) {
      const text = this.parser.parseInline(tokens);
      // cross-links between notes ("07-visual-design.md#color") → in-app routes preserving #anchor
      const local = href.match(/^(?:\.\/)?(\d+-[\w-]+)\.md(#.*)?$/);
      if (local) return `<a href="#/research/${local[1]}${local[2] ?? ""}">${text}</a>`;
      const ext = /^https?:/.test(href);
      return `<a href="${href}"${title ? ` title="${title}"` : ""}${ext ? ' target="_blank" rel="noreferrer"' : ""}>${text}${ext ? '<span class="visually-hidden"> (opens in new tab)</span>' : ""}</a>`;
    };
    const md = body.replace(/^#\s+.+\n/, "");
    const rawHtml = marked.parse(md, { renderer, gfm: true, async: false }) as string;
    // Wrap tables in a scrollable container so <table> keeps native table semantics
    const html = rawHtml.replace(/<table>/g, '<div class="prose__table-wrap"><table>').replace(/<\/table>/g, "</table></div>");
    return { html, toc };
  }, [doc, body]);

  useEffect(() => {
    if (!doc) return;
    document.title = `${doc.title} — Diptych research`;
    return () => { document.title = "Diptych — a field guide to interface design"; };
  }, [doc]);

  useEffect(() => {
    if (!doc || !html) return;
    if (hash) {
      const target = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (target) target.scrollIntoView();
    }
    const hs = Array.from(document.querySelectorAll(".prose h2, .prose h3"));
    const io = new IntersectionObserver(
      (entries) => {
        const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (vis[0]) setActive(vis[0].target.id);
      },
      { rootMargin: "-80px 0px -70% 0px" },
    );
    hs.forEach((h) => io.observe(h));
    return () => io.disconnect();
  }, [doc, html, hash]);

  if (!doc) return <NotFound />;
  const i = RESEARCH_DOCS.indexOf(doc);
  const prev = RESEARCH_DOCS[i - 1];
  const next = RESEARCH_DOCS[i + 1];
  const h2s = toc.filter((t) => t.depth === 2);

  const jumpTo = (id: string) => (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    const el = document.getElementById(id);
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
    el.focus({ preventScroll: true });
    history.replaceState(null, "", `#/research/${doc.slug}#${id}`);
  };

  return (
    <div className="page rdoc">
      <nav className="crumbs" aria-label="Breadcrumb">
        <Link to="/research">Research</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{doc.title}</span>
      </nav>
      <div className="rdoc__grid">
        <aside className="rdoc__toc" aria-label="On this page">
          <p className="eyebrow">On this page</p>
          <ul>
            {h2s.map((t) => (
              <li key={t.id}>
                <a href={`#/research/${doc.slug}#${t.id}`} aria-current={active === t.id ? "true" : undefined} onClick={jumpTo(t.id)}>
                  {t.text}
                </a>
              </li>
            ))}
          </ul>
        </aside>
        <article>
          <header className="rdoc__head">
            <span className="rdoc__n">{doc.number}</span>
            <h1>{doc.title}</h1>
            <p className="rdoc__meta">{doc.words.toLocaleString()} words · {Math.max(1, Math.round(doc.words / 230))} min read</p>
          </header>
          {h2s.length > 0 && (
            <details className="rdoc__mobile-toc">
              <summary className="eyebrow">On this page ({h2s.length} sections)</summary>
              <ul>
                {h2s.map((t) => (
                  <li key={t.id}>
                    <a href={`#/research/${doc.slug}#${t.id}`} onClick={jumpTo(t.id)}>{t.text}</a>
                  </li>
                ))}
              </ul>
            </details>
          )}
          {err ? (
            <div className="prose prose--error" role="alert">
              <p>Couldn’t load this research note. Check your connection and try again.</p>
              <button type="button" className="btn" onClick={loadDoc}>Retry</button>
            </div>
          ) : body == null ? (
            <div className="prose prose--loading" role="status" aria-busy="true">Loading note…</div>
          ) : (
            <div className="prose" dangerouslySetInnerHTML={{ __html: html }} />
          )}
          <nav className="catpage__pager" aria-label="Adjacent research notes">
            {prev ? (
              <Link to={`/research/${prev.slug}`} className="catpage__next">
                <span className="eyebrow">← Previous note · {prev.number}</span>
                <span className="catpage__next-name">{prev.title}</span>
              </Link>
            ) : (
              <Link to="/research" className="catpage__next">
                <span className="eyebrow">← All notes</span>
                <span className="catpage__next-name">Back to Research</span>
              </Link>
            )}
            {next ? (
              <Link to={`/research/${next.slug}`} className="catpage__next catpage__next--right">
                <span className="eyebrow">Next note · {next.number} →</span>
                <span className="catpage__next-name">{next.title}</span>
              </Link>
            ) : (
              <Link to="/research" className="catpage__next catpage__next--right">
                <span className="eyebrow">Done reading</span>
                <span className="catpage__next-name">Back to Research →</span>
              </Link>
            )}
          </nav>
        </article>
      </div>
    </div>
  );
}
