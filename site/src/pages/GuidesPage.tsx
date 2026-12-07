import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { marked } from "marked";
import { RESEARCH_DOCS, loadResearchBody } from "../lib/data";
import { NotFound } from "./NotFound";
import "./GuidesPage.css";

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
    document.title = "Guides — Diptych";
    return () => { document.title = "Diptych — a field guide to interface design"; };
  }, []);

  return (
    <div className="guides">
      <header className="guides__head">
        <h1>Guides</h1>
        <p>
          The research the patterns are built on: {RESEARCH_DOCS.length} long-form guides gathered from books, papers,
          design systems and practitioners, with sources linked inline.
        </p>
      </header>
      <ol className="rlist">
        {RESEARCH_DOCS.map((d, i) => {
          const words = d.words;
          return (
            <li key={d.slug}>
              <Link to={`/guides/${d.slug}`} className="rlist__item">
                <span className="rlist__n">{d.number}</span>
                <span className="rlist__title">{d.title}</span>
                <span className="rlist__meta">{Math.max(1, Math.round(words / 230))} min</span>
              </Link>
            </li>
          );
        })}
      </ol>
      {RESEARCH_DOCS.length === 0 && <p className="guides__empty">Guides are being written.</p>}
    </div>
  );
}

export function ResearchDocPage() {
  const { slug = "" } = useParams();
  const navigate = useNavigate();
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
      if (local) return `<a href="#/guides/${local[1]}${local[2] ?? ""}">${text}</a>`;
      const ext = /^https?:/.test(href);
      return `<a href="${href}"${title ? ` title="${title}"` : ""}${ext ? ' target="_blank" rel="noreferrer"' : ""}>${text}${ext ? '<span class="visually-hidden"> (opens in new tab)</span>' : ""}</a>`;
    };
    const md = body.replace(/^#\s+.+\n/, "");
    const rawHtml = marked.parse(md, { renderer, gfm: true, async: false }) as string;
    // Wrap tables in a scrollable container so <table> keeps native table semantics
    const html = rawHtml.replace(/<table>/g, '<div class="prose__table-wrap" role="region" aria-label="Table, scrolls sideways" tabindex="0"><table>').replace(/<\/table>/g, "</table></div>");
    return { html, toc };
  }, [doc, body]);

  useEffect(() => {
    if (!doc) return;
    document.title = `${doc.title} — Diptych guides`;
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
    history.replaceState(null, "", `#/guides/${doc.slug}#${id}`);
  };

  return (
    <div className="rdoc">
      <div className="rdoc__grid">
        <aside className="rdoc__toc" aria-label="On this page">
          <p className="label">On this page</p>
          <ul>
            {h2s.map((t) => (
              <li key={t.id}>
                <a href={`#/guides/${doc.slug}#${t.id}`} aria-current={active === t.id ? "true" : undefined} onClick={jumpTo(t.id)}>
                  {t.text}
                </a>
              </li>
            ))}
          </ul>
        </aside>
        <article>
          <header className="rdoc__head">
            <p className="rdoc__id num"><Link to="/guides">Guides</Link> <span aria-hidden="true">/</span> {doc.number} <span aria-hidden="true">·</span> {Math.max(1, Math.round(doc.words / 230))} min read</p>
            <h1>{doc.title}</h1>
          </header>
          {h2s.length > 0 && (
            <details className="rdoc__mobile-toc">
              <summary className="label">On this page ({h2s.length} sections)</summary>
              <ul>
                {h2s.map((t) => (
                  <li key={t.id}>
                    <a href={`#/guides/${doc.slug}#${t.id}`} onClick={jumpTo(t.id)}>{t.text}</a>
                  </li>
                ))}
              </ul>
            </details>
          )}
          {err ? (
            <div className="prose prose--error" role="alert">
              <p>Couldn’t load this guide. Check your connection and try again.</p>
              <button type="button" className="btn" onClick={loadDoc}>Retry</button>
            </div>
          ) : body == null ? (
            <div className="prose prose--loading" role="status" aria-busy="true">Loading guide…</div>
          ) : (
            <div
              className="prose"
              // A link focused inside a wide table can sit past the edge of its scroll box: bring it fully into view.
              // Links between guides are plain anchors from the markdown: send them through the router, so the
              // new page gets its own history entry (scroll to top, focus on main, Back and Forward positions).
              onClick={(e) => {
                if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                const a = e.target instanceof Element ? e.target.closest("a") : null;
                const href = a?.getAttribute("href") ?? "";
                if (!a || a.target === "_blank" || !href.startsWith("#/")) return;
                e.preventDefault();
                navigate(href.slice(1));
              }}
              onFocus={(e) => { if (e.target instanceof HTMLElement && e.target.closest(".prose__table-wrap, pre")) e.target.scrollIntoView({ block: "nearest", inline: "nearest" }); }}
              dangerouslySetInnerHTML={{ __html: html }}
            />
          )}
          <nav className="gpager" aria-label="Adjacent guides">
            {prev ? (
              <Link to={`/guides/${prev.slug}`} className="gpager__link">
                <span className="label">Previous · {prev.number}</span>
                <span className="gpager__name">{prev.title}</span>
              </Link>
            ) : (
              <Link to="/guides" className="gpager__link">
                <span className="label">Index</span>
                <span className="gpager__name">All guides</span>
              </Link>
            )}
            {next ? (
              <Link to={`/guides/${next.slug}`} className="gpager__link gpager__fwd">
                <span className="label">Next · {next.number}</span>
                <span className="gpager__name">{next.title}</span>
              </Link>
            ) : (
              <Link to="/guides" className="gpager__link gpager__fwd">
                <span className="label">End</span>
                <span className="gpager__name">All guides</span>
              </Link>
            )}
          </nav>
        </article>
      </div>
    </div>
  );
}
