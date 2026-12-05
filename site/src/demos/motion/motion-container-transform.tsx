import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type RefObject } from "react";
import "./motion-container-transform.css";
import { Icon } from "../kit/Icon";
import { Avatar } from "../kit/primitives";
import { PEOPLE } from "../kit/data";
import type { DemoModule } from "../registry";
import { freezeAnimations, LabButton, MotionLab, useMotionLab } from "./motion-shared-a";

const FILES = [
  { name: "Atlas hero v3", hue: 263, kind: 0, by: "ada" },
  { name: "Billing modal", hue: 155, kind: 1, by: "tomas" },
  { name: "Onboarding flow", hue: 27, kind: 2, by: "priya" },
  { name: "Icon set 24px", hue: 200, kind: 1, by: "leo" },
  { name: "Pricing page", hue: 330, kind: 0, by: "sam" },
  { name: "Mobile nav", hue: 70, kind: 2, by: "mina" },
  { name: "Press kit cover", hue: 290, kind: 0, by: "leo" },
  { name: "Invoice PDF", hue: 120, kind: 1, by: "tomas" },
  { name: "Empty states", hue: 230, kind: 2, by: "priya" },
  { name: "Settings v2", hue: 10, kind: 1, by: "mina" },
];
const who = (id: string) => PEOPLE.find((p) => p.id === id)!;

/** Generated "design file" artwork; laid out in % so it looks identical at any size. */
function Art({ i }: { i: number }) {
  const f = FILES[i];
  return (
    <div className={`mct-art mct-art--${f.kind}`} style={{ "--h": f.hue } as CSSProperties} aria-hidden>
      <span className="mct-a1" />
      <span className="mct-a2" />
      <span className="mct-a3" />
    </div>
  );
}

function Card({ i, onOpen, hidden, cardRef }: { i: number; onOpen: (i: number, el: HTMLElement) => void; hidden?: boolean; cardRef?: (el: HTMLButtonElement | null) => void }) {
  const f = FILES[i];
  return (
    <button ref={cardRef} type="button" className="mct-card" data-i={i} data-hidden={hidden || undefined} onClick={(e) => onOpen(i, e.currentTarget)}>
      <span className="mct-thumb">
        <Art i={i} />
      </span>
      <span className="mct-cardname">{f.name}</span>
    </button>
  );
}

function Grid({ onOpen, openIdx, scrollRef, cardRefs }: { onOpen: (i: number, el: HTMLElement) => void; openIdx?: number | null; scrollRef: RefObject<HTMLDivElement | null>; cardRefs?: RefObject<(HTMLButtonElement | null)[]> }) {
  return (
    <div ref={scrollRef} className="mct-gridview">
      <div className="mct-gh">
        <b>Files</b>
        <span className="dk-faint">Halcyon Labs</span>
      </div>
      <div className="mct-grid">
        {FILES.map((_, i) => (
          <Card key={i} i={i} onOpen={onOpen} hidden={openIdx === i} cardRef={cardRefs ? (el) => void (cardRefs.current[i] = el) : undefined} />
        ))}
      </div>
    </div>
  );
}

function DetailBody({ i }: { i: number }) {
  const f = FILES[i];
  const p = who(f.by);
  return (
    <>
      <h2 className="mct-dtitle">{f.name}</h2>
      <div className="mct-dmeta">
        <Avatar p={p} size={18} /> {p.name} · edited 2h ago
      </div>
      <p className="mct-ddesc">Latest exploration for the Atlas launch. Comments are open; resolve them before handoff on Friday.</p>
      <div className="mct-dsec">3 comments</div>
      {["ada", "priya", "tomas"].map((w, n) => (
        <div key={w} className="mct-comment">
          <Avatar id={w} size={22} />
          <div>
            <b>{who(w).name.split(" ")[0]}</b> {["Love the new spacing.", "Can the CTA go higher?", "Exported for review."][n]}
          </div>
        </div>
      ))}
    </>
  );
}

/* ───────────── Bad: instant route change, different hero, scroll lost ───────────── */
export function Bad() {
  const lab = useMotionLab();
  const [open, setOpen] = useState<number | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const t = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(t.current), []);
  const tap5 = () => {
    if (open !== null) return;
    gridRef.current?.querySelector<HTMLElement>('[data-i="4"]')?.scrollIntoView({ block: "center" });
    t.current = window.setTimeout(() => setOpen(4), 250);
  };
  return (
    <div className="mct-root" {...lab.rootProps}>
      <div className="mct-app">
        {open === null ? (
          // the grid unmounts on navigation, so its scroll position is gone on Back
          <Grid onOpen={(i) => setOpen(i)} scrollRef={gridRef} />
        ) : (
          <div className="mct-detail mct-detail--bad">
            <button type="button" className="mct-back" onClick={() => setOpen(null)} aria-label="Back">
              <Icon name="arrow-left" size={18} />
            </button>
            <div className="mct-hero mct-hero--wide">
              <Art i={open} />
            </div>
            <div className="mct-dbody">
              <DetailBody i={open} />
            </div>
          </div>
        )}
      </div>
      <MotionLab
        lab={lab}
        compact
        chip={
          <>
            detail in <b>1 frame</b>, new 16:9 hero, <b>scroll lost</b> on Back
          </>
        }
      >
        <span className="mct-tap5">
          <LabButton onClick={tap5}>Tap card 5</LabButton>
        </span>
        <LabButton onClick={() => setOpen(null)}>Back</LabButton>
      </MotionLab>
    </div>
  );
}

/* ───────────── Good: container transform (shared element) scoped to the frame ───────────── */
const M3 = "cubic-bezier(0.2, 0, 0, 1)";

export function Good() {
  const lab = useMotionLab();
  const [open, setOpen] = useState<number | null>(null);
  const [shown, setShown] = useState<number | null>(null); // card hidden while its container is "out"
  const appRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const detailRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLDivElement>(null);
  const backRef = useRef<HTMLButtonElement>(null);
  const pendingOpen = useRef(false);
  const t = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(t.current), []);

  /** The transform + clip that make the full-size detail sit exactly on top of card i. */
  const cardPose = (i: number) => {
    const app = appRef.current!.getBoundingClientRect();
    const card = cardRefs.current[i]!.getBoundingClientRect();
    const detail = detailRef.current!;
    const W = app.width;
    const H = app.height;
    const s = card.width / W;
    const hy = heroRef.current!.offsetTop - detail.scrollTop; // hero top inside the detail (scroll-aware)
    const tx = card.left - app.left;
    const ty = card.top - app.top - s * hy;
    const bottom = H - (hy + card.height / s);
    return {
      s,
      transform: `translate(${tx}px, ${ty}px) scale(${s})`,
      clipPath: `inset(${hy}px 0px ${bottom}px 0px round ${10 / s}px)`,
    };
  };
  const FULL = { transform: "translate(0px, 0px) scale(1)", clipPath: "inset(0px 0px 0px 0px round 0px)" };

  const onOpen = (i: number) => {
    if (open !== null) return;
    pendingOpen.current = true;
    setShown(i);
    setOpen(i);
  };

  // open: runs after the detail is in the DOM (F: card rect, L: detail rect, I: pose, P: animate)
  useLayoutEffect(() => {
    if (!pendingOpen.current || open === null) return;
    pendingOpen.current = false;
    const d = detailRef.current!;
    const k = lab.kRef.current;
    if (lab.reducedRef.current) {
      d.animate({ opacity: [0, 1] }, { duration: 150 * k, easing: "linear" });
      return;
    }
    const pose = cardPose(open);
    ghostRef.current?.style.setProperty("--inv", String(1 / pose.s));
    d.animate([{ transform: pose.transform, clipPath: pose.clipPath }, FULL], { duration: 300 * k, easing: M3 });
    bodyRef.current?.animate({ opacity: [0, 1] }, { duration: 225 * k, delay: 75 * k, easing: "linear", fill: "backwards" });
    ghostRef.current?.animate({ opacity: [1, 0] }, { duration: 90 * k, easing: "linear", fill: "forwards" });
    backRef.current?.animate({ opacity: [0, 1] }, { duration: 150 * k, delay: 150 * k, fill: "backwards" });
    requestAnimationFrame(() => backRef.current?.focus({ preventScroll: true }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const back = () => {
    const i = open;
    const d = detailRef.current;
    if (i === null || !d) return;
    const k = lab.kRef.current;
    // interrupt-safe: start from wherever the container is right now
    [d, bodyRef.current, ghostRef.current, backRef.current].forEach((el) => el && freezeAnimations(el));
    const done = () => {
      setOpen(null);
      setShown(null);
      // after React drops `inert` from the grid
      requestAnimationFrame(() => cardRefs.current[i]?.focus({ preventScroll: true }));
    };
    if (lab.reducedRef.current) {
      d.animate({ opacity: 0 }, { duration: 150 * k, easing: "linear", fill: "forwards" }).finished.then(done, () => {});
      return;
    }
    const pose = cardPose(i);
    ghostRef.current?.style.setProperty("--inv", String(1 / pose.s));
    bodyRef.current?.animate({ opacity: 0 }, { duration: 75 * k, easing: "linear", fill: "forwards" });
    backRef.current?.animate({ opacity: 0 }, { duration: 75 * k, fill: "forwards" });
    ghostRef.current?.animate({ opacity: 1 }, { duration: 100 * k, delay: 150 * k, easing: "linear", fill: "forwards" });
    d.animate({ transform: pose.transform, clipPath: pose.clipPath }, { duration: 250 * k, easing: M3, fill: "forwards" }).finished.then(done, () => {});
  };

  const tap5 = () => {
    if (open !== null) return;
    cardRefs.current[4]?.scrollIntoView({ block: "center" });
    t.current = window.setTimeout(() => onOpen(4), 250);
  };

  return (
    <div className="mct-root" {...lab.rootProps}>
      <div ref={appRef} className="mct-app">
        {/* the grid stays mounted underneath, so Back lands on the same scroll position */}
        <div className="mct-under" inert={open !== null}>
          <Grid onOpen={onOpen} openIdx={shown} scrollRef={gridRef} cardRefs={cardRefs} />
        </div>
        {open !== null && (
          <div ref={detailRef} className="mct-detail mct-detail--good" role="dialog" aria-label={FILES[open].name}>
            <div ref={heroRef} className="mct-hero">
              <Art i={open} />
              <button ref={backRef} type="button" className="mct-back" onClick={back} aria-label="Back to files">
                <Icon name="arrow-left" size={18} />
              </button>
              {/* the card's own caption, counter-scaled, crossfades into the page title */}
              <div ref={ghostRef} className="mct-ghost" aria-hidden>
                {FILES[open].name}
              </div>
            </div>
            <div ref={bodyRef} className="mct-dbody">
              <DetailBody i={open} />
            </div>
          </div>
        )}
      </div>
      <MotionLab
        lab={lab}
        compact
        chip={
          lab.reduced ? (
            <>
              reduced: <i>150ms crossfade</i>, no travel · scroll kept
            </>
          ) : (
            <>
              <i>translate·scale·clip-path 300ms (.2,0,0,1)</i>, back 250ms ≈ view-transition-name
            </>
          )
        }
      >
        <span className="mct-tap5">
          <LabButton onClick={tap5}>Tap card 5</LabButton>
        </span>
        <LabButton onClick={back}>Back</LabButton>
      </MotionLab>
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Scroll the grid a little, open a file, then go Back. Which side brings you back to the card you opened?",
  frame: "phone-web",
};
