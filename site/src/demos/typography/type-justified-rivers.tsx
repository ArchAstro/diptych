import { Fragment, useLayoutEffect, useRef, useState, type RefObject } from "react";
import "./type-justified-rivers.css";
import { Avatar } from "../kit/primitives";
import { Icon } from "../kit/Icon";
import type { DemoModule } from "../registry";
import { DemoStrip, Meter, StripToggle } from "./typ-shared";

const NOTES = [
  {
    who: "priya",
    when: "Dec 4",
    tag: "Mobile onboarding",
    text: "Onboarding now supports right-to-left layouts and full internationalization of every checklist step. Invites can be sent to teammates in a different workspace region.",
  },
  {
    who: "tomas",
    when: "Dec 3",
    tag: "Billing v2",
    text: "Invoices show the correct currency symbol for all supported locales. Details and the migration checklist are at relay.app/changelog/2026-12 for administrators.",
  },
  {
    who: "mina",
    when: "Dec 1",
    tag: "Infra hardening",
    text: "Public API tokens are now rate-limited per workspace, with configurable thresholds and notifications when a token approaches its limit.",
  },
];

interface Gap {
  x: number;
  y: number;
  w: number;
  h: number;
  r: number;
}

/** Measures every inter-word gap in the column; gaps much wider than a normal space are "rivers". */
function useGaps(ref: RefObject<HTMLDivElement | null>) {
  const [gaps, setGaps] = useState<Gap[]>([]);
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    const calc = () => {
      const base = root.getBoundingClientRect();
      // the site may scale the frame with a transform; convert client px back to layout px
      const k = root.offsetWidth ? base.width / root.offsetWidth : 1;
      const out: Gap[] = [];
      root.querySelectorAll<HTMLElement>("[data-para]").forEach((p) => {
        const words = Array.from(p.querySelectorAll<HTMLElement>("[data-w]"));
        // normal space width for this paragraph's font
        const probe = document.createElement("span");
        probe.textContent = " ";
        p.appendChild(probe);
        const space = probe.getBoundingClientRect().width / k || 4;
        p.removeChild(probe);
        for (let i = 0; i < words.length - 1; i++) {
          // a hyphenated word can span two lines: use the fragment next to the gap
          const ra = words[i].getClientRects();
          const rb = words[i + 1].getClientRects();
          const a = ra[ra.length - 1];
          const b = rb[0];
          if (!a || !b) continue;
          if (Math.abs(a.top - b.top) > 2) continue; // line break between them
          const w = (b.left - a.right) / k;
          out.push({ x: (a.right - base.left) / k + root.scrollLeft, y: (a.top - base.top) / k + root.scrollTop, w, h: a.height / k, r: w / space });
        }
      });
      setGaps(out);
    };
    calc();
    const ro = new ResizeObserver(calc);
    ro.observe(root);
    document.fonts?.ready.then(calc);
    return () => ro.disconnect();
  }, [ref]);
  return gaps;
}

function Words({ text }: { text: string }) {
  const parts = text.split(" ");
  return (
    <>
      {parts.map((w, i) => (
        <Fragment key={i}>
          <span data-w>{w}</span>
          {i < parts.length - 1 ? " " : null}
        </Fragment>
      ))}
    </>
  );
}

function Panel({ v }: { v: "bad" | "good" }) {
  const ref = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState(v === "bad");
  const gaps = useGaps(ref);
  const worst = gaps.reduce((m, g) => Math.max(m, g.r), 1);
  const rivers = gaps.filter((g) => g.r >= 1.8).length;
  return (
    <div className={`tjr-root tjr-${v}`}>
      <header className="tjr-top">
        <Icon name="chevron-left" size={18} />
        <span className="tjr-top__title">Release notes</span>
        <Icon name="bell" size={18} />
      </header>
      <div className="tjr-scroll" ref={ref}>
        <h1 className="tjr-h">What’s new in Relay</h1>
        {NOTES.map((n) => (
          <article className="tjr-note" key={n.tag}>
            <div className="tjr-note__meta">
              <Avatar id={n.who} size={18} />
              <span className="tjr-tag">{n.tag}</span>
              <span className="tjr-when">{n.when}</span>
            </div>
            <p className="tjr-p" data-para lang="en">
              <Words text={n.text} />
            </p>
          </article>
        ))}
        {show && (
          <div className="tjr-overlay" aria-hidden>
            {gaps
              .filter((g) => g.r >= 1.35)
              .map((g, i) => (
                <span
                  key={i}
                  className="tjr-gap"
                  style={{ left: g.x, top: g.y, width: g.w, height: g.h, opacity: Math.min(1, (g.r - 1.2) / 1.6) }}
                />
              ))}
          </div>
        )}
      </div>
      <DemoStrip bottom>
        <StripToggle on={show} onChange={setShow}>
          Highlight rivers
        </StripToggle>
        <span className="dk-grow" />
        <Meter tone={worst >= 1.8 ? "bad" : "good"}>
          {rivers > 0 ? `${rivers} wide gaps · ${worst.toFixed(1)}×` : `max gap ${worst.toFixed(1)}×`}
        </Meter>
      </DemoStrip>
    </div>
  );
}

export function Bad() {
  return <Panel v="bad" />;
}
export function Good() {
  return <Panel v="good" />;
}

export const meta: DemoModule["meta"] = {
  hint: "Read a paragraph in each, then toggle Highlight rivers to see where justification stretched the word gaps.",
  frame: "phone-web",
};
