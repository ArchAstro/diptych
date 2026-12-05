import { useEffect, useRef, useState, type FocusEvent } from "react";
import "./mobile-input-keyboards.css";
import { Icon } from "../kit/Icon";
import { Note } from "../kit/primitives";
import { ME } from "../kit/data";
import type { DemoModule } from "../registry";
import { AccessoryBar, ACC_H, KB_H, LVH, SafariScreen, SimKeyboard, TB_EXPANDED, type KbKind } from "./mob-shared";

type Field = "email" | "phone" | "code" | "amount";
const ORDER: Field[] = ["email", "phone", "code", "amount"];
const SMS_CODE = "482913";
const MY_PHONE = "+1 415 555 0132";

function SmsBanner({ onTap }: { onTap?: () => void }) {
  return (
    <div className="ik-sms" role="status" onMouseDown={(e) => e.preventDefault()} onClick={onTap}>
      <span className="ik-sms__app">
        <Icon name="message" size={14} />
      </span>
      <div>
        <div className="ik-sms__top">
          <b>Messages</b> <span>now</span>
        </div>
        <div>Your Relay verification code is {SMS_CODE}</div>
      </div>
    </div>
  );
}

function useFormState() {
  const [vals, setVals] = useState<Record<Field, string>>({ email: "", phone: "", code: "", amount: "" });
  const [active, setActive] = useState<Field | null>(null);
  const [smsShown, setSmsShown] = useState(false);
  const [done, setDone] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);
  const flash = (s: string, ms = 3600) => {
    setNote(s);
    timers.current.push(window.setTimeout(() => setNote(null), ms));
  };
  const reveal = (el: HTMLElement) => {
    const sc = scrollRef.current;
    if (!sc) return;
    const wrap = el.closest<HTMLElement>("[data-wrap]") ?? el;
    requestAnimationFrame(() => (sc.scrollTop = Math.max(0, wrap.offsetTop - 12)));
  };
  const showSms = () => {
    if (smsShown) return;
    timers.current.push(window.setTimeout(() => setSmsShown(true), 500));
    timers.current.push(window.setTimeout(() => setSmsShown(false), 6500));
  };
  return { vals, setVals, active, setActive, smsShown, showSms, done, setDone, note, flash, scrollRef, reveal };
}

function Header() {
  return (
    <header className="ik-head">
      <span className="ik-logo">R</span>
      <div>
        <h2>Secure your account</h2>
        <p>Halcyon Labs requires 2-step verification.</p>
      </div>
    </header>
  );
}

function Success() {
  return (
    <div className="ik-done">
      <span className="ik-done__ic">
        <Icon name="check" size={26} stroke={2.4} />
      </span>
      <h2>You’re all set</h2>
      <p>2-step verification is on for {ME.email}.</p>
    </div>
  );
}

/* ── Bad ────────────────────────────────────────────────────────────── */
export function Bad() {
  const f = useFormState();
  const [boxes, setBoxes] = useState<string[]>(["", "", "", "", "", ""]);
  const [box, setBox] = useState(0);
  const boxRefs = useRef<(HTMLInputElement | null)[]>([]);
  const refs = useRef<Partial<Record<Field, HTMLInputElement | null>>>({});
  const capWarned = useRef(false);

  const setVal = (k: Field, v: string) => {
    // iOS autocapitalizes the first letter of a plain type=text field
    if (k === "email" && f.vals.email === "" && v.length === 1) {
      v = v.toUpperCase();
      if (!capWarned.current) {
        capWarned.current = true;
        f.flash("Auto-capitalized: “" + v + "…”. A type=text email field capitalizes the first letter.");
      }
    }
    f.setVals((s) => ({ ...s, [k]: v }));
  };

  const setBoxVal = (i: number, v: string) => {
    const c = v.slice(-1);
    setBoxes((b) => b.map((x, j) => (j === i ? c : x)));
    if (c && i < 5) boxRefs.current[i + 1]?.focus();
  };

  const onFocus = (e: FocusEvent) => {
    const el = e.target as HTMLElement;
    const name = el.dataset.field as Field | undefined;
    if (!name) return;
    f.setActive(name);
    if (name === "code") {
      setBox(Number(el.dataset.box));
      f.showSms();
    }
    f.reveal(el);
  };
  const onBlur = (e: FocusEvent) => {
    if ((e.relatedTarget as HTMLElement | null)?.dataset.field) return;
    f.setActive(null);
  };

  const type = (k: string) => {
    if (!f.active) return;
    if (f.active === "code") setBoxVal(box, k);
    else setVal(f.active, f.vals[f.active] + k);
  };
  const back = () => {
    if (!f.active) return;
    if (f.active === "code") {
      if (boxes[box]) setBoxes((b) => b.map((x, j) => (j === box ? "" : x)));
      else if (box > 0) boxRefs.current[box - 1]?.focus();
    } else f.setVals((s) => ({ ...s, [f.active!]: s[f.active!].slice(0, -1) }));
  };
  const focusField = (k: Field) => (k === "code" ? boxRefs.current[0]?.focus() : refs.current[k]?.focus());
  const step = (d: 1 | -1) => {
    if (!f.active) return;
    if (f.active === "code" && box + d >= 0 && box + d <= 5) return boxRefs.current[box + d]?.focus();
    const i = ORDER.indexOf(f.active) + d;
    if (ORDER[i]) focusField(ORDER[i]);
  };

  const kbOpen = f.active !== null;

  return (
    <SafariScreen toolbar={kbOpen ? "hidden" : "expanded"}>
      <div className="ik-page" style={{ height: LVH }}>
        <div
          ref={f.scrollRef}
          className="ik-scroll"
          onFocus={onFocus}
          onBlur={onBlur}
          style={{ paddingBottom: kbOpen ? KB_H + ACC_H + 20 : TB_EXPANDED + 20 }}
        >
          <Header />
          {f.done ? (
            <Success />
          ) : (
            <form
              className="ik-form"
              onSubmit={(e) => {
                e.preventDefault();
                f.setDone(true);
              }}
            >
              <label className="ik-field" data-wrap>
                <span>Email</span>
                <input ref={(el) => { refs.current.email = el; }} data-field="email" type="text" value={f.vals.email} onChange={(e) => setVal("email", e.target.value)} />
              </label>
              <label className="ik-field" data-wrap>
                <span>Phone</span>
                <input ref={(el) => { refs.current.phone = el; }} data-field="phone" type="text" value={f.vals.phone} onChange={(e) => setVal("phone", e.target.value)} />
              </label>
              <div className="ik-field" data-wrap>
                <span>Verification code</span>
                <div className="ik-boxes">
                  {boxes.map((b, i) => (
                    <input
                      key={i}
                      ref={(el) => {
                        boxRefs.current[i] = el;
                      }}
                      data-field="code"
                      data-box={i}
                      className="ik-box"
                      type="text"
                      maxLength={1}
                      value={b}
                      aria-label={`Digit ${i + 1}`}
                      onChange={(e) => setBoxVal(i, e.target.value)}
                    />
                  ))}
                </div>
              </div>
              <label className="ik-field" data-wrap>
                <span>Monthly spend limit ($)</span>
                <input ref={(el) => { refs.current.amount = el; }} data-field="amount" type="number" value={f.vals.amount} onChange={(e) => setVal("amount", e.target.value)} />
              </label>
              <button className="ik-submit" type="submit">Continue</button>
            </form>
          )}
        </div>

        {kbOpen && (
          <>
            <AccessoryBar onPrev={() => step(-1)} onNext={() => step(1)} onDone={() => (document.activeElement as HTMLElement | null)?.blur()} />
            <SimKeyboard
              kind="qwerty"
              enterLabel="return"
              shiftInitially={f.active === "email" && f.vals.email === ""}
              onKey={type}
              onBackspace={back}
            />
          </>
        )}
        {f.smsShown && <SmsBanner />}
      </div>
      {f.note && (
        <div className="ik-note">
          <Note tone="bad">{f.note}</Note>
        </div>
      )}
    </SafariScreen>
  );
}

/* ── Good ───────────────────────────────────────────────────────────── */
const KB: Record<Field, KbKind> = { email: "email", phone: "tel", code: "numeric", amount: "decimal" };

export function Good() {
  const f = useFormState();
  const refs = useRef<Partial<Record<Field, HTMLInputElement | null>>>({});

  const onFocus = (e: FocusEvent) => {
    const el = e.target as HTMLElement;
    const name = el.dataset.field as Field | undefined;
    if (!name) return;
    f.setActive(name);
    if (name === "code") f.showSms();
    f.reveal(el);
  };
  const onBlur = (e: FocusEvent) => {
    if ((e.relatedTarget as HTMLElement | null)?.dataset.field) return;
    f.setActive(null);
  };

  const clean = (k: Field, v: string) => {
    if (k === "code") return v.replace(/\D/g, "").slice(0, 6);
    if (k === "amount") return v.replace(/[^\d.]/g, "").replace(/(\..*)\./g, "$1");
    if (k === "phone") return v.replace(/[^\d+\s()-]/g, "");
    return v;
  };
  const setVal = (k: Field, v: string) => f.setVals((s) => ({ ...s, [k]: clean(k, v) }));
  const type = (k: string) => f.active && setVal(f.active, f.vals[f.active] + k);
  const back = () => f.active && setVal(f.active, f.vals[f.active].slice(0, -1));
  const step = (d: 1 | -1) => {
    if (!f.active) return;
    const next = ORDER[ORDER.indexOf(f.active) + d];
    if (next) refs.current[next]?.focus();
    else (document.activeElement as HTMLElement | null)?.blur();
  };

  const kbOpen = f.active !== null;
  const idx = f.active ? ORDER.indexOf(f.active) : -1;

  const suggestion =
    f.active === "code" && f.vals.code.length < 6 ? (
      <button type="button" className="mob-kb__chip" tabIndex={-1} onClick={() => { setVal("code", SMS_CODE); f.flash("One tap: autocomplete=one-time-code filled the whole code."); }}>
        <small>From Messages</small>
        <b>{SMS_CODE}</b>
      </button>
    ) : f.active === "email" && !f.vals.email ? (
      <button type="button" className="mob-kb__chip" tabIndex={-1} onClick={() => setVal("email", ME.email)}>
        <b style={{ letterSpacing: 0, fontWeight: 500 }}>{ME.email}</b>
      </button>
    ) : f.active === "phone" && !f.vals.phone ? (
      <button type="button" className="mob-kb__chip" tabIndex={-1} onClick={() => setVal("phone", MY_PHONE)}>
        <b style={{ letterSpacing: 0, fontWeight: 500 }}>{MY_PHONE}</b>
      </button>
    ) : undefined;

  return (
    <SafariScreen toolbar={kbOpen ? "hidden" : "expanded"}>
      <div className="ik-page ik-page--good" style={{ height: LVH }}>
        <div
          ref={f.scrollRef}
          className="ik-scroll"
          onFocus={onFocus}
          onBlur={onBlur}
          style={{ paddingBottom: kbOpen ? KB_H + ACC_H + 20 : TB_EXPANDED + 20 }}
        >
          <Header />
          {f.done ? (
            <Success />
          ) : (
            <form
              className="ik-form"
              onSubmit={(e) => {
                e.preventDefault();
                (document.activeElement as HTMLElement | null)?.blur();
                f.setDone(true);
              }}
            >
              <label className="ik-field" data-wrap>
                <span>Email</span>
                <input
                  ref={(el) => { refs.current.email = el; }}
                  data-field="email"
                  type="email"
                  autoComplete="email"
                  autoCapitalize="off"
                  spellCheck={false}
                  enterKeyHint="next"
                  value={f.vals.email}
                  onChange={(e) => setVal("email", e.target.value)}
                />
              </label>
              <label className="ik-field" data-wrap>
                <span>Phone</span>
                <input
                  ref={(el) => { refs.current.phone = el; }}
                  data-field="phone"
                  type="tel"
                  autoComplete="tel"
                  enterKeyHint="next"
                  value={f.vals.phone}
                  onChange={(e) => setVal("phone", e.target.value)}
                />
              </label>
              <label className="ik-field" data-wrap>
                <span>Verification code</span>
                <input
                  ref={(el) => { refs.current.code = el; }}
                  data-field="code"
                  className="ik-otp"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  enterKeyHint="next"
                  maxLength={6}
                  placeholder="6-digit code"
                  value={f.vals.code}
                  onChange={(e) => setVal("code", e.target.value)}
                />
              </label>
              <label className="ik-field" data-wrap>
                <span>Monthly spend limit</span>
                <span className="ik-money">
                  <span aria-hidden>$</span>
                  <input
                    ref={(el) => { refs.current.amount = el; }}
                    data-field="amount"
                    inputMode="decimal"
                    enterKeyHint="done"
                    placeholder="0.00"
                    value={f.vals.amount}
                    onChange={(e) => setVal("amount", e.target.value)}
                  />
                </span>
              </label>
              <button className="ik-submit" type="submit">Continue</button>
            </form>
          )}
        </div>

        {kbOpen && (
          <>
            <AccessoryBar
              onPrev={idx > 0 ? () => step(-1) : undefined}
              onNext={idx < ORDER.length - 1 ? () => step(1) : undefined}
              onDone={() => (document.activeElement as HTMLElement | null)?.blur()}
            />
            <SimKeyboard
              kind={KB[f.active!]}
              enterLabel={f.active === "amount" ? "done" : "next"}
              suggestion={suggestion}
              onKey={type}
              onBackspace={back}
              onEnter={() => step(1)}
            />
          </>
        )}
        {f.smsShown && <SmsBanner onTap={() => setVal("code", SMS_CODE)} />}
      </div>
      {f.note && (
        <div className="ik-note">
          <Note tone="good">{f.note}</Note>
        </div>
      )}
    </SafariScreen>
  );
}

export const meta: DemoModule["meta"] = {
  frame: "iphone",
  hint: "Fill in each field using the on-screen keyboard. Watch which keyboard appears and how the code arrives.",
};
