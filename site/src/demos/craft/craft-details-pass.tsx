import { useEffect, useRef, useState } from "react";
import "./craft-details-pass.css";
import { Icon } from "../kit/Icon";
import { Note } from "../kit/primitives";
import type { DemoModule } from "../registry";
import { CfaChip, CfaMeter, CfaStrip } from "./craft-shared-a";

type Tech = "balance" | "tnum" | "glyph" | "nbsp" | "hit" | "gutter" | "select" | "outline";

const TECHS: { id: Tech; name: string; css: string; src: string }[] = [
  { id: "balance", name: "Balanced headings", css: "h1 { text-wrap: balance }", src: "Vercel WIG" },
  { id: "tnum", name: "Tabular numerals", css: "font-variant-numeric: tabular-nums", src: "Rauno" },
  { id: "glyph", name: "… and curly quotes", css: "Saving… “Renewal date”", src: "Vercel WIG" },
  { id: "nbsp", name: "No-break units", css: "10&nbsp;MB  ⌘&nbsp;K", src: "Vercel WIG" },
  { id: "hit", name: "Hit area ≥ 32px", css: "button::after { inset: -8px }", src: "Vercel WIG" },
  { id: "gutter", name: "Stable scrollbar gutter", css: "scrollbar-gutter: stable", src: "Vercel WIG" },
  { id: "select", name: "Themed selection, caret", css: "::selection { accent 25% }", src: "Impeccable" },
  { id: "outline", name: "Image outline", css: "outline: 1px rgb(0 0 0/.1); offset -1px", src: "Jakub Krehel" },
];

const ALL_ON: Record<Tech, boolean> = { balance: true, tnum: true, glyph: true, nbsp: true, hit: true, gutter: true, select: true, outline: true };
const ALL_OFF: Record<Tech, boolean> = { balance: false, tnum: false, glyph: false, nbsp: false, hit: false, gutter: false, select: false, outline: false };

const TICKS = [1118, 1121, 1111, 1188, 1119, 1204, 1141, 1111, 1187];
const fmt = (n: number) => n.toLocaleString("en-US");

// A white invoice screenshot on a white page: the case the outline exists for.
const INVOICE_IMG =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="150" viewBox="0 0 120 150"><rect width="120" height="150" fill="#fff"/><rect x="12" y="14" width="34" height="8" rx="2" fill="#16181d"/><rect x="78" y="14" width="30" height="5" rx="2" fill="#c9ccd3"/><rect x="12" y="36" width="60" height="4" rx="2" fill="#d9dce2"/><rect x="12" y="44" width="44" height="4" rx="2" fill="#d9dce2"/><rect x="12" y="66" width="96" height="1" fill="#e6e8ec"/><rect x="12" y="74" width="50" height="4" rx="2" fill="#c9ccd3"/><rect x="90" y="74" width="18" height="4" rx="2" fill="#c9ccd3"/><rect x="12" y="84" width="40" height="4" rx="2" fill="#c9ccd3"/><rect x="90" y="84" width="18" height="4" rx="2" fill="#c9ccd3"/><rect x="12" y="100" width="96" height="1" fill="#e6e8ec"/><rect x="70" y="110" width="38" height="7" rx="2" fill="#16181d"/></svg>`,
  );

function BillingPage({ on }: { on: Record<Tech, boolean> }) {
  const [tick, setTick] = useState(0);
  const [banner, setBanner] = useState(true);
  const [modal, setModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [shifted, setShifted] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const t = useRef<number | undefined>(undefined);

  useEffect(() => {
    const id = window.setInterval(() => setTick((n) => (n + 1) % TICKS.length), 650);
    return () => {
      window.clearInterval(id);
      window.clearTimeout(t.current);
    };
  }, []);

  const openModal = () => {
    const el = scrollRef.current;
    // classic scrollbar present and no reserved gutter → the content will jump
    const hasBar = el ? el.offsetWidth - el.clientWidth > 0 : false;
    setShifted(hasBar && !on.gutter);
    setModal(true);
  };
  const save = () => {
    setSaving(true);
    window.clearTimeout(t.current);
    t.current = window.setTimeout(() => setSaving(false), 1600);
  };

  const ell = on.glyph ? "…" : "...";
  const q = on.glyph ? ["“", "”"] : ['"', '"'];
  const sp = on.nbsp ? " " : " ";
  const cls = Object.entries(on)
    .filter(([, v]) => v)
    .map(([k]) => ` t-${k}`)
    .join("");

  return (
    <div className={`dp-page${cls}`}>
      <div ref={scrollRef} className={`dp-scroll${modal ? " is-locked" : ""}`}>
        {banner && (
          <div className="dp-banner">
            <Icon name="info" size={14} />
            <span>New: invoices now show your VAT ID.</span>
            <button type="button" className="dp-close" aria-label="Dismiss" onClick={() => setBanner(false)}>
              <Icon name="x" size={12} stroke={2} />
            </button>
          </div>
        )}
        <h1 className="dp-h1">Update your billing details and payment method</h1>
        <p className="dp-lede">
          Changes apply from your next invoice on the {q[0]}Renewal date{q[1]}.
        </p>

        <div className="dp-usage">
          <span className="dp-usage__label">Usage this month</span>
          <span className="dp-usage__line">
            <span className="dp-num">{fmt(TICKS[tick])}</span> of 5,000 API calls
          </span>
          <span className="dp-bar">
            <span style={{ transform: `scaleX(${TICKS[tick] / 5000})` }} />
          </span>
        </div>

        <div className="dp-row">
          <img className="dp-img" src={INVOICE_IMG} width={60} height={75} alt="Invoice INV-2041 preview" />
          <p className="dp-note">
            Invoices are emailed as PDFs up to 10{sp}MB. Press ⌘{sp}K to find one.
          </p>
        </div>

        <label className="dp-field">
          <span>Billing email</span>
          <input defaultValue="billing@halcyon.test" spellCheck={false} />
        </label>
        <p className="dp-addr">Halcyon Labs, 418 Larkin St, San Francisco, CA 94102</p>

        <div className="dp-actions">
          <button type="button" className="dp-btn" onClick={openModal}>
            Change plan
          </button>
          <button type="button" className="dp-btn dp-btn--primary" onClick={save} disabled={saving}>
            {saving ? `Saving${ell}` : "Save details"}
          </button>
        </div>
        <div className="dp-pad" />
      </div>
      {modal && (
        <div className="dp-backdrop" onClick={() => setModal(false)}>
          <div className="dp-dialog" role="dialog" aria-label="Change plan" onClick={(e) => e.stopPropagation()}>
            <strong>Change plan</strong>
            <span>Business, $24 per seat. Billed monthly.</span>
            <button type="button" className="dp-btn" onClick={() => setModal(false)}>
              Close
            </button>
          </div>
        </div>
      )}
      {modal && shifted && <Note tone="bad">Page shifted 12px: the scrollbar vanished when scroll locked.</Note>}
      {modal && on.gutter && <Note tone="good">No shift: the gutter stays reserved while scroll is locked.</Note>}
    </div>
  );
}

export function Bad() {
  return (
    <div className="dp-root">
      <CfaStrip>
        <CfaMeter tone="bad">0 of 8 details finished</CfaMeter>
        <span className="dp-strip-hint">Open “Change plan”, watch the usage count</span>
      </CfaStrip>
      <BillingPage on={ALL_OFF} />
      <div className="dp-foot">
        <CfaChip tone="bad" technique="browser defaults" source="flagged by Vercel web-interface-guidelines · Impeccable craft floor" />
      </div>
    </div>
  );
}

export function Good() {
  const [on, setOn] = useState<Record<Tech, boolean>>(ALL_ON);
  const count = TECHS.filter((x) => on[x.id]).length;
  const all = count === TECHS.length;
  return (
    <div className="dp-root">
      <CfaStrip>
        <CfaMeter tone={all ? "good" : "neutral"}>{count} of 8 details finished</CfaMeter>
        <span className="dp-strip-hint">Flip one at a time</span>
      </CfaStrip>
      <BillingPage on={on} />
      <div className="dp-panel" role="group" aria-label="Details (demo controls)">
        <div className="dp-panel__head">
          <span className="cfa-strip__tag">Demo</span>
          <button type="button" className="dp-all" aria-pressed={all} onClick={() => setOn(all ? ALL_OFF : ALL_ON)}>
            <span className="cfa-toggle__track" aria-hidden>
              <span className="cfa-toggle__thumb" />
            </span>
            All
          </button>
          <span className="dp-panel__src">Vercel WIG · Rauno · Jakub Krehel · Impeccable</span>
        </div>
        <div className="dp-grid">
          {TECHS.map((x) => (
            <button
              key={x.id}
              type="button"
              className="dp-tech"
              aria-pressed={on[x.id]}
              title={`${x.name}: ${x.src}`}
              onClick={() => setOn((o) => ({ ...o, [x.id]: !o[x.id] }))}
            >
              <span className="cfa-toggle__track" aria-hidden>
                <span className="cfa-toggle__thumb" />
              </span>
              <span className="dp-tech__body">
                <span className="dp-tech__name">{x.name}</span>
                <code>{x.css}</code>
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Open “Change plan”, watch the usage count, select the address. Then flip each detail in Good.",
  height: 560,
};
