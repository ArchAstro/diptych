import "./forms-keyboard-mobile.css";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Icon } from "../kit/Icon";
import { Note } from "../kit/primitives";
import { ME } from "../kit/data";
import type { DemoModule } from "../registry";

// The real OS keyboard can't be summoned inside a mock, so each pane draws the
// keyboard iOS *would* show for the markup on that field. The real attributes
// (type / inputmode / autocomplete / enterkeyhint) are set on the inputs too.

const OTP = "042913";
type F = "card" | "zip" | "email" | "code";
const ORDER: F[] = ["card", "zip", "email", "code"];

/* ─────────────────────────── simulated keyboard ─────────────────────────── */

type KbLayout = "qwerty" | "qwerty-123" | "email" | "num";
type KeyAct = { t: "ch"; ch: string } | { t: "back" } | { t: "ret" };

const ROWS_ABC = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];
const ROWS_123 = ["1234567890", "-/:;()$&@\"", ".,?!'"];
const PAD: [string, string][] = [
  ["1", ""], ["2", "ABC"], ["3", "DEF"],
  ["4", "GHI"], ["5", "JKL"], ["6", "MNO"],
  ["7", "PQRS"], ["8", "TUV"], ["9", "WXYZ"],
];

function Keyboard({
  layout,
  onKey,
  bar,
  ret = "return",
  caps = false,
  onPrev,
  onNext,
  onDone,
}: {
  layout: KbLayout;
  onKey: (a: KeyAct) => void;
  bar?: ReactNode;
  ret?: string;
  caps?: boolean;
  onPrev: () => void;
  onNext: () => void;
  onDone: () => void;
}) {
  const [layer, setLayer] = useState<"abc" | "123">(layout === "qwerty-123" ? "123" : "abc");
  const [shift, setShift] = useState(false);
  const upper = shift || caps;
  // Keep focus in the field: never let a key steal it.
  const keep = (e: React.MouseEvent) => e.preventDefault();

  const K = ({ label, act, cls = "", wide }: { label: ReactNode; act: () => void; cls?: string; wide?: number }) => (
    <button type="button" tabIndex={-1} className={`fkb-key ${cls}`} style={wide ? { flex: wide } : undefined} onMouseDown={keep} onClick={act}>
      {label}
    </button>
  );
  const ch = (c: string) => () => {
    onKey({ t: "ch", ch: upper && layer === "abc" ? c.toUpperCase() : c });
    setShift(false);
  };

  const body =
    layout === "num" ? (
      <div className="fkb-pad">
        {PAD.map(([d, l]) => (
          <button key={d} type="button" tabIndex={-1} className="fkb-padkey" onMouseDown={keep} onClick={() => onKey({ t: "ch", ch: d })}>
            <span className="fkb-padkey__d">{d}</span>
            <span className="fkb-padkey__l">{l}</span>
          </button>
        ))}
        <span />
        <button type="button" tabIndex={-1} className="fkb-padkey" onMouseDown={keep} onClick={() => onKey({ t: "ch", ch: "0" })}>
          <span className="fkb-padkey__d">0</span>
        </button>
        <button type="button" tabIndex={-1} className="fkb-padkey fkb-padkey--fn" aria-label="Delete" onMouseDown={keep} onClick={() => onKey({ t: "back" })}>
          <Icon name="arrow-left" size={18} />
        </button>
      </div>
    ) : (
      <div className="fkb-qwerty">
        {(layer === "abc" ? ROWS_ABC : ROWS_123).map((row, i) => (
          <div className="fkb-row" key={i}>
            {i === 2 &&
              (layer === "abc" ? (
                <K label={<Icon name="arrow-up" size={14} stroke={upper ? 2.4 : 1.6} />} cls={`fkb-key--fn ${upper ? "is-on" : ""}`} wide={1.4} act={() => setShift((s) => !s)} />
              ) : (
                <K label="#+=" cls="fkb-key--fn fkb-key--sm" wide={1.4} act={() => {}} />
              ))}
            {i === 2 && <span className="fkb-gap" />}
            {row.split("").map((c) => (
              <K key={c} label={upper && layer === "abc" ? c.toUpperCase() : c} act={ch(c)} />
            ))}
            {i === 2 && <span className="fkb-gap" />}
            {i === 2 && <K label={<Icon name="arrow-left" size={14} />} cls="fkb-key--fn" wide={1.4} act={() => onKey({ t: "back" })} />}
          </div>
        ))}
        <div className="fkb-row">
          <K label={layer === "abc" ? "123" : "ABC"} cls="fkb-key--fn fkb-key--sm" wide={2.2} act={() => setLayer(layer === "abc" ? "123" : "abc")} />
          {layout === "email" ? (
            <>
              <K label="space" cls="fkb-key--sm" wide={3.2} act={() => onKey({ t: "ch", ch: " " })} />
              <K label="@" wide={1.2} act={() => onKey({ t: "ch", ch: "@" })} />
              <K label="." wide={1.2} act={() => onKey({ t: "ch", ch: "." })} />
            </>
          ) : (
            <K label="space" cls="fkb-key--sm" wide={5.6} act={() => onKey({ t: "ch", ch: " " })} />
          )}
          <K label={ret} cls={`fkb-key--sm ${ret === "return" ? "fkb-key--fn" : "fkb-key--blue"}`} wide={2.4} act={() => onKey({ t: "ret" })} />
        </div>
      </div>
    );

  return (
    <div className="fkb-kb" aria-hidden>
      <div className="fkb-accessory">
        <button type="button" tabIndex={-1} onMouseDown={keep} onClick={onPrev} aria-label="Previous field">
          <Icon name="chevron-up" size={18} />
        </button>
        <button type="button" tabIndex={-1} onMouseDown={keep} onClick={onNext} aria-label="Next field">
          <Icon name="chevron-down" size={18} />
        </button>
        <span className="dk-grow" />
        <button type="button" tabIndex={-1} className="fkb-done" onMouseDown={keep} onClick={onDone}>
          Done
        </button>
      </div>
      <div className="fkb-board">
        {bar && <div className="fkb-bar">{bar}</div>}
        {body}
      </div>
    </div>
  );
}

/* ─────────────────────────── shared page shell ─────────────────────────── */

function usePage() {
  const [vals, setVals] = useState<Record<F, string>>({ card: "", zip: "", email: "", code: "" });
  const [focus, setFocus] = useState<F | null>(null);
  const refs = useRef<Partial<Record<F, HTMLInputElement | null>>>({});
  const scrollRef = useRef<HTMLDivElement>(null);

  const reveal = (k: F) => {
    requestAnimationFrame(() => {
      const sc = scrollRef.current;
      const el = refs.current[k];
      if (!sc || !el) return;
      const field = (el.closest(".fkb-field") as HTMLElement | null) ?? el;
      const top = field.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop - 12;
      sc.scrollTo({ top, behavior: "smooth" });
    });
  };
  const go = (k: F) => {
    refs.current[k]?.focus({ preventScroll: true });
    reveal(k);
  };
  const step = (d: 1 | -1) => {
    if (!focus) return;
    const i = ORDER.indexOf(focus) + d;
    if (i >= 0 && i < ORDER.length) go(ORDER[i]);
  };
  const done = () => refs.current[focus ?? "card"]?.blur();
  return { vals, setVals, focus, setFocus, refs, scrollRef, reveal, go, step, done };
}

function Head() {
  return (
    <div className="fkb-head">
      <div className="fkb-brand">
        <span className="fkb-logo">R</span> Relay
      </div>
      <h1>Payment details</h1>
      <p>Relay Business · $49.00 / month</p>
    </div>
  );
}

/* ───────────────────────────── Bad ───────────────────────────── */

export function Bad() {
  const p = usePage();
  const { vals, focus } = p;
  const [zoom, setZoom] = useState<string | null>(null);
  const [sms, setSms] = useState(false);
  const [note, setNote] = useState<ReactNode>(null);
  const [codeErr, setCodeErr] = useState(false);
  const pageRef = useRef<HTMLDivElement>(null);
  const smsT = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(smsT.current), []);

  // What the browser + iOS do to each value, with the markup this pane ships.
  const apply = (k: F, next: string) => {
    const prev = vals[k];
    let v = next;
    if (k === "email") {
      if (prev === "" && v.length === 1) v = v.toUpperCase(); // autocapitalize
      const m = v.match(/^(.*)acme([. ])$/i); // autocorrect on the separator
      if (m && !prev.toLowerCase().endsWith("acne")) {
        v = `${m[1]}acne${m[2]}`;
        setNote("Autocorrect turned “acme” into “acne”. And it capitalised the first letter.");
      }
    }
    if (k === "code") v = v.replace(/[^\d.eE-]/g, ""); // type=number accepts “e” too
    p.setVals((x) => ({ ...x, [k]: v }));
  };

  const onFocus = (k: F) => (e: React.FocusEvent<HTMLInputElement>) => {
    p.setFocus(k);
    if (!zoom && pageRef.current) {
      // 14px input → iOS Safari zooms in on focus and never zooms back out.
      const r = e.currentTarget.getBoundingClientRect();
      const pr = pageRef.current.getBoundingClientRect();
      setZoom(`${Math.round(r.left - pr.left + 20)}px ${Math.round(r.top - pr.top)}px`);
    }
    if (k === "card") setNote("A card number on a full QWERTY keyboard. Tap 123 first, then hit tiny keys.");
    if (k === "code") {
      setNote(null);
      setSms(true);
      window.clearTimeout(smsT.current);
      smsT.current = window.setTimeout(() => setSms(false), 4200);
    }
    p.reveal(k);
  };

  const onKey = (a: KeyAct) => {
    if (!focus) return;
    if (a.t === "ret") return p.step(1);
    apply(focus, a.t === "back" ? vals[focus].slice(0, -1) : vals[focus] + a.ch);
  };

  const pay = () => {
    if (vals.code !== OTP) {
      setCodeErr(true);
      setNote(vals.code === "42913" ? "type=number dropped the leading zero: 042913 became 42913." : "Check the code value — type=number mangles it.");
    } else setCodeErr(false);
  };

  const lastWord = vals.email.split(/[@. ]/).pop() ?? "";
  const bar =
    focus && focus !== "code" ? (
      /^acme$/i.test(lastWord) ? (
        <>
          <span className="fkb-sug">“{lastWord}”</span>
          <span className="fkb-sug fkb-sug--auto">acne</span>
          <span className="fkb-sug">acme's</span>
        </>
      ) : (
        <>
          <span className="fkb-sug">I</span>
          <span className="fkb-sug">The</span>
          <span className="fkb-sug">I'm</span>
        </>
      )
    ) : null;

  return (
    <div className="fkb-root fkb-root--bad">
      <div className="fkb-scroll" ref={p.scrollRef}>
        <div className="fkb-page" ref={pageRef} style={zoom ? { transform: "scale(1.16)", transformOrigin: zoom } : undefined}>
          <Head />
          <div className="fkb-field">
            <label htmlFor="fkbb-card">Card number</label>
            <input id="fkbb-card" ref={(el) => { p.refs.current.card = el; }} type="text" value={vals.card} onFocus={onFocus("card")} onBlur={() => p.setFocus(null)} onChange={(e) => apply("card", e.target.value)} />
          </div>
          <div className="fkb-field">
            <label htmlFor="fkbb-zip">ZIP code</label>
            <input id="fkbb-zip" ref={(el) => { p.refs.current.zip = el; }} type="text" value={vals.zip} onFocus={onFocus("zip")} onBlur={() => p.setFocus(null)} onChange={(e) => apply("zip", e.target.value)} />
          </div>
          <div className="fkb-field">
            <label htmlFor="fkbb-email">Email for receipt</label>
            <input id="fkbb-email" ref={(el) => { p.refs.current.email = el; }} type="text" autoCapitalize="sentences" autoCorrect="on" value={vals.email} onFocus={onFocus("email")} onBlur={() => p.setFocus(null)} onChange={(e) => apply("email", e.target.value)} />
          </div>
          <div className="fkb-field">
            <label htmlFor="fkbb-code">Verification code</label>
            <input
              id="fkbb-code"
              ref={(el) => { p.refs.current.code = el; }}
              type="number"
              className={codeErr ? "is-bad" : ""}
              value={vals.code}
              onFocus={onFocus("code")}
              onBlur={() => {
                p.setFocus(null);
                if (vals.code !== "" && !Number.isNaN(Number(vals.code))) p.setVals((x) => ({ ...x, code: String(Number(x.code)) }));
              }}
              onWheel={(e) => {
                if (document.activeElement !== e.currentTarget) return;
                const n = Number(vals.code || 0) + (e.deltaY < 0 ? 1 : -1);
                p.setVals((x) => ({ ...x, code: String(n) }));
                setNote("Scrolling over a focused number field changed the code.");
              }}
              onChange={(e) => apply("code", e.target.value)}
            />
            {codeErr && <div className="fkb-err">Invalid code</div>}
          </div>
          <button type="button" className="fkb-pay" onClick={pay}>
            Pay $49.00
          </button>
        </div>
      </div>
      {sms && (
        <div className="fkb-sms" role="status">
          <span className="fkb-sms__icon">
            <Icon name="message" size={14} stroke={2} />
          </span>
          <div>
            <b>Messages</b>
            <div>Your Relay code is {OTP}</div>
          </div>
        </div>
      )}
      {focus && (
        <Keyboard
          key={focus}
          layout={focus === "code" ? "qwerty-123" : "qwerty"}
          caps={focus === "email" && vals.email === ""}
          bar={bar}
          onKey={onKey}
          onPrev={() => p.step(-1)}
          onNext={() => p.step(1)}
          onDone={p.done}
        />
      )}
      {note && !focus && <Note tone="bad">{note}</Note>}
      {note && focus && <div className="fkb-inline-note">{note}</div>}
    </div>
  );
}

/* ───────────────────────────── Good ───────────────────────────── */

const groupCard = (v: string) => v.replace(/\D/g, "").slice(0, 16).replace(/(\d{4})(?=\d)/g, "$1 ");

export function Good() {
  const p = usePage();
  const { vals, focus } = p;
  const [paid, setPaid] = useState(false);
  const [filled, setFilled] = useState(false);

  const apply = (k: F, next: string) => {
    let v = next;
    if (k === "card") v = groupCard(v);
    if (k === "zip") v = v.replace(/\D/g, "").slice(0, 5);
    if (k === "code") v = v.replace(/\D/g, "").slice(0, 6);
    p.setVals((x) => ({ ...x, [k]: v }));
  };
  const onKey = (a: KeyAct) => {
    if (!focus) return;
    if (a.t === "ret") return focus === "code" ? p.done() : p.step(1);
    apply(focus, a.t === "back" ? vals[focus].replace(/ $/, "").slice(0, -1) : vals[focus] + a.ch);
  };
  const onFocus = (k: F) => () => {
    p.setFocus(k);
    p.reveal(k);
  };

  const keep = (e: React.MouseEvent) => e.preventDefault();
  const bar =
    focus === "code" ? (
      <button
        type="button"
        tabIndex={-1}
        className="fkb-otp"
        onMouseDown={keep}
        onClick={() => {
          p.setVals((x) => ({ ...x, code: OTP }));
          setFilled(true);
        }}
      >
        <span className="fkb-otp__from">From Messages</span>
        <span className="fkb-otp__code">{OTP}</span>
      </button>
    ) : focus === "email" && !vals.email ? (
      <button type="button" tabIndex={-1} className="fkb-otp" onMouseDown={keep} onClick={() => p.setVals((x) => ({ ...x, email: ME.email }))}>
        <span className="fkb-otp__code fkb-otp__code--sm">{ME.email}</span>
      </button>
    ) : undefined;

  const valid = vals.card.length === 19 && vals.zip.length === 5 && /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(vals.email) && vals.code.length === 6;

  return (
    <div className="fkb-root">
      <div className="fkb-scroll" ref={p.scrollRef}>
        <div className="fkb-page">
          <Head />
          {paid ? (
            <div className="fkb-paid" role="status">
              <span className="fkb-paid__check">
                <Icon name="check" size={22} stroke={2.4} />
              </span>
              <b>Payment complete</b>
              <span>Receipt sent to {vals.email}</span>
            </div>
          ) : (
            <>
              <div className="fkb-field">
                <label htmlFor="fkbg-card">Card number</label>
                <input id="fkbg-card" ref={(el) => { p.refs.current.card = el; }} type="text" inputMode="numeric" autoComplete="cc-number" enterKeyHint="next" placeholder="" value={vals.card} onFocus={onFocus("card")} onBlur={() => p.setFocus(null)} onChange={(e) => apply("card", e.target.value)} />
              </div>
              <div className="fkb-field">
                <label htmlFor="fkbg-zip">ZIP code</label>
                <input id="fkbg-zip" ref={(el) => { p.refs.current.zip = el; }} className="fkb-w-zip" type="text" inputMode="numeric" autoComplete="postal-code" enterKeyHint="next" value={vals.zip} onFocus={onFocus("zip")} onBlur={() => p.setFocus(null)} onChange={(e) => apply("zip", e.target.value)} />
              </div>
              <div className="fkb-field">
                <label htmlFor="fkbg-email">Email for receipt</label>
                <input id="fkbg-email" ref={(el) => { p.refs.current.email = el; }} type="email" autoComplete="email" autoCapitalize="off" autoCorrect="off" spellCheck={false} enterKeyHint="next" value={vals.email} onFocus={onFocus("email")} onBlur={() => p.setFocus(null)} onChange={(e) => apply("email", e.target.value)} />
              </div>
              <div className="fkb-field">
                <label htmlFor="fkbg-code">Verification code</label>
                <p className="fkb-hint">We texted a 6-digit code to •••• 4821</p>
                <input id="fkbg-code" ref={(el) => { p.refs.current.code = el; }} className="fkb-w-code" type="text" inputMode="numeric" autoComplete="one-time-code" enterKeyHint="done" maxLength={6} value={vals.code} onFocus={onFocus("code")} onBlur={() => p.setFocus(null)} onChange={(e) => apply("code", e.target.value)} />
              </div>
              <button type="button" className="fkb-pay" disabled={!valid} onClick={() => setPaid(true)}>
                Pay $49.00
              </button>
            </>
          )}
        </div>
      </div>
      {focus && (
        <Keyboard
          key={focus}
          layout={focus === "email" ? "email" : "num"}
          ret={focus === "email" ? "next" : "done"}
          bar={bar}
          onKey={onKey}
          onPrev={() => p.step(-1)}
          onNext={() => p.step(1)}
          onDone={p.done}
        />
      )}
      {filled && focus === "code" && <div className="fkb-inline-note fkb-inline-note--good">One tap: autocomplete="one-time-code" filled it from Messages.</div>}
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Tap each field and enter it with the on-screen keyboard. Try dana@acme.com in Email.",
};
