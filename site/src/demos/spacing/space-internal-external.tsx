import { useRef, useState } from "react";
import "./space-internal-external.css";
import { Icon } from "../kit/Icon";
import { Avatar, useToast } from "../kit/primitives";
import { PEOPLE, type Person } from "../kit/data";
import type { DemoModule } from "../registry";
import { DemoStrip, OVERLAY_DEFAULT, Readout, SpanLayer, SpToggle, gap, spans, useMeasure, type Ctx, type Span } from "./sp-shared";

type Variant = "bad" | "good";
type Role = "Admin" | "Editor" | "Viewer";
const ROLES: Role[] = ["Admin", "Editor", "Viewer"];
const INITIAL: Record<string, Role> = { ada: "Admin", mina: "Admin", tomas: "Editor", priya: "Editor", sam: "Editor", leo: "Viewer" };
const GROUP_LABEL: Record<Role, string> = { Admin: "Admins", Editor: "Editors", Viewer: "Viewers" };

interface Ratios {
  items: Span[];
  person: number;
  group: number;
}

function measure(c: Ctx): Ratios {
  const out: (Span | null)[] = [];
  const rows = c.qa("[data-m=row]");
  let inner = 0;
  let between = 0;
  rows.forEach((row, i) => {
    const name = row.querySelector("[data-m=name]");
    const email = row.querySelector("[data-m=email]");
    const s = gap(c, name, email, "y", { tone: "inner", side: "end" });
    if (s && i === 0) inner = s.v;
    out.push(s);
    out.push(gap(c, row.querySelector(".dk-avatar"), row.querySelector("[data-m=text]"), "x", { tone: "inner", side: "mid" }));
    const next = rows[i + 1];
    if (next && next.parentElement === row.parentElement) {
      const t = gap(c, email, next.querySelector("[data-m=name]"), "y", { tone: "outer", side: "end" });
      if (t && !between) between = t.v;
      out.push(t);
    }
  });
  let above = 0;
  let below = 0;
  c.qa("[data-m=group]").forEach((g, gi) => {
    const h = g.querySelector("[data-m=gh]");
    const firstName = g.querySelector("[data-m=name]");
    const b = gap(c, h, firstName, "y", { tone: "outer", side: "start" });
    if (b && !below) below = b.v;
    out.push(b);
    if (gi > 0) {
      const prev = c.qa("[data-m=group]")[gi - 1];
      const emails = prev.querySelectorAll("[data-m=email]");
      const a = gap(c, emails[emails.length - 1] ?? null, h, "y", { tone: "outer", side: "start" });
      if (a && !above) above = a.v;
      out.push(a);
    }
  });
  return { items: spans(out), person: inner ? between / inner : 0, group: below ? above / below : 0 };
}

function MemberPanel({ v }: { v: Variant }) {
  const [on, setOn] = useState(OVERLAY_DEFAULT);
  const [roles, setRoles] = useState(INITIAL);
  const toast = useToast();
  const stage = useRef<HTMLDivElement>(null);
  const m = useMeasure(stage, on, measure, [roles]);

  const change = (p: Person, r: Role) => {
    setRoles((cur) => ({ ...cur, [p.id]: r }));
    toast.show(
      <>
        {p.name} is now {r === "Admin" ? "an" : "a"} {r}
      </>,
    );
  };

  const fmt = (n: number) => `${n.toFixed(n >= 10 ? 0 : 1)}×`;
  return (
    <div className={`sp-root sie-root sie-${v}`}>
      <div className="sp-stage" ref={stage}>
        <div className="sie-scroll">
          <div className="sie-head">
            <div>
              <h2 className="sie-title">Members</h2>
              <p className="sie-sub">6 people in Halcyon Labs</p>
            </div>
            <button type="button" className="dk-btn dk-btn--primary">
              <Icon name="plus" size={14} stroke={2} /> Invite
            </button>
          </div>
          {ROLES.map((role) => {
            const members = PEOPLE.filter((p) => roles[p.id] === role);
            if (!members.length) return null;
            return (
              <section key={role} className="sie-group" data-m="group" aria-labelledby={`${v}-gh-${role}`}>
                <h3 className="sie-gh" id={`${v}-gh-${role}`} data-m="gh">
                  {GROUP_LABEL[role]} <span className="sie-count">{members.length}</span>
                </h3>
                <ul className="sie-list">
                  {members.map((p) => (
                    <li key={p.id} className="sie-row" data-m="row">
                      <Avatar p={p} size={32} />
                      <div className="sie-text" data-m="text">
                        <div className="sie-name" data-m="name">
                          {p.name}
                          {p.id === "mina" ? <span className="sie-you">You</span> : null}
                        </div>
                        <div className="sie-email" data-m="email">
                          {p.email}
                        </div>
                      </div>
                      <select
                        className="sie-role"
                        aria-label={`Role for ${p.name}`}
                        value={roles[p.id]}
                        onChange={(e) => change(p, e.target.value as Role)}
                      >
                        {ROLES.map((r) => (
                          <option key={r}>{r}</option>
                        ))}
                      </select>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
        <SpanLayer items={m?.items ?? null} />
        {toast.node}
      </div>
      <DemoStrip
        readout={
          m ? (
            <>
              <Readout tone={m.person >= 1.5 ? "good" : "bad"}>person {fmt(m.person)}</Readout>
              <Readout tone={m.group >= 1.5 ? "good" : "bad"}>group {fmt(m.group)}</Readout>
            </>
          ) : undefined
        }
      >
        <SpToggle on={on} onChange={setOn}>
          Show spacing
        </SpToggle>
        {on && (
          <span className="sie-legend">
            <i className="is-inner" /> inner <i className="is-outer" /> outer
          </span>
        )}
      </DemoStrip>
    </div>
  );
}

export function Bad() {
  return <MemberPanel v="bad" />;
}
export function Good() {
  return <MemberPanel v="good" />;
}

export const meta: DemoModule["meta"] = {
  hint: "Whose email is tomas@halcyon.test? Answer at a glance, then turn on Show spacing and read the outer/inner ratios.",
  height: 540,
};
