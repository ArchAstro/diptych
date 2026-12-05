import { useRef, useState, type ReactNode } from "react";
import "./sys-docs-usage-guidance.css";
import { Icon } from "../kit/Icon";
import type { DemoModule } from "../registry";

const NAV = ["Avatar", "Badge", "Button", "Card", "Checkbox", "Dialog", "Link", "Menu", "Tabs"];

function Shell({ search, children, nav }: { search: ReactNode; children: ReactNode; nav?: (n: string) => ReactNode }) {
  return (
    <div className="sysdoc-root">
      <header className="sysdoc-top">
        <span className="sysdoc-brand">
          <i aria-hidden /> Relay UI <span>docs</span>
        </span>
        {search}
      </header>
      <div className="sysdoc-cols">
        <nav className="sysdoc-nav" aria-label="Components">
          <div className="sysdoc-navh">Components</div>
          {NAV.map((n) => (
            <a key={n} href="#c" onClick={(e) => e.preventDefault()} className={`sysdoc-navi ${n === "Button" ? "is-on" : ""}`} aria-current={n === "Button" ? "page" : undefined}>
              {n}
              {nav?.(n)}
            </a>
          ))}
        </nav>
        {children}
      </div>
    </div>
  );
}

function SearchBox({ q, setQ, results }: { q: string; setQ: (v: string) => void; results: ReactNode }) {
  return (
    <div className="sysdoc-search">
      <Icon name="search" size={14} />
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search docs…" aria-label="Search docs" />
      {q.trim() && <div className="sysdoc-results dk-menu">{results}</div>}
    </div>
  );
}

/* ─────────────── Bad ─────────────── */
const BAD_PROPS: [string, string, string][] = [
  ["variant", "string", ""],
  ["size", "string", ""],
  ["color", "string", '"blue"'],
  ["kind", "string", ""],
  ["type", "string", '"button"'],
  ["href", "string", ""],
  ["target", "string", ""],
  ["icon", "any", ""],
  ["iconPosition", "string", ""],
  ["loading", "boolean", "false"],
  ["disabled", "boolean", "false"],
  ["block", "boolean", "false"],
  ["rounded", "boolean", "false"],
  ["compact", "boolean", "false"],
  ["outline", "boolean", "false"],
  ["ghost", "boolean", "false"],
  ["onClick", "function", ""],
  ["className", "string", ""],
  ["style", "object", ""],
  ["legacy", "boolean", "true"],
];

export function Bad() {
  const [q, setQ] = useState("");
  const hits = BAD_PROPS.filter(([n]) => q.trim().length > 1 && n.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <Shell
      search={
        <SearchBox
          q={q}
          setQ={setQ}
          results={
            hits.length ? (
              hits.map(([n]) => (
                <div key={n} className="dk-menu__item">
                  <code className="sysdoc-code">{n}</code> <span className="sysdoc-faint">Button prop</span>
                </div>
              ))
            ) : (
              <div className="sysdoc-empty">No results for “{q}”</div>
            )
          }
        />
      }
    >
      <main className="sysdoc-main">
        <h1 className="sysdoc-h1">Button</h1>
        <pre className="sysdoc-pre">import {"{ Button }"} from "@relay/ui";</pre>
        <h2 className="sysdoc-h2">Props</h2>
        <table className="sysdoc-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Type</th>
              <th>Default</th>
              <th>Description</th>
            </tr>
          </thead>
          <tbody>
            {BAD_PROPS.map(([n, t, d]) => (
              <tr key={n}>
                <td>
                  <code>{n}</code>
                </td>
                <td>
                  <code className="sysdoc-type">{t}</code>
                </td>
                <td>
                  <code>{d}</code>
                </td>
                <td className="sysdoc-faint">{n === "legacy" ? "Do not use" : ""}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </main>
    </Shell>
  );
}

/* ─────────────── Good ─────────────── */
const SECTIONS = [
  { id: "usage", label: "Usage" },
  { id: "dodont", label: "Do / Don't" },
  { id: "anatomy", label: "Anatomy" },
  { id: "states", label: "States" },
  { id: "content", label: "Content" },
  { id: "a11y", label: "Accessibility" },
  { id: "props", label: "Props" },
];
const INDEX = [
  { k: "link vs button navigation href view invoice open page", title: "When not to use", sub: "For navigation, use Link", id: "usage" },
  { k: "link vs button do dont view invoice", title: "Do / Don't: “View invoice”", sub: "Navigates, so it's a Link", id: "dodont" },
  { k: "label copy text case words verb", title: "Content rules", sub: "Verb first, sentence case, ≤ 3 words", id: "content" },
  { k: "keyboard focus enter space a11y accessibility", title: "Keyboard", sub: "Enter and Space activate", id: "a11y" },
  { k: "ghost outline solid variant states disabled", title: "Variants × states", sub: "solid · outline · ghost", id: "states" },
  { k: "props api variant size tone", title: "Props", sub: "variant, tone, size, iconStart…", id: "props" },
];

function Btn({ v = "solid", children, state }: { v?: "solid" | "outline" | "ghost"; children: ReactNode; state?: string }) {
  return (
    <button className="sysdoc-btn" data-v={v} data-state={state} disabled={state === "disabled"} tabIndex={state ? -1 : undefined}>
      {children}
    </button>
  );
}

export function Good() {
  const [q, setQ] = useState("");
  const [tab, setTab] = useState<"preview" | "code">("preview");
  const [flash, setFlash] = useState<string | null>(null);
  const mainRef = useRef<HTMLElement>(null);
  const words = q.toLowerCase().split(/\s+/).filter((w) => w && w !== "vs");
  const hits = INDEX.filter((e) => words.length && words.every((w) => e.k.includes(w) || e.title.toLowerCase().includes(w)));
  const go = (id: string) => {
    const main = mainRef.current;
    const el = main?.querySelector<HTMLElement>(`[data-sec="${id}"]`);
    if (main && el) main.scrollTo({ top: el.offsetTop - 8, behavior: "smooth" });
    setQ("");
    setFlash(id);
    window.setTimeout(() => setFlash(null), 1400);
  };
  const sec = (id: string) => ({ "data-sec": id, className: `sysdoc-sec ${flash === id ? "is-flash" : ""}` });

  return (
    <Shell
      nav={(n) => (n === "Link" ? <span className="sysdoc-navtag">nav</span> : n === "Dialog" ? <span className="sysdoc-navtag sysdoc-navtag--beta">beta</span> : null)}
      search={
        <SearchBox
          q={q}
          setQ={setQ}
          results={
            hits.length ? (
              hits.map((h) => (
                <button key={h.title} className="dk-menu__item sysdoc-hit" onClick={() => go(h.id)}>
                  <span>
                    {h.title}
                    <span className="sysdoc-faint"> · Button</span>
                  </span>
                  <span className="sysdoc-hitsub">{h.sub}</span>
                </button>
              ))
            ) : (
              <div className="sysdoc-empty">No matches. Try “link vs button”.</div>
            )
          }
        />
      }
    >
      <main className="sysdoc-main" ref={mainRef}>
        <div className="sysdoc-titlerow">
          <h1 className="sysdoc-h1">Button</h1>
          <span className="sysdoc-stable">
            <i /> Stable
          </span>
          <span className="sysdoc-faint">v4.2 · @relay/ui</span>
        </div>
        <p className="sysdoc-lede">Triggers an action on the current page: save, create, delete, submit.</p>
        <div className="sysdoc-toc">
          {SECTIONS.map((s) => (
            <button key={s.id} onClick={() => go(s.id)}>
              {s.label}
            </button>
          ))}
        </div>

        <div className="sysdoc-example">
          <div className="sysdoc-tabs" role="tablist">
            <button role="tab" aria-selected={tab === "preview"} onClick={() => setTab("preview")}>
              Preview
            </button>
            <button role="tab" aria-selected={tab === "code"} onClick={() => setTab("code")}>
              Code
            </button>
          </div>
          {tab === "preview" ? (
            <div className="sysdoc-stage">
              <Btn v="outline">Cancel</Btn>
              <Btn>Save changes</Btn>
            </div>
          ) : (
            <pre className="sysdoc-pre sysdoc-pre--in">{`<Button variant="outline">Cancel</Button>\n<Button>Save changes</Button>`}</pre>
          )}
        </div>

        <section {...sec("usage")}>
          <h2 className="sysdoc-h2">Usage</h2>
          <div className="sysdoc-2col">
            <div className="sysdoc-when sysdoc-when--yes">
              <b>When to use</b>
              <ul>
                <li>Commit or start an action here (Save, Create issue)</li>
                <li>One primary per view; others outline or ghost</li>
              </ul>
            </div>
            <div className="sysdoc-when sysdoc-when--no">
              <b>When not to use</b>
              <ul>
                <li>
                  For navigation (“View invoice”), use <a href="#link" onClick={(e) => e.preventDefault()}>Link →</a>
                </li>
                <li>For toggles, use Switch</li>
              </ul>
            </div>
          </div>
        </section>

        <section {...sec("dodont")}>
          <h2 className="sysdoc-h2">Do / Don't</h2>
          <div className="sysdoc-2col">
            <figure className="sysdoc-dd sysdoc-dd--do">
              <div className="sysdoc-ddstage">
                INV-0042 · $1,200 <a className="sysdoc-link" href="#v" onClick={(e) => e.preventDefault()}>View invoice</a>
              </div>
              <figcaption>
                <b>Do</b> use Link when it opens a page.
              </figcaption>
            </figure>
            <figure className="sysdoc-dd sysdoc-dd--dont">
              <div className="sysdoc-ddstage">
                INV-0042 · $1,200 <Btn>View invoice</Btn>
              </div>
              <figcaption>
                <b>Don't</b> dress navigation as an action.
              </figcaption>
            </figure>
          </div>
        </section>

        <section {...sec("anatomy")}>
          <h2 className="sysdoc-h2">Anatomy</h2>
          <div className="sysdoc-anat">
            <span className="sysdoc-anatbtn">
              <Btn>
                <Icon name="plus" size={14} stroke={2} /> Create issue
              </Btn>
              <i className="sysdoc-pin" style={{ left: -8, top: -8 }}>1</i>
              <i className="sysdoc-pin" style={{ left: 12, bottom: -10 }}>2</i>
              <i className="sysdoc-pin" style={{ right: 20, top: -10 }}>3</i>
            </span>
            <ol>
              <li>Container · <code>size</code>, <code>variant</code></li>
              <li>
                Icon slot · <code>iconStart</code>
              </li>
              <li>
                Label · <code>children</code>
              </li>
            </ol>
          </div>
        </section>

        <section {...sec("states")}>
          <h2 className="sysdoc-h2">Variants × states</h2>
          <div className="sysdoc-matrix">
            <span />
            {["rest", "hover", "focus", "disabled"].map((s) => (
              <span key={s} className="sysdoc-mh">{s}</span>
            ))}
            {(["solid", "outline", "ghost"] as const).map((v) => (
              <Row key={v} v={v} />
            ))}
          </div>
        </section>

        <section {...sec("content")}>
          <h2 className="sysdoc-h2">Content</h2>
          <p className="sysdoc-rule">Verb first, sentence case, ≤ 3 words.</p>
          <div className="sysdoc-copy">
            <span className="is-yes">✓ Save changes</span>
            <span className="is-yes">✓ Create issue</span>
            <span className="is-no">✕ Click Here To Save</span>
            <span className="is-no">✕ OK</span>
          </div>
        </section>

        <section {...sec("a11y")}>
          <h2 className="sysdoc-h2">Accessibility</h2>
          <table className="sysdoc-table sysdoc-table--kbd">
            <tbody>
              <tr>
                <td><kbd>Tab</kbd></td>
                <td>Moves focus to the button; visible 2px ring</td>
              </tr>
              <tr>
                <td><kbd>Enter</kbd> <kbd>Space</kbd></td>
                <td>Activates</td>
              </tr>
              <tr>
                <td>Icon-only</td>
                <td><code>aria-label</code> required (type-checked)</td>
              </tr>
            </tbody>
          </table>
        </section>

        <section {...sec("props")}>
          <h2 className="sysdoc-h2">Props</h2>
          <table className="sysdoc-table">
            <tbody>
              {[
                ["variant", '"solid" | "outline" | "ghost"', '"solid"'],
                ["tone", '"neutral" | "accent" | "danger"', '"accent"'],
                ["size", '"sm" | "md" | "lg"', '"md"'],
                ["iconStart", "ReactElement", "—"],
                ["loading", "boolean", "false"],
              ].map(([n, t, d]) => (
                <tr key={n}>
                  <td><code>{n}</code></td>
                  <td><code className="sysdoc-type">{t}</code></td>
                  <td><code>{d}</code></td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </main>
    </Shell>
  );
}

function Row({ v }: { v: "solid" | "outline" | "ghost" }) {
  return (
    <>
      <span className="sysdoc-mh sysdoc-mh--row">{v}</span>
      {["rest", "hover", "focus", "disabled"].map((s) => (
        <span key={s}>
          <Btn v={v} state={s === "rest" ? undefined : s}>
            Save
          </Btn>
        </span>
      ))}
    </>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Search “link vs button” in both docs, then decide how “View invoice” should be built.",
  height: 540,
};
