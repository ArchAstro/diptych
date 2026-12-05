import { useEffect, useRef, useState, type ReactNode } from "react";
import "./color-disabled-state.css";
import { Icon } from "../kit/Icon";
import { Avatar, Note, useToast } from "../kit/primitives";
import { PEOPLE } from "../kit/data";
import type { DemoModule } from "../registry";
import { contrast, fmtRatio, neutralForContrast } from "./color-shared";
import { DemoStrip, Meter, Ratio, Seg } from "./color-shared-ui";

const ACCENT = "#1a73d5";
const VIEWER = PEOPLE[2]; // Tomás, Member
const OWNER = PEOPLE[0]; // Ada, Owner

function Page({ invite, onSave }: { invite: ReactNode; onSave: () => void }) {
  const [name, setName] = useState("Platform");
  return (
    <div className="dis-main">
      <div className="dis-viewer">
        <Avatar p={VIEWER} size={18} /> Viewing as {VIEWER.name} · <b>Member</b>
      </div>
      <h2>Team settings</h2>
      <div className="dk-field">
        <label className="dk-label" htmlFor="dis-name">
          Team name
        </label>
        <input id="dis-name" className="dk-input" value={name} onChange={(e) => setName(e.target.value)} />
      </div>
      <div className="dis-members">
        <div className="dis-members__head">
          <span className="dk-label">Members</span>
          <span className="dk-faint dk-small">4</span>
        </div>
        {PEOPLE.slice(0, 4).map((p) => (
          <div key={p.id} className="dis-member">
            <Avatar p={p} size={22} />
            <span className="dk-grow dk-truncate">{p.name}</span>
            <span className="dk-faint dk-small">{p.role}</span>
          </div>
        ))}
      </div>
      <div className="dis-actions">
        {invite}
        <span className="dk-grow" />
        <button className="dis-save" onClick={onSave}>
          Save changes
        </button>
      </div>
    </div>
  );
}

/* ─────────────── Bad ─────────────── */
type V = "faint" | "similar";
export function Bad() {
  const [v, setV] = useState<V>("faint");
  const [dead, setDead] = useState(0);
  const toast = useToast();
  useEffect(() => setDead(0), [v]);
  const fg = v === "faint" ? "#d1d5db" : "#ffffff";
  const bg = v === "faint" ? "#f3f4f6" : "#3c88db"; // #1a73d5 at 85% opacity over white
  return (
    <div className="dis-root">
      <Page
        onSave={() => toast.show("Team settings saved")}
        invite={
          v === "faint" ? (
            <button className="dis-bad-faint" disabled>
              <Icon name="plus" size={13} /> Invite member
            </button>
          ) : (
            <button className="dis-bad-similar" onClick={() => setDead((n) => n + 1)}>
              <Icon name="plus" size={13} stroke={2.2} /> Invite member
            </button>
          )
        }
      />
      {v === "similar" && dead > 0 && (
        <Note tone="bad">Clicked {dead}× and nothing happened. It looked enabled, and nothing says why it isn’t.</Note>
      )}
      {v === "faint" && <Note tone="bad">Is there an Invite button? Label {fmtRatio(contrast(fg, bg))}:1, fill {fmtRatio(contrast(bg, "#fff"))}:1 against the page.</Note>}
      {toast.node}
      <DemoStrip>
        <Seg
          label="Variant"
          value={v}
          onChange={setV}
          options={[
            { id: "faint", label: "A · too faint" },
            { id: "similar", label: "B · too similar" },
          ]}
        />
        <span className="dis-strip-ratio">
          Label <Ratio fg={fg} bg={bg} min={2.5} />
        </span>
      </DemoStrip>
    </div>
  );
}

/* ─────────────── Good ─────────────── */
const FILL = "#eceef1";
export function Good() {
  const [target, setTarget] = useState(2.79);
  const [tip, setTip] = useState(false);
  const tipTimer = useRef<number | undefined>(undefined);
  const toast = useToast();
  useEffect(() => () => window.clearTimeout(tipTimer.current), []);
  const fg = target === 2.79 ? "#8b8f96" : neutralForContrast(FILL, target, 260, 0.008);
  const r = contrast(fg, FILL);
  const zone = r < 2.5 ? "faint" : r > 3.2 ? "strong" : "sweet";
  const show = () => {
    window.clearTimeout(tipTimer.current);
    setTip(true);
  };
  const hide = () => {
    tipTimer.current = window.setTimeout(() => setTip(false), 80);
  };
  return (
    <div className="dis-root">
      <Page
        onSave={() => toast.show("Team settings saved")}
        invite={
          <span className="dis-tipwrap">
            <button
              className="dis-good-disabled"
              aria-disabled="true"
              aria-describedby="dis-tip"
              style={{ color: fg }}
              onPointerEnter={show}
              onPointerLeave={hide}
              onFocus={show}
              onBlur={hide}
              onClick={show}
            >
              <Icon name="lock" size={13} /> Invite member
            </button>
            <span id="dis-tip" role="tooltip" className={`dis-tip ${tip ? "is-on" : ""}`}>
              Only admins can invite. Ask {OWNER.name} (Owner).
            </span>
          </span>
        }
      />
      {zone === "strong" && <Note tone="bad">At {fmtRatio(r)}:1 the disabled button starts to look clickable.</Note>}
      {zone === "faint" && <Note tone="bad">Below ~2.5:1 people stop seeing the button at all.</Note>}
      {toast.node}
      <DemoStrip>
        <label className="dis-range">
          <span className="clr-strip__label">Disabled label</span>
          <span className="dis-range__track">
            <span className="dis-range__band" style={{ left: `${((2.5 - 1.2) / 3.6) * 100}%`, width: `${(0.5 / 3.6) * 100}%` }} />
            <input
              type="range"
              min={1.2}
              max={4.8}
              step={0.01}
              value={target}
              aria-label="Disabled label contrast"
              onChange={(e) => setTarget(Number(e.target.value))}
            />
          </span>
        </label>
        <Meter tone={zone === "sweet" ? "good" : "bad"}>
          {fmtRatio(r)}:1 {zone === "sweet" ? "· sweet spot" : zone === "faint" ? "· invisible" : "· looks enabled"}
        </Meter>
        <span className="dis-strip-ratio">
          Save <Ratio fg="#ffffff" bg={ACCENT} />
        </span>
      </DemoStrip>
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Try to invite someone in each. In Good, hover the locked button, then drag the contrast slider.",
  height: 440,
};
