import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import "./onboard-dev-first-call.css";
import { Icon } from "../kit/Icon";
import { Note } from "../kit/primitives";
import type { DemoModule } from "../registry";

const KEY = "relay_test_demo_key_example_3f9a";
const MASKED = "relay_test_••••••••••••••••••3f9a";
const PROJECT = "proj_billing_v2";

function useLater() {
  const ids = useRef<number[]>([]);
  useEffect(() => () => ids.current.forEach((t) => window.clearTimeout(t)), []);
  return (fn: () => void, ms: number) => {
    ids.current.push(window.setTimeout(fn, ms));
  };
}

function copyText(s: string) {
  try {
    void navigator.clipboard?.writeText(s).catch(() => undefined);
  } catch {
    /* clipboard unavailable in this frame; the UI still confirms */
  }
}

function TopBar({ children }: { children?: ReactNode }) {
  return (
    <header className="obdev-top">
      <span className="obdev-logo" aria-hidden>R</span>
      <b>Relay</b>
      <span className="dk-badge">Developers</span>
      <span className="dk-grow" />
      {children}
    </header>
  );
}

/* ─────────────────────────── Bad ─────────────────────────── */

type BadView = 1 | 2 | 3 | "overview" | "settings" | "docs" | "logs";
const VOLUMES = ["Under 10k", "10k to 100k", "100k to 1M", "Over 1M"];
const PLANS = [
  { name: "Starter", price: "$0", note: "1,000 requests / mo" },
  { name: "Growth", price: "$49", note: "100k requests / mo" },
  { name: "Scale", price: "$299", note: "2M requests / mo" },
];

export function Bad() {
  const [view, setView] = useState<BadView>(1);
  const [company, setCompany] = useState("");
  const [address, setAddress] = useState("");
  const [tried, setTried] = useState(false);
  const [volume, setVolume] = useState("");
  const [plan, setPlan] = useState("");
  const [modal, setModal] = useState<"" | "create" | "reveal">("");
  const [keyName, setKeyName] = useState("");
  const [hasKey, setHasKey] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const later = useLater();
  const flash = (s: string) => {
    setNote(s);
    later(() => setNote((n) => (n === s ? null : n)), 4200);
  };

  if (typeof view === "number") {
    const titles = { 1: "Tell us about your company", 2: "Expected monthly volume", 3: "Choose a plan" } as const;
    const next = () => {
      if (view === 1) {
        setTried(true);
        if (!company.trim() || !address.trim()) return;
        setView(2);
      } else if (view === 2) setView(3);
      else setView("overview");
    };
    const ok = view === 1 ? true : view === 2 ? !!volume : !!plan;
    return (
      <div className="obdev">
        <TopBar />
        <div className="obdev-center">
          <div className="obdev-card">
            <span className="dk-faint dk-small">Step {view} of 3 · Account setup</span>
            <h2 className="obdev-h">{titles[view]}</h2>
            {view === 1 && (
              <>
                <label className="dk-field">
                  <span className="dk-label">Company legal name</span>
                  <input className="dk-input" value={company} onChange={(e) => setCompany(e.target.value)} aria-invalid={tried && !company.trim()} />
                  {tried && !company.trim() && <span className="dk-error">Required</span>}
                </label>
                <label className="dk-field">
                  <span className="dk-label">Registered address</span>
                  <input className="dk-input" value={address} onChange={(e) => setAddress(e.target.value)} aria-invalid={tried && !address.trim()} />
                  {tried && !address.trim() && <span className="dk-error">Required</span>}
                </label>
                <label className="dk-field">
                  <span className="dk-label">Tax ID (optional)</span>
                  <input className="dk-input" />
                </label>
              </>
            )}
            {view === 2 && (
              <div className="obdev-opts" role="radiogroup" aria-label="Monthly volume">
                {VOLUMES.map((v) => (
                  <button key={v} role="radio" aria-checked={volume === v} className="obdev-opt" onClick={() => setVolume(v)}>
                    {v} requests
                  </button>
                ))}
              </div>
            )}
            {view === 3 && (
              <div className="obdev-plans" role="radiogroup" aria-label="Plan">
                {PLANS.map((p) => (
                  <button key={p.name} role="radio" aria-checked={plan === p.name} className="obdev-plan" onClick={() => setPlan(p.name)}>
                    <b>{p.name}</b>
                    <span className="obdev-plan__price">{p.price}</span>
                    <span className="dk-faint dk-tiny">{p.note}</span>
                  </button>
                ))}
              </div>
            )}
            <div className="dk-row">
              <span className="dk-grow" />
              <button className="dk-btn dk-btn--primary" disabled={!ok} onClick={next}>
                Continue
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const nav = (
    <nav className="obdev-nav" aria-label="Dashboard">
      {(
        [
          ["overview", "home", "Overview"],
          ["logs", "list", "Logs"],
          ["docs", "file", "Docs"],
          ["settings", "settings", "Settings"],
        ] as const
      ).map(([id, icon, label]) => (
        <button key={id} className={`dk-navitem ${view === id ? "is-active" : ""}`} onClick={() => setView(id)}>
          <Icon name={icon} size={15} /> {label}
        </button>
      ))}
    </nav>
  );

  return (
    <div className="obdev">
      <TopBar>
        <span className="dk-faint dk-small">{company.trim() || "Your company"}</span>
      </TopBar>
      <div className="obdev-dash">
        {nav}
        <main className="obdev-main">
          {view === "overview" && (
            <div className="obdev-pad">
              <h2 className="obdev-h">Welcome to Relay for developers</h2>
              <p className="dk-muted">Build integrations on top of your Relay workspace.</p>
              <div className="obdev-stats">
                <div className="dk-card obdev-stat"><span className="dk-faint dk-small">Requests this month</span><b>0</b></div>
                <div className="dk-card obdev-stat"><span className="dk-faint dk-small">Error rate</span><b>0%</b></div>
              </div>
              <div className="dk-card obdev-tile">
                <Icon name="file" size={16} />
                <span className="dk-grow">Explore the API reference</span>
                <button className="dk-btn" onClick={() => setView("docs")}>Read the docs</button>
              </div>
            </div>
          )}
          {view === "logs" && (
            <div className="obdev-pad">
              <h2 className="obdev-h">Logs</h2>
              <p className="dk-muted">No requests yet.</p>
            </div>
          )}
          {view === "docs" && (
            <div className="obdev-pad">
              <h2 className="obdev-h">API reference · Create an issue</h2>
              <p className="dk-muted dk-small">POST /v1/issues creates an issue in a project.</p>
              <pre className="obdev-code obdev-code--bad">
{`curl https://api.relay.test/v1/issues \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -d project_id=PROJECT_ID \\
  -d title="My first issue"`}
              </pre>
              <button className="dk-btn" onClick={() => flash(hasKey ? "The key was shown once and is gone. The snippet still says YOUR_API_KEY and PROJECT_ID." : "The snippet says YOUR_API_KEY, and no key has been made yet. It lives under Settings › Developers.")}>
                <Icon name="copy" size={14} /> Copy
              </button>
            </div>
          )}
          {view === "settings" && (
            <div className="obdev-pad">
              <div className="obdev-tabs" role="tablist" aria-label="Settings">
                <span className="obdev-tab">General</span>
                <span className="obdev-tab">Billing</span>
                <span className="obdev-tab is-on">Developers</span>
              </div>
              <div className="dk-row">
                <h3 className="obdev-h3 dk-grow">API keys</h3>
                <button className="dk-btn dk-btn--primary" onClick={() => setModal("create")}>Create key</button>
              </div>
              {hasKey ? (
                <div className="dk-card obdev-tile">
                  <span className="dk-mono">relay_live_••••••••••••</span>
                  <span className="dk-grow dk-faint dk-small">{keyName || "Untitled key"}</span>
                  <span className="dk-faint dk-small">Created just now</span>
                </div>
              ) : (
                <p className="dk-muted dk-small">You have not created any keys.</p>
              )}
            </div>
          )}
        </main>
      </div>
      {modal && (
        <div className="dk-backdrop">
          <div className="dk-dialog" role="dialog" aria-label={modal === "create" ? "Create API key" : "Your new key"}>
            {modal === "create" ? (
              <>
                <h3>Create API key</h3>
                <label className="dk-field">
                  <span className="dk-label">Key name</span>
                  <input className="dk-input" value={keyName} onChange={(e) => setKeyName(e.target.value)} />
                </label>
                <fieldset className="obdev-scopes">
                  <legend className="dk-label">Scopes</legend>
                  {["issues:read", "issues:write", "projects:read", "webhooks:write"].map((s) => (
                    <label key={s} className="dk-row dk-small">
                      <input type="checkbox" /> <span className="dk-mono">{s}</span>
                    </label>
                  ))}
                </fieldset>
                <div className="dk-row">
                  <span className="dk-grow" />
                  <button className="dk-btn" onClick={() => setModal("")}>Cancel</button>
                  <button className="dk-btn dk-btn--primary" onClick={() => setModal("reveal")}>Create</button>
                </div>
              </>
            ) : (
              <>
                <h3>Your new key</h3>
                <p className="dk-small dk-muted">Copy this key now. You won't be able to see it again.</p>
                <code className="obdev-code obdev-code--one">relay_live_demo_key_example_7c2d</code>
                <div className="dk-row">
                  <span className="dk-grow" />
                  <button
                    className="dk-btn dk-btn--primary"
                    onClick={() => {
                      setModal("");
                      setHasKey(true);
                    }}
                  >
                    Done
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
      {note && <Note tone="bad">{note}</Note>}
    </div>
  );
}

/* ─────────────────────────── Good ────────────────────────── */

type Lang = "curl" | "node" | "python";
const LANGS: { id: Lang; label: string }[] = [
  { id: "curl", label: "curl" },
  { id: "node", label: "Node" },
  { id: "python", label: "Python" },
];
const snippet = (lang: Lang, key: string) => {
  if (lang === "curl")
    return `curl https://api.relay.test/v1/issues \\
  -H "Authorization: Bearer ${key}" \\
  -d project_id=${PROJECT} \\
  -d title="Test issue from the API"`;
  if (lang === "node")
    return `import Relay from "relay";
const relay = new Relay("${key}");

await relay.issues.create({
  project_id: "${PROJECT}",
  title: "Test issue from the API",
});`;
  return `import relay
client = relay.Client("${key}")

client.issues.create(
    project_id="${PROJECT}",
    title="Test issue from the API",
)`;
};

export function Good() {
  const [show, setShow] = useState(false);
  const [lang, setLang] = useState<Lang>("curl");
  const [copied, setCopied] = useState<"" | "key" | "code">("");
  const [req, setReq] = useState<"waiting" | "sending" | "ok">("waiting");
  const [details, setDetails] = useState(false);
  const [saved, setSaved] = useState(false);
  const later = useLater();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const detailsBtn = useRef<HTMLButtonElement>(null);
  const dialogFirst = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (details) dialogFirst.current?.focus({ preventScroll: true });
  }, [details]);

  const copy = (what: "key" | "code") => {
    copyText(what === "key" ? KEY : snippet(lang, KEY));
    setCopied(what);
    later(() => setCopied((c) => (c === what ? "" : c)), 1600);
  };
  const simulate = () => {
    setReq("sending");
    later(() => setReq("ok"), 650);
  };
  const closeDetails = () => {
    setDetails(false);
    detailsBtn.current?.focus({ preventScroll: true });
  };
  const onTabKey = (e: KeyboardEvent, i: number) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const n = (i + d + LANGS.length) % LANGS.length;
    setLang(LANGS[n].id);
    tabRefs.current[n]?.focus();
  };

  return (
    <div className="obdev">
      <TopBar>
        <span className="dk-badge dk-badge--warn">Test mode</span>
      </TopBar>
      <div className="obdev-scroll">
        <div className="obdev-quick">
          <div>
            <h2 className="obdev-h">Make your first request</h2>
            <p className="dk-muted dk-small">Create an issue in the sample project. The key and project id are already filled in.</p>
          </div>

          <div className="obdev-key">
            <span className="dk-label obdev-key__label">Test key</span>
            <code className="dk-mono obdev-key__val" aria-label={show ? "Test key" : "Test key, hidden"}>
              {show ? KEY : MASKED}
            </code>
            <button className="dk-btn dk-btn--ghost dk-btn--icon" aria-label={show ? "Hide key" : "Show key"} aria-pressed={show} onClick={() => setShow((v) => !v)}>
              <Icon name={show ? "eye-off" : "eye"} size={15} />
            </button>
            <button className="dk-btn obdev-copy" onClick={() => copy("key")} aria-label="Copy test key">
              <span className="obdev-stack">
                <span className={copied === "key" ? "is-hidden" : ""}><Icon name="copy" size={14} /> Copy</span>
                <span className={copied === "key" ? "" : "is-hidden"}><Icon name="check" size={14} /> Copied</span>
              </span>
            </button>
          </div>

          <div className="obdev-snip">
            <div className="obdev-snip__bar">
              <div role="tablist" aria-label="Language" className="obdev-langs">
                {LANGS.map((l, i) => (
                  <button
                    key={l.id}
                    ref={(el) => {
                      tabRefs.current[i] = el;
                    }}
                    role="tab"
                    id={`obdev-tab-${l.id}`}
                    aria-selected={lang === l.id}
                    aria-controls="obdev-code"
                    tabIndex={lang === l.id ? 0 : -1}
                    className="obdev-lang"
                    onClick={() => setLang(l.id)}
                    onKeyDown={(e) => onTabKey(e, i)}
                  >
                    {l.label}
                  </button>
                ))}
              </div>
              <span className="dk-grow" />
              <button className="obdev-snipcopy" onClick={() => copy("code")}>
                <span className="obdev-stack">
                  <span className={copied === "code" ? "is-hidden" : ""}><Icon name="copy" size={13} /> Copy</span>
                  <span className={copied === "code" ? "" : "is-hidden"}><Icon name="check" size={13} /> Copied</span>
                </span>
              </button>
            </div>
            <pre className="obdev-code" id="obdev-code" role="tabpanel" aria-labelledby={`obdev-tab-${lang}`} tabIndex={0}>
              {/* All three are stacked so switching never changes the block height. */}
              <span className="obdev-codestack">
                {LANGS.map((l) => (
                  <span key={l.id} className={lang === l.id ? "" : "is-hidden"} aria-hidden={lang !== l.id}>
                    {snippet(l.id, show ? KEY : MASKED)}
                  </span>
                ))}
              </span>
            </pre>
          </div>

          <div className={`obdev-req obdev-req--${req}`} aria-live="polite">
            <div className="obdev-req__cell">
              <span className={req === "ok" ? "is-hidden" : ""}>
                <span className="obdev-pulse" aria-hidden />
                <span className="dk-grow">{req === "sending" ? "Receiving request…" : "Waiting for your first request…"}</span>
                <button className="dk-btn obdev-sim" onClick={simulate} disabled={req !== "waiting"} tabIndex={req === "ok" ? -1 : 0}>
                  Simulate request
                </button>
              </span>
              <span className={req === "ok" ? "" : "is-hidden"}>
                <span className="dk-badge dk-badge--success obdev-200">200</span>
                <span className="dk-mono obdev-req__line">POST /v1/issues · 182 ms</span>
                <span className="dk-grow" />
                <a href="#REL-143" className="obdev-created" onClick={(e) => e.preventDefault()} tabIndex={req === "ok" ? 0 : -1}>
                  Created REL-143 <Icon name="arrow-right" size={13} />
                </a>
              </span>
            </div>
            <span className="dk-faint dk-tiny obdev-req__hint">Run the snippet in a terminal. The demo button stands in for that.</span>
          </div>

          {req === "ok" && (
            <div className="obdev-live">
              <Icon name="globe" size={16} />
              <div className="dk-grow">
                <b>Going live?</b>
                <span className="dk-muted dk-small"> Add company details to get live keys.</span>
              </div>
              <button ref={detailsBtn} className="dk-btn" onClick={() => setDetails(true)}>
                {saved ? "Details added" : "Add company details"}
              </button>
            </div>
          )}
        </div>
      </div>

      {details && (
        <div
          className="dk-backdrop"
          onClick={closeDetails}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              e.stopPropagation();
              closeDetails();
            }
          }}
        >
          <form
            className="dk-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="obdev-dlg-h"
            onClick={(e) => e.stopPropagation()}
            onSubmit={(e) => {
              e.preventDefault();
              setSaved(true);
              closeDetails();
            }}
          >
            <h3 id="obdev-dlg-h">Company details for live keys</h3>
            <p className="dk-muted dk-small">Needed before you send live requests. Test keys keep working while you fill this in.</p>
            <label className="dk-field">
              <span className="dk-label">Company legal name</span>
              <input ref={dialogFirst} className="dk-input" defaultValue="Halcyon Labs, Inc." />
            </label>
            <label className="dk-field">
              <span className="dk-label">Registered address</span>
              <input className="dk-input" placeholder="Street, city, country" />
            </label>
            <div className="dk-row">
              <span className="dk-grow" />
              <button type="button" className="dk-btn" onClick={closeDetails}>Later</button>
              <button type="submit" className="dk-btn dk-btn--primary">Save details</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "In each pane, get to the point where an API request has succeeded.",
  height: 560,
};
