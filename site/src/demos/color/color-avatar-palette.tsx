import { useMemo, useState } from "react";
import "./color-avatar-palette.css";
import { Icon } from "../kit/Icon";
import { Note } from "../kit/primitives";
import type { DemoModule } from "../registry";
import { contrast, deltaE, fmtRatio, hash, hsl, ok } from "./color-shared";
import { DemoStrip, Meter, Seg, StripLabel } from "./color-shared-ui";

const NAMES = [
  "Ada Okafor", "Mina Park", "Tomás Reyes", "Priya Shah", "Leo Brandt", "Sam Whitfield", "Noor Haddad", "Jonas Berg",
  "Ines Duarte", "Kenji Mori", "Zara Ali", "Felix Wagner", "Amara Nwosu", "Lucas Martin", "Hana Kim", "Omar Farouk",
  "Elsa Lind", "Diego Ruiz", "Maya Cohen", "Arjun Rao", "Chloe Dubois", "Ravi Patel", "Sofia Rossi", "Ben Carter",
  "Yuki Tanaka", "Lena Novak", "Theo Grant", "Aisha Bello",
];
const USERS = NAMES.map((name, i) => ({
  id: `usr_${(1040 + i * 37).toString(36)}`,
  name,
  initials: name.split(" ").map((w) => w[0]).join(""),
}));
type User = (typeof USERS)[number];
const PRESENCE = [0, 6, 2, 9, 4, 13, 11, 20];

interface Paint {
  bg: string;
  fg: string;
}

/* ─────────────── shared layout ─────────────── */
function Screen({
  paint,
  onPresence,
  hoverName,
}: {
  paint: (u: User) => Paint;
  onPresence?: (u: User | null) => void;
  hoverName?: User | null;
}) {
  const A = ({ u, size }: { u: User; size: number }) => {
    const p = paint(u);
    return (
      <span className="av-av" style={{ width: size, height: size, fontSize: Math.round(size * 0.4), background: p.bg, color: p.fg }}>
        {u.initials}
      </span>
    );
  };
  return (
    <div className="av-main">
      <div className="av-top">
        <h2>REL-142 · Invoice PDF renders wrong currency symbol</h2>
        <div className="av-meta">
          <div className="av-presence" aria-label="People viewing" onPointerLeave={() => onPresence?.(null)}>
            {PRESENCE.slice(0, 6).map((i) => (
              <span key={i} className="av-presence__item" onPointerEnter={() => onPresence?.(USERS[i])}>
                <A u={USERS[i]} size={26} />
                {hoverName?.id === USERS[i].id && <span className="av-tip">{USERS[i].name}</span>}
              </span>
            ))}
            <span className="av-more">+{PRESENCE.length - 6}</span>
          </div>
          <span className="av-overdue">
            <Icon name="clock" size={11} /> Overdue
          </span>
          <span className="dk-faint dk-small">Billing v2</span>
        </div>
      </div>
      <div className="av-thread">
        {[
          [USERS[2], "Repro’d on EUR invoices only. The formatter ignores the workspace locale."],
          [USERS[6], "Fix is up. Can someone on Billing verify with a JPY account?"],
        ].map(([u, text]) => (
          <div key={(u as User).id} className="av-comment">
            <A u={u as User} size={24} />
            <div>
              <b>{(u as User).name}</b> <span className="dk-faint dk-tiny">2h</span>
              <p>{text as string}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="av-members">
        <div className="av-members__head">
          <span className="dk-label">Assign to</span>
          <span className="dk-faint dk-small">{USERS.length} members</span>
        </div>
        <div className="av-grid">
          {USERS.map((u) => (
            <span key={u.id} className="av-cell" title={u.name}>
              <A u={u} size={28} />
              <span className="av-cell__name">{u.name.split(" ")[0]}</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function stats(paint: (u: User) => Paint) {
  const rs = USERS.map((u) => contrast(paint(u).fg, paint(u).bg));
  return { fails: rs.filter((r) => r < 4.5).length, min: Math.min(...rs) };
}

/* ─────────────── Bad ─────────────── */
/** Seeded on first paint so the screenshot is stable; Reload uses Math.random like the real bug. */
function rng(seed: number) {
  let s = seed;
  return () => ((s = Math.imul(s ^ (s >>> 15), 2246822507) + 0x6d2b79f5), ((s >>> 0) % 10000) / 10000);
}
function rollHues(r: () => number) {
  const hues = USERS.map(() => Math.round(r() * 360));
  return hues;
}

export function Bad() {
  const [hues, setHues] = useState(() => {
    const h = rollHues(rng(11));
    h[PRESENCE[1]] = 174; // two teammates land on near-identical teal
    h[PRESENCE[3]] = 178;
    h[PRESENCE[0]] = 2; // red, right beside the red Overdue badge
    return h;
  });
  const [changed, setChanged] = useState<number | null>(null);
  const paint = (u: User): Paint => ({ bg: hsl(hues[USERS.indexOf(u)], 80, 60), fg: "#ffffff" });
  const s = stats(paint);
  const a = paint(USERS[PRESENCE[1]]).bg;
  const b = paint(USERS[PRESENCE[3]]).bg;
  return (
    <div className="av-root">
      <Screen paint={paint} />
      {changed !== null && <Note tone="bad">{changed} of {USERS.length} people changed color on reload. Nobody can learn who’s who.</Note>}
      {changed === null && deltaE(a, b) < 6 && (
        <Note tone="bad">
          {USERS[PRESENCE[1]].name} and {USERS[PRESENCE[3]].name} are both teal in the stack (ΔE {deltaE(a, b).toFixed(1)}), and there’s no name to tell them apart.
        </Note>
      )}
      <DemoStrip>
        <button
          className="av-reload"
          onClick={() => {
            const next = rollHues(Math.random);
            setChanged(next.filter((h, i) => Math.abs(h - hues[i]) > 8).length);
            setHues(next);
          }}
        >
          <Icon name="refresh" size={12} /> Reload page
        </button>
        <Meter tone={s.fails ? "bad" : "good"}>
          {s.fails}/{USERS.length} initials under 4.5:1 · worst {fmtRatio(s.min)}
        </Meter>
      </DemoStrip>
    </div>
  );
}

/* ─────────────── Good ─────────────── */
const HUES = [25, 55, 85, 125, 150, 185, 215, 255, 280, 300, 340, 10];
const TINTED = HUES.map((h) => ({ bg: ok(0.92, 0.05, h), fg: ok(0.42, 0.12, h) }));
const SOLID = HUES.map((h) => ({ bg: ok(0.52, 0.13, h), fg: "#ffffff" }));

export function Good() {
  const [set, setSet] = useState<"tinted" | "solid">("tinted");
  const [hover, setHover] = useState<User | null>(null);
  const [seed, setSeed] = useState("usr_mina");
  const [reloads, setReloads] = useState(0);
  const pal = set === "tinted" ? TINTED : SOLID;
  const paint = useMemo(() => (u: { id: string }) => pal[hash(u.id) % 12], [pal]);
  const s = stats(paint);
  const seedPaint = paint({ id: seed.trim() || " " });
  return (
    <div className="av-root">
      <Screen paint={paint} onPresence={setHover} hoverName={hover} />
      {reloads > 0 && <Note tone="good">Reloaded {reloads}×, 0 colors changed: hash(user.id) % 12 gives everyone the same color every time.</Note>}
      <DemoStrip>
        <Seg
          label="Palette"
          value={set}
          onChange={setSet}
          options={[
            { id: "tinted", label: "Tinted" },
            { id: "solid", label: "Solid" },
          ]}
        />
        <button className="av-reload" onClick={() => setReloads((n) => n + 1)}>
          <Icon name="refresh" size={12} /> Reload page
        </button>
        <label className="av-seed">
          <StripLabel>Seed</StripLabel>
          <input value={seed} onChange={(e) => setSeed(e.target.value)} aria-label="User ID" spellCheck={false} />
          <span className="av-av" style={{ width: 20, height: 20, fontSize: 8, background: seedPaint.bg, color: seedPaint.fg }}>
            {(seed.replace(/^usr_/, "")[0] ?? "?").toUpperCase()}
          </span>
          <span className="dk-mono dk-tiny">#{hash(seed.trim() || " ") % 12}</span>
        </label>
        <Meter tone={s.fails ? "bad" : "good"}>
          {s.fails}/{USERS.length} under 4.5:1 · worst {fmtRatio(s.min)}
        </Meter>
      </DemoStrip>
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Hit Reload page in both. In Good, hover the presence stack and type any user ID into Seed.",
  height: 470,
};
