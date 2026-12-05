import { useEffect, useRef, useState } from "react";
import "./feedback-permission-denied.css";
import { Icon } from "../kit/Icon";
import { Avatar, Note } from "../kit/primitives";
import { person } from "../kit/data";
import type { DemoModule } from "../registry";
import { DemoControl, Spinner, useTimeouts } from "./fb-shared";

const OWNER = person("priya");
const ME_ = person("tomas");
const ACCOUNTS = [ME_.email, "tomas.reyes@gmail.test"];
const DOC = "Q3 Roadmap";

function Chat({ onOpen }: { onOpen: () => void }) {
  return (
    <div className="pdn-chat">
      <header className="pdn-chat__head">
        <Icon name="hash" size={15} /> planning
      </header>
      <div className="pdn-msgs">
        <div className="pdn-msg">
          <Avatar id="ada" size={28} />
          <div>
            <div className="pdn-msg__meta">
              <b>Ada Okafor</b> 10:02 AM
            </div>
            <p>Can everyone skim the roadmap before Thursday?</p>
          </div>
        </div>
        <div className="pdn-msg">
          <Avatar p={OWNER} size={28} />
          <div>
            <div className="pdn-msg__meta">
              <b>{OWNER.name}</b> 10:04 AM
            </div>
            <p>
              Here it is →{" "}
              <button className="pdn-link" onClick={onOpen}>
                relay.app/halcyon/docs/q3-roadmap
              </button>
            </p>
            <div className="pdn-unfurl">
              <Icon name="file" size={16} />
              <div>
                <b>{DOC}</b>
                <div className="dk-faint dk-small">Relay doc · Halcyon Labs</div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="pdn-compose">Message #planning</div>
    </div>
  );
}

function DocPage() {
  return (
    <div className="pdn-doc">
      <div className="dk-faint dk-small">Docs / {DOC}</div>
      <h2>{DOC}</h2>
      <p className="dk-muted">Owner: {OWNER.name} · You can view</p>
      <ol>
        <li>Atlas launch to 50 beta workspaces</li>
        <li>Billing v2: proration + dunning</li>
        <li>Infra hardening: SSO enforcement, API rate limits</li>
      </ol>
    </div>
  );
}

/* ─────────────────────────── Bad ─────────────────────────── */

export function Bad() {
  const [page, setPage] = useState<"chat" | "denied">("chat");
  const [note, setNote] = useState(false);
  const later = useTimeouts();
  return (
    <div className="pdn">
      {page === "chat" ? (
        <Chat
          onOpen={() => {
            setPage("denied");
            later(() => setNote(true), 900);
          }}
        />
      ) : (
        <div className="pdn-403">
          <h1>403 Forbidden</h1>
          <p>You don’t have permission to access this resource.</p>
          <hr />
          <span className="pdn-403__srv">relay-web</span>
        </div>
      )}
      {note && (
        <Note tone="bad">
          Who owns this? Which account are you signed in as? Nothing here helps — back to chat to ask around.
        </Note>
      )}
    </div>
  );
}

/* ─────────────────────────── Good ────────────────────────── */

type Stage = "chat" | "need" | "sending" | "sent" | "pending" | "owner" | "granted";

export function Good() {
  const [stage, setStage] = useState<Stage>("chat");
  const [account, setAccount] = useState(ACCOUNTS[0]);
  const [acctMenu, setAcctMenu] = useState(false);
  const [msg, setMsg] = useState("");
  const [role, setRole] = useState("Viewer");
  const [roleMenu, setRoleMenu] = useState(false);
  const [decision, setDecision] = useState<null | "approved" | "denied">(null);
  const later = useTimeouts();
  const acctBtn = useRef<HTMLButtonElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (stage === "sent" || stage === "pending") heading.current?.focus({ preventScroll: true });
  }, [stage]);

  const send = () => {
    setStage("sending");
    later(() => setStage("sent"), 800);
  };
  const message = msg.trim() || `Hi ${OWNER.name.split(" ")[0]}, need this for planning`;

  let body;
  if (stage === "chat") body = <Chat onOpen={() => setStage("need")} />;
  else if (stage === "granted") body = <DocPage />;
  else if (stage === "owner")
    body = (
      <div className="pdn-owner">
        <header className="dk-shell__header">
          <Avatar p={OWNER} size={22} />
          <b>{OWNER.name}’s Inbox</b>
        </header>
        <ul className="pdn-inbox">
          <li className="pdn-req">
            <Avatar p={ME_} size={30} />
            <div className="dk-grow" style={{ minWidth: 0 }}>
              <div>
                <b>{ME_.name}</b> requested access to <b>{DOC}</b>
              </div>
              <div className="dk-faint dk-small">{account} · 2h ago</div>
              <blockquote>“{message}”</blockquote>
              {decision ? (
                <div className={`pdn-decided ${decision === "denied" ? "is-denied" : ""}`} role="status">
                  <Icon name={decision === "approved" ? "check" : "x"} size={14} />
                  {decision === "approved" ? `Approved as ${role}. ${ME_.name.split(" ")[0]} was notified.` : "Denied. Tomás was told to ask you directly."}
                </div>
              ) : (
                <div className="dk-row pdn-req__acts">
                  <div className="pdn-split">
                    <button className="dk-btn dk-btn--primary" onClick={() => setDecision("approved")}>
                      Approve as {role}
                    </button>
                    <button
                      className="dk-btn dk-btn--primary dk-btn--icon"
                      aria-label="Choose role"
                      aria-haspopup="menu"
                      aria-expanded={roleMenu}
                      onClick={() => setRoleMenu((o) => !o)}
                    >
                      <Icon name="chevron-down" size={14} />
                    </button>
                    {roleMenu && (
                      <div className="dk-menu pdn-rolemenu" role="menu" onKeyDown={(e) => e.key === "Escape" && setRoleMenu(false)}>
                        {["Viewer", "Commenter", "Editor"].map((r) => (
                          <button
                            key={r}
                            role="menuitemradio"
                            aria-checked={role === r}
                            className="dk-menu__item"
                            autoFocus={role === r}
                            onClick={() => {
                              setRole(r);
                              setRoleMenu(false);
                            }}
                          >
                            {r}
                            {role === r && <Icon name="check" size={14} className="pdn-check" />}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                  <button className="dk-btn" onClick={() => setDecision("denied")}>
                    Deny
                  </button>
                </div>
              )}
            </div>
          </li>
        </ul>
      </div>
    );
  else
    body = (
      <div className="pdn-wrap">
        <div className="pdn-card">
          <span className="pdn-lock">
            <Icon name="lock" size={22} />
          </span>
          {stage === "sent" || stage === "pending" ? (
            <>
              <h2 ref={heading} tabIndex={-1}>
                {stage === "sent" ? "Request sent" : "Request pending"}
              </h2>
              <p className="dk-muted" role="status">
                {stage === "sent" ? (
                  <>
                    Sent to <b>{OWNER.name}</b> (owner). We’ll email you at {account} when it’s approved.
                  </>
                ) : (
                  <>
                    Sent to <b>{OWNER.name}</b> 2h ago. You’ll get an email at {account} when she responds.
                  </>
                )}
              </p>
              {stage === "pending" && <span className="dk-badge dk-badge--warn">Pending · sent 2h ago</span>}
            </>
          ) : (
            <>
              <h2>You need access to “{DOC}”</h2>
              <div className="pdn-acct">
                Signed in as <b>{account}</b> ·{" "}
                <span className="pdn-acctwrap">
                  <button ref={acctBtn} className="pdn-textbtn" aria-haspopup="menu" aria-expanded={acctMenu} onClick={() => setAcctMenu((o) => !o)}>
                    Switch account
                  </button>
                  {acctMenu && (
                    <div className="dk-menu pdn-acctmenu" role="menu" onKeyDown={(e) => e.key === "Escape" && (setAcctMenu(false), acctBtn.current?.focus())}>
                      {ACCOUNTS.map((a) => (
                        <button
                          key={a}
                          role="menuitemradio"
                          aria-checked={a === account}
                          className="dk-menu__item"
                          autoFocus={a === account}
                          onClick={() => {
                            setAccount(a);
                            setAcctMenu(false);
                          }}
                        >
                          <Avatar p={ME_} size={18} />
                          <span className="dk-grow">{a}</span>
                          {a === account && <Icon name="check" size={14} />}
                        </button>
                      ))}
                    </div>
                  )}
                </span>
              </div>
              {account !== ACCOUNTS[0] && (
                <p className="pdn-warn">
                  <Icon name="alert" size={14} /> This is a personal account. Halcyon Labs docs are usually shared with {ACCOUNTS[0]}.
                </p>
              )}
              <form
                className="pdn-form"
                onSubmit={(e) => {
                  e.preventDefault();
                  send();
                }}
              >
                <label className="dk-label" htmlFor="pdn-msg">
                  Message to {OWNER.name} (owner)
                </label>
                <textarea
                  id="pdn-msg"
                  className="dk-input"
                  rows={2}
                  placeholder={`Hi ${OWNER.name.split(" ")[0]}, need this for planning`}
                  value={msg}
                  onChange={(e) => setMsg(e.target.value)}
                  disabled={stage === "sending"}
                />
                <button className="dk-btn dk-btn--primary" type="submit" disabled={stage === "sending"}>
                  {stage === "sending" ? (
                    <>
                      <Spinner size={12} /> Sending…
                    </>
                  ) : (
                    "Request access"
                  )}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    );

  return (
    <div className="pdn">
      {body}
      {(stage === "sent" || stage === "pending" || stage === "owner") && (
        <div className="pdn-ctl">
          <DemoControl>
            {stage === "sent" && <button onClick={() => setStage("pending")}>⏩ Revisit the link 2h later</button>}
            {stage !== "owner" && <button onClick={() => setStage("owner")}>See {OWNER.name.split(" ")[0]}’s side →</button>}
            {stage === "owner" && (
              <button onClick={() => setStage(decision === "approved" ? "granted" : "pending")}>
                ← Back to {ME_.name.split(" ")[0]}
              </button>
            )}
          </DemoControl>
        </div>
      )}
      {stage === "granted" && <Note tone="good">{OWNER.name.split(" ")[0]} approved from her inbox; Tomás lands straight in the doc. Nobody had to hunt for the owner in chat.</Note>}
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Click Priya’s roadmap link — you don’t have access. Try to get in.",
  height: 460,
};
