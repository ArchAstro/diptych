import { useEffect, useRef, useState, type ReactNode } from "react";
import "./type-ambiguous-glyphs.css";
import { Avatar } from "../kit/primitives";
import { Icon } from "../kit/Icon";
import type { DemoModule } from "../registry";

const BAD_CODE = "XlI0O-1rnS5";
const GOOD_CODE = "K7Q2-HX9P-4MTR";
const LINK = "relay.app/join/halcyon/K7Q2HX9P4MTR";

const NAMES: Record<string, string> = {
  I: "capital I",
  l: "lowercase l",
  "1": "digit 1",
  O: "capital O",
  "0": "zero",
  m: "m",
  r: "r",
  n: "n",
  S: "capital S",
  "5": "digit 5",
};

/** Explains the first character the visitor got wrong, by name. */
function firstMiss(typed: string, code: string) {
  const a = typed.trim();
  if (a.includes("m") && code.includes("rn")) {
    const i = a.indexOf("m");
    if (code.slice(i, i + 2) === "rn") return `You typed “m”; the code has “r” + “n” there.`;
  }
  for (let i = 0; i < Math.max(a.length, code.length); i++) {
    if (a[i] !== code[i]) {
      if (a[i] === undefined) return `The code is ${code.length} characters; you typed ${a.length}.`;
      if (code[i] === undefined) return `You typed ${a.length} characters; the code has ${code.length}.`;
      return `Character ${i + 1}: you typed ${NAMES[a[i]] ?? `“${a[i]}”`}, the code has ${NAMES[code[i]] ?? `“${code[i]}”`}.`;
    }
  }
  return "";
}

function Shell({ children, device }: { children: ReactNode; device: ReactNode }) {
  return (
    <div className="tag-root">
      <div className="tag-page">{children}</div>
      <div className="tag-device" role="group" aria-label="Demo: teammate's device">
        <span className="tag-device__tag">Demo · teammate’s laptop</span>
        {device}
      </div>
    </div>
  );
}

function Header() {
  return (
    <div className="tag-head">
      <span className="tag-ws">H</span>
      <div>
        <h3>Invite people to Halcyon Labs</h3>
        <p className="dk-muted dk-small">Anyone with this code can join as a Member for the next 7 days.</p>
      </div>
    </div>
  );
}

function JoinForm({ onJoin, format }: { onJoin: (v: string) => string | null; format?: (v: string) => string }) {
  const [v, setV] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  return (
    <form
      className="tag-join"
      onSubmit={(e) => {
        e.preventDefault();
        const err = onJoin(v);
        setMsg(err ? { ok: false, text: err } : { ok: true, text: "Joined Halcyon Labs" });
      }}
    >
      <input
        className="dk-input tag-join__input"
        value={v}
        placeholder="Type the invite code you see"
        spellCheck={false}
        autoCapitalize="characters"
        autoComplete="off"
        aria-label="Invite code"
        onChange={(e) => {
          setV(format ? format(e.target.value) : e.target.value);
          setMsg(null);
        }}
      />
      <button className="dk-btn dk-btn--primary" type="submit" disabled={!v.trim()}>
        Join
      </button>
      {msg && (
        <span className={`tag-join__msg ${msg.ok ? "is-ok" : "is-bad"}`} role="status">
          <Icon name={msg.ok ? "check" : "alert"} size={13} /> {msg.text}
        </span>
      )}
    </form>
  );
}

export function Bad() {
  return (
    <Shell device={<JoinForm onJoin={(v) => (v.trim() === BAD_CODE ? null : `Invalid code. ${firstMiss(v, BAD_CODE)}`)} />}>
      <Header />
      <div className="tag-bad__card">
        <div className="dk-small dk-muted">Invite code</div>
        <div className="tag-bad__code">{BAD_CODE}</div>
        <div className="dk-tiny dk-faint">Codes are case-sensitive.</div>
      </div>
      <div className="tag-people">
        <Avatar id="ada" size={22} />
        <Avatar id="tomas" size={22} />
        <Avatar id="priya" size={22} />
        <span className="dk-small dk-muted">6 members</span>
      </div>
    </Shell>
  );
}

const SAFE = /[^23456789ABCDEFGHJKMNPQRSTVWXYZ]/g; // Crockford-style: no 0 O 1 I L U
function formatCode(raw: string) {
  const clean = raw
    .toUpperCase()
    .replace(/O/g, "0")
    .replace(/[IL]/g, "1")
    .replace(SAFE, "")
    .slice(0, 12);
  return clean.replace(/(.{4})(?=.)/g, "$1-");
}

function CopyButton({ value, label }: { value: string; label: string }) {
  const [done, setDone] = useState(false);
  const t = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(t.current), []);
  return (
    <button
      type="button"
      className={`dk-btn tag-copy ${done ? "is-done" : ""}`}
      onClick={() => {
        navigator.clipboard?.writeText(value).catch(() => {});
        setDone(true);
        window.clearTimeout(t.current);
        t.current = window.setTimeout(() => setDone(false), 1600);
      }}
    >
      <Icon name={done ? "check" : "copy"} size={14} />
      <span aria-live="polite">{done ? "Copied" : label}</span>
    </button>
  );
}

export function Good() {
  return (
    <Shell
      device={
        <JoinForm
          format={formatCode}
          onJoin={(v) => (v.replace(/-/g, "") === GOOD_CODE.replace(/-/g, "") ? null : v.replace(/-/g, "").length < 12 ? "Codes are 12 characters, in 3 groups of 4." : "That code doesn’t match an active invite.")}
        />
      }
    >
      <Header />
      <div className="tag-good__card">
        <div className="tag-good__label">Invite code</div>
        <div className="tag-good__row">
          <div className="tag-good__code" aria-label={GOOD_CODE.split("").join(" ")}>
            {GOOD_CODE.split("-").map((g, i) => (
              <span key={i} className="tag-good__grp">
                {g}
              </span>
            ))}
          </div>
          <CopyButton value={GOOD_CODE} label="Copy" />
        </div>
        <div className="tag-good__hint">Not case-sensitive. No 0/O, 1/I/L to mix up.</div>
        <div className="tag-good__link">
          <Icon name="link" size={14} />
          <span className="dk-grow dk-truncate">{LINK}</span>
          <CopyButton value={`https://${LINK}`} label="Copy link" />
        </div>
      </div>
      <div className="tag-people">
        <Avatar id="ada" size={22} />
        <Avatar id="tomas" size={22} />
        <Avatar id="priya" size={22} />
        <span className="dk-small dk-muted">6 members</span>
      </div>
    </Shell>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Read the code, then type it into the teammate’s laptop below without copy-paste. Try it in both panes.",
  height: 420,
};
