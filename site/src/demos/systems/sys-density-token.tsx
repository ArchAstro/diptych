import { useEffect, useRef, useState } from "react";
import "./sys-density-token.css";
import { Icon } from "../kit/Icon";
import { Avatar, useToast } from "../kit/primitives";
import { ME } from "../kit/data";
import type { DemoModule } from "../registry";
import { DemoStrip, DSwitch } from "./sys-shared";

type PageId = "resources" | "details";
const RES = [
  { name: "api-gateway-prod", region: "us-east-1", st: "Running", cpu: "42%" },
  { name: "billing-worker", region: "us-east-1", st: "Running", cpu: "18%" },
  { name: "atlas-web", region: "eu-west-1", st: "Degraded", cpu: "91%" },
  { name: "search-indexer", region: "eu-west-1", st: "Running", cpu: "33%" },
  { name: "mobile-push", region: "ap-south-1", st: "Stopped", cpu: "—" },
  { name: "audit-export", region: "us-west-2", st: "Running", cpu: "7%" },
];
const DETAILS = [
  ["Name", "atlas-web"],
  ["Region", "eu-west-1"],
  ["Owner", "Ada Okafor"],
  ["Instance type", "c7g.large"],
  ["Created", "Nov 28, 2026"],
];

function Ms({ on, v, tone = "info" }: { on: boolean; v: string; tone?: "info" | "bad" | "good" }) {
  return on ? <span className={`sysdn-ms sysdn-ms--${tone}`}>{v}</span> : null;
}

function Nav({ page, setPage }: { page: PageId; setPage: (p: PageId) => void }) {
  return (
    <nav className="sysdn-side" aria-label="Pages">
      {(["resources", "details"] as PageId[]).map((p) => (
        <button key={p} className={`sysdn-nav ${page === p ? "is-on" : ""}`} aria-current={page === p ? "page" : undefined} onClick={() => setPage(p)}>
          <Icon name={p === "resources" ? "layers" : "file"} size={15} />
          {p === "resources" ? "Resources" : "Details"}
        </button>
      ))}
    </nav>
  );
}

function StatusCell({ st }: { st: string }) {
  const tone = st === "Running" ? "success" : st === "Degraded" ? "warn" : "";
  return <span className={`dk-badge ${tone ? `dk-badge--${tone}` : ""}`}>{st}</span>;
}

/** The two pages. `rowH` and `compactBad` let Bad hand-compress only one of them. */
function Pages({ page, measure, rowH, ctlH, bad }: { page: PageId; measure: boolean; rowH: number; ctlH: number; bad: boolean }) {
  const [alert, setAlert] = useState(true);
  const squashed = bad && page === "resources";
  return page === "resources" ? (
    <div className={`sysdn-page ${squashed ? "is-squashed" : ""}`}>
      {alert && (
        <div className="sysdn-alert" role="status">
          <Icon name="alert" size={squashed ? 12 : 16} />
          <span>atlas-web is degraded in eu-west-1. Autoscaling is adding capacity.</span>
          <button className="sysdn-x" aria-label="Dismiss" onClick={() => setAlert(false)}>
            <Icon name="x" size={squashed ? 10 : 14} />
            <Ms on={measure} v={squashed ? "16px target" : bad ? "28px" : "28px · exempt"} tone={squashed ? "bad" : bad ? "info" : "good"} />
          </button>
        </div>
      )}
      <div className="sysdn-bar">
        <b>Resources</b>
        <label className="sysdn-date">
          <Icon name="calendar" size={squashed ? 11 : 14} />
          <input defaultValue="Last 7 days" aria-label="Date range" />
          <Ms on={measure} v={squashed ? "20px" : bad ? "32px" : "32px · exempt"} tone={squashed ? "bad" : bad ? "info" : "good"} />
        </label>
      </div>
      <table className="sysdn-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Region</th>
            <th>Status</th>
            <th className="sysdn-num">CPU</th>
            {measure && <th className="sysdn-mcell" aria-hidden />}
          </tr>
        </thead>
        <tbody>
          {RES.map((r, i) => (
            <tr key={r.name} style={{ height: rowH }}>
              <td className="sysdn-mono">{r.name}</td>
              <td>{r.region}</td>
              <td>
                <StatusCell st={r.st} />
              </td>
              <td className="sysdn-num">{r.cpu}</td>
              {measure && <td className="sysdn-mcell">{i < 2 && <Ms on v={`${rowH}px`} tone={bad ? "bad" : "good"} />}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  ) : (
    <div className="sysdn-page">
      <div className="sysdn-bar">
        <b>atlas-web</b>
        <button className="sysdn-ctl" style={{ height: ctlH }}>
          <Icon name="refresh" size={14} /> Restart
        </button>
      </div>
      <table className="sysdn-table sysdn-kv">
        <tbody>
          {DETAILS.map(([k, v], i) => (
            <tr key={k} style={{ height: rowH }}>
              <th scope="row">{k}</th>
              <td>{v}</td>
              {measure && <td className="sysdn-mcell">{i < 2 && <Ms on v={`${rowH}px`} tone={bad ? "bad" : "good"} />}</td>}
            </tr>
          ))}
        </tbody>
      </table>
      <aside className="sysdn-help">
        <Icon name="info" size={15} />
        <span>Restarting drains connections for up to 30 seconds. Help panels keep comfortable spacing.</span>
      </aside>
    </div>
  );
}

export function Bad() {
  const [page, setPage] = useState<PageId>("resources");
  const [measure, setMeasure] = useState(true);
  const rowH = page === "resources" ? 32 : 48;
  return (
    <div className="sysdn-root">
      <div className="sysdn-app">
        <Nav page={page} setPage={setPage} />
        <div className="sysdn-main">
          <header className="sysdn-top">
            <span className="sysdn-crumb">Infra / {page === "resources" ? "Resources" : "atlas-web"}</span>
            <Avatar p={ME} size={24} />
          </header>
          <Pages page={page} measure={measure} rowH={rowH} ctlH={36} bad />
        </div>
      </div>
      <DemoStrip>
        <DSwitch on={measure} onChange={setMeasure}>
          Measure
        </DSwitch>
        <span className="sysdn-tip">Rows: Resources 32px, Details 48px. Each page has its own CSS.</span>
      </DemoStrip>
    </div>
  );
}

export function Good() {
  const [page, setPage] = useState<PageId>("resources");
  const [measure, setMeasure] = useState(true);
  const [density, setDensity] = useState<"comfortable" | "compact">("comfortable");
  const [menu, setMenu] = useState(false);
  const toast = useToast();
  const rootRef = useRef<HTMLDivElement>(null);
  const compact = density === "compact";

  useEffect(() => {
    if (!menu) return;
    const onDown = (e: PointerEvent) => {
      if (!(e.target as HTMLElement).closest(".sysdn-umenu, .sysdn-ubtn")) setMenu(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [menu]);

  const pick = (d: "comfortable" | "compact") => {
    setDensity(d);
    setMenu(false);
    toast.show(`${d === "compact" ? "Compact" : "Comfortable"} density saved for ${ME.name}`);
  };

  return (
    <div
      className="sysdn-root sysdn-good"
      data-density={density}
      ref={rootRef}
      tabIndex={-1}
      onKeyDown={(e) => {
        if (e.key === "Escape") setMenu(false);
      }}
    >
      <div className="sysdn-app">
        <Nav page={page} setPage={setPage} />
        <div className="sysdn-main">
          <header className="sysdn-top">
            <span className="sysdn-crumb">Infra / {page === "resources" ? "Resources" : "atlas-web"}</span>
            <button className="sysdn-ubtn" aria-haspopup="menu" aria-expanded={menu} onClick={() => setMenu((m) => !m)} aria-label="Account menu">
              <Avatar p={ME} size={24} />
              <Icon name="chevron-down" size={13} />
            </button>
            {menu && (
              <div className="dk-menu sysdn-umenu" role="menu">
                <div className="sysdn-mlabel">{ME.name}</div>
                <div className="dk-menu__sep" />
                <div className="sysdn-mlabel">Density</div>
                {(["comfortable", "compact"] as const).map((d) => (
                  <button key={d} role="menuitemradio" aria-checked={density === d} className="dk-menu__item" onClick={() => pick(d)}>
                    <span className="sysdn-check">{density === d && <Icon name="check" size={14} stroke={2.2} />}</span>
                    {d === "comfortable" ? "Comfortable" : "Compact"}
                    <span className="dk-menu__kbd">{d === "comfortable" ? "44px rows" : "32px rows"}</span>
                  </button>
                ))}
              </div>
            )}
          </header>
          <Pages page={page} measure={measure} rowH={compact ? 32 : 44} ctlH={compact ? 28 : 32} bad={false} />
        </div>
      </div>
      {toast.node}
      <DemoStrip>
        <DSwitch on={measure} onChange={setMeasure}>
          Measure
        </DSwitch>
        <span className="sysdn-tip">
          density = <b>{density}</b> · applies to every page
        </span>
      </DemoStrip>
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Click between Resources and Details in each. On the right, open the avatar menu and pick Compact.",
  height: 480,
};
