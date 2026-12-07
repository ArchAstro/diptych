import "./onboard-permission-timing.css";
import { useEffect, useRef, useState } from "react";
import { Icon } from "../kit/Icon";
import { Avatar, IOSNav, IOSTabBar, Note, StatusDot, useToast } from "../kit/primitives";
import { ISSUES, person } from "../kit/data";
import type { DemoModule } from "../registry";

function useLater() {
  const ids = useRef<number[]>([]);
  useEffect(() => () => ids.current.forEach((t) => window.clearTimeout(t)), []);
  return (fn: () => void, ms: number) => {
    ids.current.push(window.setTimeout(fn, ms));
  };
}

/* ── mock iOS system alert ─────────────────────────────── */

interface AlertBtn {
  label: string;
  bold?: boolean;
  onPress: () => void;
}
function SystemAlert({
  title,
  message,
  buttons,
  stacked,
  autoFocus,
  onEscape,
}: {
  title: string;
  message: string;
  buttons: AlertBtn[];
  stacked?: boolean;
  autoFocus?: boolean;
  onEscape?: () => void;
}) {
  const first = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (autoFocus) first.current?.focus({ preventScroll: true });
  }, [autoFocus, title]);
  return (
    <div
      className="obperm-scrim"
      onKeyDown={(e) => {
        if (e.key === "Escape" && onEscape) {
          e.stopPropagation();
          onEscape();
        }
      }}
    >
      <div key={title} className="obperm-alert" role="alertdialog" aria-modal="true" aria-label={title} aria-describedby="obperm-alert-msg">
        <div className="obperm-alert__text">
          <p className="obperm-alert__title">{title}</p>
          <p className="obperm-alert__msg" id="obperm-alert-msg">{message}</p>
        </div>
        <div className={`obperm-alert__btns ${stacked ? "is-stacked" : ""}`}>
          {buttons.map((b, i) => (
            <button key={b.label} ref={i === 0 ? first : undefined} className={b.bold ? "is-bold" : ""} onClick={b.onPress}>
              {b.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────── Bad ─────────────────────────── */

const INBOX = [
  { who: "tomas", text: "mentioned you on REL-142", time: "9m" },
  { who: "ada", text: "assigned you REL-141", time: "34m" },
  { who: "priya", text: "commented on REL-139", time: "1h" },
  { who: "sam", text: "closed REL-130", time: "Yesterday" },
];

type BadStep = "launch" | "notif" | "location" | "tracking" | "app";

export function Bad() {
  const [step, setStep] = useState<BadStep>("launch");
  const [notifOn, setNotifOn] = useState<boolean | null>(null);
  const [note, setNote] = useState(false);
  const [tab, setTab] = useState("inbox");
  const later = useLater();

  useEffect(() => {
    const t = window.setTimeout(() => setStep("notif"), 450);
    return () => window.clearTimeout(t);
  }, []);

  const finish = () => {
    setStep("app");
    setNote(true);
    later(() => setNote(false), 5200);
  };

  if (step === "app") {
    return (
      <div className="obperm">
        <IOSNav title={tab === "inbox" ? "Inbox" : tab === "issues" ? "Issues" : "Settings"} large />
        {notifOn === false && (
          <div className="obperm-redbar" role="alert">
            <Icon name="alert" size={16} /> Notifications are off. You will miss updates.
          </div>
        )}
        <div className="obperm-body">
          {tab === "inbox" && (
            <div className="ios-list obperm-glist">
              {INBOX.map((n) => (
                <div key={n.text} className="ios-cell obperm-cell">
                  <Avatar id={n.who} size={30} />
                  <span className="dk-grow obperm-cell__text">
                    <b>{person(n.who).name.split(" ")[0]}</b> {n.text}
                  </span>
                  <span className="obperm-cell__time">{n.time}</span>
                </div>
              ))}
            </div>
          )}
        </div>
        <IOSTabBar
          items={[
            { id: "issues", label: "Issues", icon: "list" },
            { id: "inbox", label: "Inbox", icon: "inbox" },
            { id: "settings", label: "Settings", icon: "settings" },
          ]}
          active={tab}
          onChange={setTab}
        />
        {note && (
          <div className="obperm-noteslot">
            <Note tone="bad">
              Three system prompts before any content.{" "}
              {notifOn === false ? "Notifications: denied, and iOS will not ask again." : "None of them said what they were for."}
            </Note>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="obperm obperm--launch">
      <div className="obperm-splash">
        <span className="obperm-splash__logo">R</span>
      </div>
      {step === "notif" && (
        <SystemAlert
          title={"“Relay” Would Like to Send You Notifications"}
          message="Notifications may include alerts, sounds, and icon badges. These can be configured in Settings."
          buttons={[
            { label: "Don’t Allow", onPress: () => { setNotifOn(false); setStep("location"); } },
            { label: "Allow", bold: true, onPress: () => { setNotifOn(true); setStep("location"); } },
          ]}
        />
      )}
      {step === "location" && (
        <SystemAlert
          title={"Allow “Relay” to use your location?"}
          message="Relay uses your location to improve your experience."
          stacked
          buttons={[
            { label: "Allow Once", onPress: () => setStep("tracking") },
            { label: "Allow While Using App", onPress: () => setStep("tracking") },
            { label: "Don’t Allow", onPress: () => setStep("tracking") },
          ]}
        />
      )}
      {step === "tracking" && (
        <SystemAlert
          title={"Allow “Relay” to track your activity across other companies’ apps and websites?"}
          message="Your data will be used to deliver personalized content to you."
          stacked
          buttons={[
            { label: "Ask App Not to Track", onPress: finish },
            { label: "Allow", onPress: finish },
          ]}
        />
      )}
    </div>
  );
}

/* ─────────────────────────── Good ────────────────────────── */

const MINE = ISSUES.filter((i) => ["REL-139", "REL-137", "REL-121"].includes(i.key));
const DATES = [
  { id: "today", label: "Today", long: "Mon, Dec 7" },
  { id: "tomorrow", label: "Tomorrow", long: "Tue, Dec 8" },
  { id: "fri", label: "Fri, Dec 11", long: "Fri, Dec 11" },
];
type Perm = "unknown" | "granted" | "denied";

export function Good() {
  const [open, setOpen] = useState<string | null>(null);
  const [due, setDue] = useState<Record<string, string>>({});
  const [picker, setPicker] = useState(false);
  const [perm, setPerm] = useState<Perm>("unknown");
  const [alert, setAlert] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const toast = useToast(3600);
  const later = useLater();
  const continueBtn = useRef<HTMLButtonElement>(null);
  const reminderRow = useRef<HTMLDivElement>(null);
  const dueBtn = useRef<HTMLButtonElement>(null);
  const backBtn = useRef<HTMLButtonElement>(null);
  const rowRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const issue = MINE.find((i) => i.key === open);
  const dueId = issue ? due[issue.key] : undefined;
  const dueLong = DATES.find((d) => d.id === dueId)?.long;

  const answer = (allow: boolean) => {
    setAlert(false);
    setPerm(allow ? "granted" : "denied");
    setNote(allow ? "Asked once, right after a due date made it useful." : "Declined, and nothing else changed. The way back is one quiet link.");
    later(() => setNote(null), 4200);
    requestAnimationFrame(() => reminderRow.current?.focus({ preventScroll: true }));
  };

  const back = () => {
    const k = open;
    setOpen(null);
    setPicker(false);
    requestAnimationFrame(() => k && rowRefs.current[k]?.focus({ preventScroll: true }));
  };

  return (
    <div
      className="obperm"
      onKeyDown={(e) => {
        if (e.key !== "Escape" || alert) return;
        if (picker) {
          setPicker(false);
          dueBtn.current?.focus({ preventScroll: true });
        } else if (open) back();
      }}
    >
      {!issue ? (
        <>
          <IOSNav title="Issues" large />
          <div className="obperm-body">
            <div className="ios-list__header obperm-hdr">Assigned to you</div>
            <div className="ios-list obperm-glist">
              {MINE.map((i) => (
                <button
                  key={i.key}
                  ref={(el) => { rowRefs.current[i.key] = el; }}
                  className="ios-cell obperm-cell obperm-cellbtn"
                  onClick={() => {
                    setOpen(i.key);
                    requestAnimationFrame(() => backBtn.current?.focus({ preventScroll: true }));
                  }}
                >
                  <StatusDot status={i.status} />
                  <span className="dk-grow">
                    <span className="obperm-cell__title">{i.title}</span>
                    <span className="obperm-cell__sub">
                      {i.key}
                      {due[i.key] && ` · Due ${DATES.find((d) => d.id === due[i.key])?.long}`}
                    </span>
                  </span>
                  <Icon name="chevron-right" size={16} className="obperm-chev" />
                </button>
              ))}
            </div>
          </div>
        </>
      ) : (
        <>
          <IOSNav
            title={issue.key}
            left={
              <button ref={backBtn} className="ios-btn-text obperm-back" onClick={back}>
                <Icon name="chevron-left" size={20} stroke={2} /> Issues
              </button>
            }
          />
          <div className="obperm-body">
            <h2 className="obperm-title">{issue.title}</h2>
            <div className="ios-list obperm-glist">
              <div className="ios-cell obperm-prop">
                <span className="dk-grow">Status</span>
                <span className="obperm-prop__val"><StatusDot status={issue.status} /> {issue.status}</span>
              </div>
              <div className="ios-cell obperm-prop">
                <span className="dk-grow">Assignee</span>
                <span className="obperm-prop__val">{person(issue.assignee).name}</span>
              </div>
              <button
                ref={dueBtn}
                className="ios-cell obperm-prop obperm-cellbtn"
                aria-expanded={picker}
                aria-controls="obperm-dates"
                onClick={() => setPicker((p) => !p)}
              >
                <span className="dk-grow">Due date</span>
                <span className={`obperm-prop__val ${dueLong ? "is-set" : ""}`}>{dueLong ?? "None"}</span>
              </button>
              {picker && (
                <div id="obperm-dates" className="obperm-dates" role="radiogroup" aria-label="Due date">
                  {DATES.map((d) => (
                    <button
                      key={d.id}
                      role="radio"
                      aria-checked={dueId === d.id}
                      className="obperm-chip"
                      onClick={() => {
                        setDue((x) => ({ ...x, [issue.key]: d.id }));
                        setPicker(false);
                        requestAnimationFrame(() =>
                          (perm === "unknown" ? continueBtn.current : dueBtn.current)?.focus({ preventScroll: true }),
                        );
                      }}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
              )}
              {dueLong && perm !== "unknown" && (
                <div ref={reminderRow} tabIndex={-1} className="ios-cell obperm-prop obperm-reminder">
                  <Icon name="bell" size={17} className={perm === "granted" ? "obperm-bell is-on" : "obperm-bell"} />
                  <span className="dk-grow obperm-stack">
                    <span className={`obperm-variant ${perm === "granted" ? "" : "is-hidden"}`} aria-hidden={perm !== "granted"}>
                      <span className="obperm-variant__title">Reminder on</span>
                      <span className="obperm-variant__sub">9:00 AM on {dueLong}</span>
                    </span>
                    <span className={`obperm-variant ${perm === "denied" ? "" : "is-hidden"}`} aria-hidden={perm !== "denied"}>
                      <span className="obperm-variant__title">Reminder off</span>
                      <button
                        className="obperm-link"
                        tabIndex={perm === "denied" ? 0 : -1}
                        onClick={() => {
                          setNote(null);
                          toast.show("This would open Settings › Relay › Notifications.");
                        }}
                      >
                        Turn on in Settings
                      </button>
                    </span>
                  </span>
                </div>
              )}
            </div>

            {dueLong && perm === "unknown" && (
              <div className="obperm-ask" role="group" aria-labelledby="obperm-ask-t">
                <span className="obperm-ask__icon"><Icon name="bell" size={18} /></span>
                <div className="dk-grow">
                  <p id="obperm-ask-t" className="obperm-ask__title">Get a reminder the morning it is due?</p>
                  <p className="obperm-ask__body">One notification at 9:00 AM on {dueLong}. Nothing else.</p>
                  <button ref={continueBtn} className="obperm-continue" onClick={() => setAlert(true)}>
                    Continue
                  </button>
                </div>
              </div>
            )}
          </div>
        </>
      )}

      <IOSTabBar
        items={[
          { id: "issues", label: "Issues", icon: "list" },
          { id: "inbox", label: "Inbox", icon: "inbox" },
          { id: "settings", label: "Settings", icon: "settings" },
        ]}
        active="issues"
        onChange={() => open && back()}
      />

      {alert && (
        <SystemAlert
          autoFocus
          onEscape={() => answer(false)}
          title={"“Relay” Would Like to Send You Notifications"}
          message="Notifications may include alerts, sounds, and icon badges. These can be configured in Settings."
          buttons={[
            { label: "Don’t Allow", onPress: () => answer(false) },
            { label: "Allow", bold: true, onPress: () => answer(true) },
          ]}
        />
      )}
      {toast.node}
      {note && (
        <div className="obperm-noteslot">
          <Note tone="good">{note}</Note>
        </div>
      )}
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Open each app and answer what it asks; in Good, open an issue and set a due date first.",
};
