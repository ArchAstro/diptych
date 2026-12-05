import { useRef, useState, type Ref } from "react";
import "./feedback-type-to-confirm.css";
import { Icon } from "../kit/Icon";
import { AppShell, Note } from "../kit/primitives";
import type { DemoModule } from "../registry";
import { Spinner, trapKeys, useModalFocus, useTimeouts } from "./fb-shared";

const WS = "halcyon-prod";

function SettingsSide() {
  return (
    <>
      <div className="dk-navsection">Workspace settings</div>
      <button className="dk-navitem">
        <Icon name="settings" size={16} /> General
      </button>
      <button className="dk-navitem">
        <Icon name="users" size={16} /> Members
      </button>
      <button className="dk-navitem">
        <Icon name="shield" size={16} /> Security
      </button>
      <button className="dk-navitem is-active">
        <Icon name="alert" size={16} /> Danger zone
      </button>
    </>
  );
}

function DangerPage({ onDelete, btnRef }: { onDelete: () => void; btnRef?: Ref<HTMLButtonElement> }) {
  return (
    <div className="ttc-page">
      <div className="ttc-stats">
        <div>
          <b>42</b>
          <span>projects</span>
        </div>
        <div>
          <b>1,208</b>
          <span>issues</span>
        </div>
        <div>
          <b>17</b>
          <span>members</span>
        </div>
      </div>
      <section className="ttc-zone">
        <div className="dk-grow">
          <h4>Delete workspace</h4>
          <p className="dk-muted dk-small">Remove {WS} and everything in it for every member.</p>
        </div>
        <button ref={btnRef} className="dk-btn ttc-redoutline" onClick={onDelete}>
          Delete workspace
        </button>
      </section>
      <section className="ttc-zone">
        <div className="dk-grow">
          <h4>Transfer ownership</h4>
          <p className="dk-muted dk-small">Make another admin the owner of {WS}.</p>
        </div>
        <button className="dk-btn">Transfer…</button>
      </section>
    </div>
  );
}

/* ─────────────────────────── Bad ─────────────────────────── */

export function Bad() {
  const [open, setOpen] = useState(false);
  const [deleted, setDeleted] = useState(false);
  return (
    <div className="ttc" style={{ height: "100%" }}>
      <AppShell sidebar={<SettingsSide />} header={<h3 className="ttc-h">{WS} · Danger zone</h3>}>
        {deleted ? (
          <div className="ttc-gone">
            <Icon name="check" size={22} />
            <h3>Deleted</h3>
            <p className="dk-muted">The workspace has been deleted.</p>
          </div>
        ) : (
          <DangerPage onDelete={() => setOpen(true)} />
        )}
      </AppShell>
      {open && (
        <div className="dk-backdrop" onClick={() => setOpen(false)}>
          {/* Same generic dialog the app uses for deleting a comment. */}
          <div className="dk-dialog ttc-bad" role="dialog" aria-label="Delete?" onClick={(e) => e.stopPropagation()}>
            <h3>Delete?</h3>
            <p className="dk-muted">Are you sure you want to delete this?</p>
            <div className="dk-row" style={{ justifyContent: "flex-end" }}>
              <button className="dk-btn" onClick={() => setOpen(false)}>
                Cancel
              </button>
              <button
                className="dk-btn dk-btn--danger"
                autoFocus
                onClick={() => {
                  setOpen(false);
                  setDeleted(true);
                }}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
      {deleted && <Note tone="bad">One Enter deleted 42 projects for 17 people. Nothing said what would go, or whether it could come back.</Note>}
    </div>
  );
}

/* ─────────────────────────── Good ────────────────────────── */

export function Good() {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [deleted, setDeleted] = useState(false);
  const [restored, setRestored] = useState(false);
  const later = useTimeouts();
  const dlg = useRef<HTMLDivElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  useModalFocus(open, dlg, cancelRef, triggerRef);

  const match = text === WS;
  const close = () => {
    if (busy) return;
    setOpen(false);
    setText("");
  };
  const submit = () => {
    if (!match || busy) return;
    setBusy(true);
    later(() => {
      setBusy(false);
      setOpen(false);
      setText("");
      setDeleted(true);
    }, 900);
  };

  return (
    <div className="ttc" style={{ height: "100%" }}>
      <AppShell sidebar={<SettingsSide />} header={<h3 className="ttc-h">{WS} · Danger zone</h3>}>
        {deleted ? (
          <div className="ttc-gone">
            <span className="ttc-gone__icon">
              <Icon name="clock" size={20} />
            </span>
            <h3>{WS} is scheduled for deletion</h3>
            <p className="dk-muted">
              Members have lost access. You can restore it until <b>Jan 4, 2027</b> from Settings › Deleted workspaces.
            </p>
            <button
              className="dk-btn dk-btn--primary"
              autoFocus
              onClick={() => {
                setDeleted(false);
                setRestored(true);
                later(() => setRestored(false), 2600);
              }}
            >
              <Icon name="undo" size={15} /> Restore workspace
            </button>
          </div>
        ) : (
          <DangerPage onDelete={() => setOpen(true)} btnRef={triggerRef} />
        )}
      </AppShell>

      {open && (
        <div className="dk-backdrop" onMouseDown={(e) => e.target === e.currentTarget && !text && close()}>
          <div
            ref={dlg}
            className="dk-dialog ttc-dlg"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="ttc-title"
            aria-describedby="ttc-desc"
            onKeyDown={(e) => trapKeys(e, dlg.current, close)}
          >
            <div className="dk-row ttc-dlg__head">
              <span className="ttc-dlg__icon">
                <Icon name="alert" size={16} />
              </span>
              <h3 id="ttc-title">
                Delete workspace <span className="dk-mono">{WS}</span>
              </h3>
            </div>
            <ul id="ttc-desc" className="ttc-list">
              <li>
                <Icon name="trash" size={15} /> Permanently deletes <b>42 projects</b> and <b>1,208 issues</b>
              </li>
              <li>
                <Icon name="users" size={15} /> Removes access for <b>17 members</b>
              </li>
              <li>
                <Icon name="calendar" size={15} /> Cancels billing at period end
              </li>
              <li className="ttc-list__ok">
                <Icon name="undo" size={15} /> You can restore it within 30 days from Settings › Deleted workspaces
              </li>
            </ul>
            <form
              className="dk-field"
              onSubmit={(e) => {
                e.preventDefault();
                submit();
              }}
            >
              <label className="dk-label" htmlFor="ttc-confirm">
                Type <span className="dk-mono ttc-code">{WS}</span> to confirm
              </label>
              <input
                id="ttc-confirm"
                className={`dk-input dk-mono ${match ? "dk-input--valid" : ""}`}
                value={text}
                onChange={(e) => setText(e.target.value)}
                autoComplete="off"
                spellCheck={false}
                disabled={busy}
              />
            </form>
            <div className="dk-row ttc-actions">
              <button ref={cancelRef} className="dk-btn" onClick={close} disabled={busy}>
                Cancel
              </button>
              <button className="dk-btn dk-btn--danger" disabled={!match || busy} onClick={submit}>
                {busy ? (
                  <>
                    <Spinner size={13} /> Deleting…
                  </>
                ) : (
                  "Delete workspace"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
      {restored && <Note tone="good">Restored. Everyone has their access back.</Note>}
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Click Delete workspace, then press Enter right away.",
  height: 480,
};
