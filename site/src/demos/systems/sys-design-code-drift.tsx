import { useRef, useState, type CSSProperties, type PointerEvent as RPointerEvent } from "react";
import "./sys-design-code-drift.css";
import { Icon } from "../kit/Icon";
import type { DemoModule } from "../registry";
import { DemoStrip, DSwitch, Meter } from "./sys-shared";

interface DSpec {
  pad: number;
  radius: number;
  titleSize: number;
  titleWeight: number;
  helper: string;
  inputH: number;
  gap: number;
  primaryFirst: boolean;
  align: "flex-end" | "flex-start";
  primaryLabel: string;
  close: boolean;
}
const SPEC: DSpec = {
  pad: 24,
  radius: 12,
  titleSize: 18,
  titleWeight: 600,
  helper: "#6B7280",
  inputH: 36,
  gap: 16,
  primaryFirst: false,
  align: "flex-end",
  primaryLabel: "Create project",
  close: true,
};
const SHIPPED: DSpec = {
  pad: 20,
  radius: 8,
  titleSize: 20,
  titleWeight: 700,
  helper: "#9CA3AF",
  inputH: 40,
  gap: 12,
  primaryFirst: true,
  align: "flex-start",
  primaryLabel: "Create",
  close: false,
};

function Dialog({ s }: { s: DSpec }) {
  const primary = (
    <span key="p" className="sysdr-btn sysdr-btn--p">
      {s.primaryLabel}
    </span>
  );
  const cancel = (
    <span key="c" className="sysdr-btn">
      Cancel
    </span>
  );
  return (
    <div className="sysdr-dlg" style={{ padding: s.pad, borderRadius: s.radius, gap: s.gap } as CSSProperties}>
      <div className="sysdr-dlg__head">
        <div className="sysdr-dlg__t" style={{ fontSize: s.titleSize, fontWeight: s.titleWeight }}>
          Create project
        </div>
        {s.close && <Icon name="x" size={16} className="sysdr-close" />}
      </div>
      <div className="sysdr-help" style={{ color: s.helper }}>
        Projects group issues and milestones.
      </div>
      <div className="sysdr-field">
        <span className="sysdr-lbl">Name</span>
        <span className="sysdr-in" style={{ height: s.inputH }}>
          Atlas launch
        </span>
      </div>
      <div className="sysdr-field">
        <span className="sysdr-lbl">Team</span>
        <span className="sysdr-in" style={{ height: s.inputH }}>
          Growth <Icon name="chevron-down" size={14} />
        </span>
      </div>
      <div className="sysdr-foot" style={{ justifyContent: s.align }}>
        {s.primaryFirst ? [primary, cancel] : [cancel, primary]}
      </div>
    </div>
  );
}

const DIFFS: { n: number; what: string; spec: string; code: string; x: number; y: number }[] = [
  { n: 1, what: "Padding", spec: "24", code: "20", x: 4, y: 12 },
  { n: 2, what: "Title", spec: "18/600", code: "20/700", x: 40, y: 10 },
  { n: 3, what: "Close button", spec: "shown", code: "missing", x: 92, y: 10 },
  { n: 4, what: "Helper text", spec: "#6B7280", code: "#9CA3AF", x: 60, y: 24 },
  { n: 5, what: "Field gap", spec: "16", code: "12", x: 92, y: 33 },
  { n: 6, what: "Input height", spec: "36", code: "40", x: 92, y: 48 },
  { n: 7, what: "Radius", spec: "12", code: "8", x: 99, y: 99 },
  { n: 8, what: "Primary position", spec: "right", code: "left", x: 10, y: 80 },
  { n: 9, what: "Primary label", spec: "Create project", code: "Create", x: 86, y: 80 },
];

function Stage({ shipped, diff, pins }: { shipped: DSpec; diff: boolean; pins: boolean }) {
  const [pos, setPos] = useState(32);
  const ref = useRef<HTMLDivElement>(null);
  const drag = useRef(false);
  const move = (e: RPointerEvent) => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    setPos(Math.max(0, Math.min(100, ((e.clientX - r.left) / r.width) * 100)));
  };
  return (
    <div
      className={`sysdr-stage ${diff ? "is-diff" : ""}`}
      ref={ref}
      onPointerDown={(e) => {
        if (diff) return;
        drag.current = true;
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
        move(e);
      }}
      onPointerMove={(e) => drag.current && move(e)}
      onPointerUp={() => (drag.current = false)}
    >
      <div className="sysdr-layer sysdr-layer--spec">
        <Dialog s={SPEC} />
      </div>
      <div className="sysdr-layer sysdr-layer--code" style={diff ? undefined : { clipPath: `inset(0 0 0 ${pos}%)` }}>
        <Dialog s={shipped} />
      </div>
      {diff && <div className="sysdr-tint" aria-hidden />}
      {diff && !pins && (
        <span className="sysdr-zero">
          <Icon name="check" size={12} stroke={2.4} /> 0 px differ
        </span>
      )}
      {diff && pins && (
        <div className="sysdr-pins" aria-hidden>
          <div className="sysdr-pinbox">
            {DIFFS.map((d) => (
              <i key={d.n} style={{ left: `${d.x}%`, top: `${d.y}%` }}>
                {d.n}
              </i>
            ))}
          </div>
        </div>
      )}
      {!diff && (
        <>
          <span className="sysdr-tag sysdr-tag--l">
            <Icon name="grid" size={11} /> Figma · approved
          </span>
          <span className="sysdr-tag sysdr-tag--r">
            <Icon name="globe" size={11} /> Shipped · prod
          </span>
          <div
            className="sysdr-handle"
            style={{ left: `${pos}%` }}
            role="slider"
            tabIndex={0}
            aria-label="Wipe between spec and shipped"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(pos)}
            onKeyDown={(e) => {
              if (e.key === "ArrowLeft") setPos((p) => Math.max(0, p - 5));
              if (e.key === "ArrowRight") setPos((p) => Math.min(100, p + 5));
            }}
          >
            <span>
              <Icon name="chevron-left" size={11} stroke={2.4} />
              <Icon name="chevron-right" size={11} stroke={2.4} />
            </span>
          </div>
        </>
      )}
    </div>
  );
}

export function Bad() {
  const [diff, setDiff] = useState(false);
  return (
    <div className="sysdr-root">
      <div className="sysdr-body">
        <Stage shipped={SHIPPED} diff={diff} pins />
        <aside className="sysdr-list" aria-label="Discrepancies">
          <div className="sysdr-lh">
            <b>Spec vs shipped</b>
            <Meter tone="bad">9 discrepancies</Meter>
          </div>
          <ol>
            {DIFFS.map((d) => (
              <li key={d.n}>
                <i>{d.n}</i>
                <span className="sysdr-what">{d.what}</span>
                <code className="sysdr-s">{d.spec}</code>
                <span className="sysdr-ar">→</span>
                <code className="sysdr-c">{d.code}</code>
              </li>
            ))}
          </ol>
        </aside>
      </div>
      <DemoStrip>
        <DSwitch on={diff} onChange={setDiff}>
          Difference blend
        </DSwitch>
        <span className="sysdr-tip">{diff ? "Magenta = pixels that differ" : "Drag the handle across the dialog"}</span>
      </DemoStrip>
    </div>
  );
}

export function Good() {
  const [diff, setDiff] = useState(false);
  return (
    <div className="sysdr-root sysdr-good">
      <div className="sysdr-body">
        <Stage shipped={SPEC} diff={diff} pins={false} />
        <aside className="sysdr-list" aria-label="Parity">
          <div className="sysdr-lh">
            <b>Spec vs shipped</b>
            <Meter tone="good" icon={<Icon name="check" size={12} stroke={2.4} />}>
              0 discrepancies
            </Meter>
          </div>
          <div className="sysdr-par">
            <div className="sysdr-parrow">
              <span className="sysdr-src">Figma</span>
              <code>Button · Size=md, Variant=solid</code>
            </div>
            <div className="sysdr-parrow">
              <span className="sysdr-src sysdr-src--code">Code</span>
              <code>{'<Button size="md" variant="solid">'}</code>
            </div>
            <div className="sysdr-parrow">
              <span className="sysdr-src">Both</span>
              <code>padding: space.inset.lg · radius.lg · text.muted</code>
            </div>
            <div className="sysdr-parrow">
              <span className="sysdr-src">Source</span>
              <code>tokens/core.tokens.json @ a41f9c2</code>
            </div>
          </div>
          <div className="sysdr-ci">
            <Icon name="check" size={13} stroke={2.4} /> Visual test passed · CreateProjectDialog.stories · 9:41 AM MST
          </div>
        </aside>
      </div>
      <DemoStrip>
        <DSwitch on={diff} onChange={setDiff}>
          Difference blend
        </DSwitch>
        <span className="sysdr-tip">{diff ? "Black = identical pixels" : "Drag the handle across the dialog"}</span>
      </DemoStrip>
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Drag the wipe handle across each dialog, then turn on Difference blend.",
  height: 540,
};
