import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type MutableRefObject, type ReactNode } from "react";
import "./collab-presence.css";
import { Icon } from "../kit/Icon";
import { Avatar, Note } from "../kit/primitives";
import { ME, person } from "../kit/data";
import type { DemoModule } from "../registry";

/* ── the shared spec document ──────────────────────────────── */

const SECTIONS = ["Overview", "Goals", "Checkout flow", "Payment errors", "Open questions"];
const BODY: string[][] = [
  [
    "Relay’s checkout moves from a 4-step wizard to a single page. Plan, seats and billing details sit together so admins can see the total before paying.",
    "This spec covers web only. Mobile follows in Q4.",
  ],
  [
    "Cut checkout abandonment from 31% to under 20%. Show proration before confirmation, never after.",
    "Every price shown in the workspace currency, including on the invoice PDF (see REL-142).",
  ],
  [
    "Step 1 asks for plan and seat count. Shipping cost is shown at step 3, next to tax, so the total is visible before card entry.",
    "Seat changes update the total live. The confirm button names the amount: “Pay $480 now”.",
  ],
  [
    "Declined cards keep every field filled in. The error names the problem in plain words and offers another card.",
    "3-D Secure opens inline, never as a popup window.",
  ],
  [
    "Do we keep annual billing behind a toggle or show both prices side by side?",
    "Who owns dunning emails after a failed renewal: Billing or Growth?",
  ],
];

function Doc({
  body = BODY,
  sectionRefs,
  overlay,
  highlight,
}: {
  body?: string[][];
  sectionRefs?: MutableRefObject<(HTMLElement | null)[]>;
  overlay?: ReactNode;
  highlight?: { sec: number; para: number; color: string; name: string };
}) {
  return (
    <div className="cpr-content">
      <h1 className="cpr-h1">Checkout redesign spec</h1>
      <div className="dk-tiny dk-faint cpr-byline">Billing v2 · last edited by Tomás Reyes</div>
      {SECTIONS.map((s, i) => (
        <section
          key={s}
          className="cpr-sec"
          ref={(el) => {
            if (sectionRefs) sectionRefs.current[i] = el;
          }}
        >
          <h2>
            <span className="dk-faint">{i + 1}.</span> {s}
          </h2>
          {body[i].map((p, j) => {
            const hl = highlight && highlight.sec === i && highlight.para === j;
            return (
              <p key={j} className={hl ? "cpr-sel" : undefined} style={hl ? ({ "--c": highlight.color } as CSSProperties) : undefined}>
                {hl && <span className="cpr-sel__tag">{highlight.name}</span>}
                {p}
              </p>
            );
          })}
        </section>
      ))}
      {overlay}
    </div>
  );
}

function Header({ children }: { children?: ReactNode }) {
  return (
    <header className="cpr-top">
      <span className="cpr-docicon">
        <Icon name="file" size={15} />
      </span>
      <b className="dk-grow dk-truncate">Checkout redesign spec</b>
      {children}
    </header>
  );
}

/* ── BAD: A = no presence, B = forced follow ───────────────── */

const EDITS: string[][][] = [
  BODY,
  BODY.map((s, i) => (i === 0 ? [s[0].replace("4-step", "3-step"), s[1]] : i === 2 ? [s[0].replace("step 3", "step 2"), s[1]] : s)),
  BODY.map((s, i) =>
    i === 0 ? [s[0].replace("4-step", "3-step").replace(" so admins can see the total before paying", ""), s[1]] : i === 2 ? [s[0].replace("step 3", "step 2"), s[1]] : s,
  ),
  BODY.map((s, i) =>
    i === 0
      ? [s[0].replace("4-step", "3-step").replace(" so admins can see the total before paying", ""), "This spec covers web and mobile."]
      : i === 2
        ? [s[0].replace("step 3", "step 2"), s[1]]
        : s,
  ),
];

export function Bad() {
  const [variant, setVariant] = useState<"A" | "B">("A");
  return (
    <div className="cpr-root">
      <Header>
        <div className="cpr-seg" role="radiogroup" aria-label="Variant">
          <button role="radio" aria-checked={variant === "A"} onClick={() => setVariant("A")}>
            A · No presence
          </button>
          <button role="radio" aria-checked={variant === "B"} onClick={() => setVariant("B")}>
            B · Forced follow
          </button>
        </div>
      </Header>
      {variant === "A" ? <BadSilent key="a" /> : <BadForced key="b" />}
    </div>
  );
}

function BadSilent() {
  const [v, setV] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setV((x) => Math.min(x + 1, EDITS.length - 1)), 3200);
    return () => window.clearInterval(id);
  }, []);
  return (
    <div className="cpr-viewport">
      <div className="cpr-scroll">
        <Doc body={EDITS[v]} />
      </div>
      {v > 0 && (
        <Note tone="bad">
          The text just changed under you{v > 1 ? ` (${v} times)` : ""}. Bug? Someone else? Nothing shows that Tomás is here.
        </Note>
      )}
    </div>
  );
}

const ADA_PATH = [0, 2, 3, 1, 4, 2];

function BadForced() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const secRefs = useRef<(HTMLElement | null)[]>([]);
  const [joined, setJoined] = useState(false);
  const [step, setStep] = useState(0);
  const [fought, setFought] = useState(0);
  const snap = useRef<number | undefined>(undefined);

  useEffect(() => {
    const j = window.setTimeout(() => setJoined(true), 1200);
    const id = window.setInterval(() => setStep((s) => s + 1), 2600);
    return () => {
      window.clearTimeout(j);
      window.clearInterval(id);
      window.clearTimeout(snap.current);
    };
  }, []);

  const goToAda = () => {
    const sec = secRefs.current[ADA_PATH[step % ADA_PATH.length]];
    if (sec && scrollRef.current) scrollRef.current.scrollTo({ top: sec.offsetTop - 12, behavior: "smooth" });
  };
  useEffect(() => {
    if (joined) goToAda();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [joined, step]);

  const onUserScroll = () => {
    if (!joined) return;
    window.clearTimeout(snap.current);
    snap.current = window.setTimeout(() => {
      setFought((f) => f + 1);
      goToAda();
    }, 450);
  };

  return (
    <div className="cpr-viewport">
      {joined && (
        <div className="cpr-bad-present">
          <Avatar p={person("ada")} size={16} /> Ada Okafor is presenting
        </div>
      )}
      <div ref={scrollRef} className="cpr-scroll" onWheel={onUserScroll} onTouchMove={onUserScroll}>
        <Doc sectionRefs={secRefs} />
      </div>
      {fought > 0 && <Note tone="bad">You scrolled; Ada’s view yanked you back. There’s no Stop, no way to leave or hide.</Note>}
    </div>
  );
}

/* ── GOOD: avatar stack, live cursors, opt-in follow ──────── */

interface Collab {
  id: string;
  sec: number;
  x: number; // % of content width
  y: number; // px from section top
  activity: "editing" | "viewing";
}
const color = (id: string) => `oklch(0.6 0.17 ${person(id).hue})`;

// Tomás drifts around, moving to a new section every few ticks
const TOMAS_PATH: [number, number, number][] = [
  [2, 62, 46], [2, 70, 58], [2, 38, 74], [2, 55, 92], [2, 48, 60],
  [3, 30, 40], [3, 66, 52], [3, 72, 78], [3, 44, 64],
  [4, 22, 44], [4, 60, 50], [4, 52, 82],
  [1, 40, 48], [1, 70, 60], [1, 58, 76],
];

export function Good() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const secRefs = useRef<(HTMLElement | null)[]>([]);
  const [offsets, setOffsets] = useState<number[]>([]);
  const [width, setWidth] = useState(480);
  const [tick, setTick] = useState(0);
  const [hover, setHover] = useState<string | null>(null);
  const [following, setFollowing] = useState<string | null>(null);
  const [menu, setMenu] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [stoppedByScroll, setStoppedByScroll] = useState(false);
  const hoverT = useRef<number | undefined>(undefined);

  useLayoutEffect(() => {
    const measure = () => {
      setOffsets(secRefs.current.map((s) => s?.offsetTop ?? 0));
      setWidth(scrollRef.current?.clientWidth ?? 480);
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (scrollRef.current) ro.observe(scrollRef.current);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const id = window.setInterval(() => setTick((t) => t + 1), 1300);
    return () => {
      window.clearInterval(id);
      window.clearTimeout(hoverT.current);
    };
  }, []);

  const [ts, tx, ty] = TOMAS_PATH[tick % TOMAS_PATH.length];
  const collabs: Collab[] = [
    { id: "tomas", sec: ts, x: tx, y: ty, activity: "editing" },
    { id: "priya", sec: 1, x: 30 + (tick % 3) * 4, y: 66, activity: "editing" },
    { id: "ada", sec: 0, x: 84, y: 30, activity: "viewing" },
  ];
  const byId = (id: string) => collabs.find((c) => c.id === id)!;

  // follow: keep the followed person's cursor in view
  useEffect(() => {
    if (!following || !scrollRef.current || !offsets.length) return;
    const c = byId(following);
    const top = offsets[c.sec] + c.y - 120;
    scrollRef.current.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [following, tick, offsets]);

  const stopIfFollowing = () => {
    if (following) {
      setFollowing(null);
      setStoppedByScroll(true);
    }
  };
  const follow = (id: string) => {
    setFollowing(id);
    setHover(null);
    setStoppedByScroll(false);
  };
  const openCard = (id: string) => {
    window.clearTimeout(hoverT.current);
    setHover(id);
  };
  const closeCard = () => {
    window.clearTimeout(hoverT.current);
    hoverT.current = window.setTimeout(() => setHover(null), 160);
  };

  const fname = (id: string) => person(id).name.split(" ")[0];

  return (
    <div
      className="cpr-root"
      tabIndex={-1}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          setFollowing(null);
          setMenu(false);
          setHover(null);
        }
      }}
    >
      <Header>
        <div className="cpr-stack" role="list" aria-label="People in this doc">
          {collabs.map((c) => {
            const p = person(c.id);
            return (
              <div key={c.id} className="cpr-stack__item" role="listitem" onMouseEnter={() => openCard(c.id)} onMouseLeave={closeCard}>
                <button
                  className={`cpr-avatarbtn ${c.activity === "viewing" ? "is-idle" : ""}`}
                  aria-label={`${p.name}, ${c.activity} ${SECTIONS[c.sec]}`}
                  aria-expanded={hover === c.id}
                  onFocus={() => openCard(c.id)}
                  onBlur={closeCard}
                  onClick={() => (following === c.id ? setFollowing(null) : follow(c.id))}
                >
                  <Avatar p={p} size={26} ring={color(c.id)} />
                </button>
                {hover === c.id && (
                  <div className="cpr-card" role="dialog" aria-label={p.name} onFocus={() => openCard(c.id)} onBlur={closeCard}>
                    <div className="dk-row">
                      <Avatar p={p} size={28} ring={color(c.id)} />
                      <div className="dk-grow" style={{ lineHeight: 1.3 }}>
                        <div className="cpr-card__name">{p.name}</div>
                        <div className="dk-tiny dk-muted">
                          <span className="cpr-live" style={{ background: c.activity === "editing" ? color(c.id) : "var(--dk-ink-3)" }} />
                          {c.activity} {SECTIONS[c.sec]}
                        </div>
                      </div>
                    </div>
                    <button className="dk-btn cpr-card__follow" onClick={() => (following === c.id ? setFollowing(null) : follow(c.id))}>
                      <Icon name="eye" size={14} />
                      {following === c.id ? "Stop following" : `Follow ${fname(c.id)}`}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
          <span className="cpr-me">
            <Avatar p={ME} size={26} />
            {hidden && (
              <span className="cpr-me__hidden" title="Your cursor is hidden">
                <Icon name="eye-off" size={10} stroke={2} />
              </span>
            )}
          </span>
        </div>
        <div
          className="cpr-menuwrap"
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node)) setMenu(false);
          }}
        >
          <button className="dk-btn dk-btn--ghost dk-btn--icon" aria-label="Presence options" aria-haspopup="menu" aria-expanded={menu} onClick={() => setMenu((m) => !m)}>
            <Icon name="more-h" size={16} />
          </button>
          {menu && (
            <div className="dk-menu cpr-menu" role="menu">
              <button
                role="menuitemcheckbox"
                aria-checked={hidden}
                className="dk-menu__item"
                onClick={() => {
                  setHidden((h) => !h);
                  setMenu(false);
                }}
              >
                <Icon name={hidden ? "eye" : "eye-off"} size={15} />
                {hidden ? "Show my cursor" : "Hide my cursor"}
              </button>
              <div className="dk-menu__item dk-faint dk-tiny" aria-disabled>
                Others see you as “Mina · viewing”
              </div>
            </div>
          )}
        </div>
      </Header>

      <div className="cpr-viewport">
        <div
          ref={scrollRef}
          className="cpr-scroll"
          onWheel={stopIfFollowing}
          onTouchMove={stopIfFollowing}
          onKeyDown={(e) => ["ArrowUp", "ArrowDown", "PageUp", "PageDown", " ", "Home", "End"].includes(e.key) && stopIfFollowing()}
          tabIndex={0}
          aria-label="Document"
        >
          <Doc
            sectionRefs={secRefs}
            highlight={{ sec: 1, para: 1, color: color("priya"), name: "Priya" }}
            overlay={
              offsets.length > 0 &&
              collabs
                .filter((c) => c.activity === "editing")
                .map((c) => (
                  <div
                    key={c.id}
                    className="cpr-cursor"
                    style={{ transform: `translate(${(c.x / 100) * (width - 60)}px, ${offsets[c.sec] + c.y}px)`, color: color(c.id) }}
                    aria-hidden
                  >
                    <svg width="14" height="16" viewBox="0 0 14 16">
                      <path d="M1 1l11 6.5-5 1.3L4.5 14z" fill="currentColor" stroke="#fff" strokeWidth="1.2" strokeLinejoin="round" />
                    </svg>
                    <span className="cpr-flag" style={{ background: color(c.id) }}>
                      {fname(c.id)}
                    </span>
                  </div>
                ))
            }
          />
        </div>
        {following && (
          <div className="cpr-followframe" style={{ borderColor: color(following) }}>
            <div className="cpr-followchip" style={{ background: color(following) }}>
              Following {fname(following)}
              <button onClick={() => setFollowing(null)}>Stop</button>
            </div>
          </div>
        )}
      </div>
      {stoppedByScroll && !following && <Note tone="good">You scrolled, so following stopped. You’re back in control.</Note>}
      {hidden && !following && !stoppedByScroll && <Note tone="good">Your cursor is hidden. Others still see you in the avatar stack.</Note>}
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Scroll and read. In Bad, try variant B. In Good, hover Tomás’s avatar, click Follow, then scroll to stop.",
  height: 500,
};
