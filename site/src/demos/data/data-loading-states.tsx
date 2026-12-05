import "./data-loading-states.css";
import { useEffect, useRef, useState } from "react";
import { Icon } from "../kit/Icon";
import { Avatar, AppShell, useToast } from "../kit/primitives";
import { ISSUES, person, type Issue, type Priority } from "../kit/data";
import type { DemoModule } from "../registry";

type Net = "normal" | "slow";
type SortKey = "title" | "priority" | "assignee";
type FailRef = { current: { v: boolean; clear: () => void } };

const TIMING: Record<Net, { load: number; sort: number; toggle: number }> = {
  normal: { load: 1500, sort: 300, toggle: 400 },
  slow: { load: 3000, sort: 1700, toggle: 1300 },
};
const PRI_ORDER: Record<Priority, number> = { Urgent: 0, High: 1, Medium: 2, Low: 3, None: 4 };
const PRI_CLASS: Record<Priority, string> = {
  Urgent: "dk-badge dk-badge--danger",
  High: "dk-badge dk-badge--warn",
  Medium: "dk-badge",
  Low: "dk-badge",
  None: "dk-badge",
};

function sortTasks(list: Issue[], key: SortKey | null) {
  if (!key) return list;
  const out = [...list];
  out.sort((a, b) =>
    key === "title"
      ? a.title.localeCompare(b.title)
      : key === "priority"
        ? PRI_ORDER[a.priority] - PRI_ORDER[b.priority]
        : person(a.assignee).name.localeCompare(person(b.assignee).name),
  );
  return out;
}

const INITIAL_DONE = new Set(ISSUES.filter((i) => i.status === "Done").map((i) => i.key));

function Controls({
  net,
  setNet,
  failNext,
  setFailNext,
  onReplay,
}: {
  net: Net;
  setNet: (n: Net) => void;
  failNext: boolean;
  setFailNext: (b: boolean) => void;
  onReplay: () => void;
}) {
  return (
    <div className="dls-ctl" aria-label="Demo controls">
      <button className="dls-ctl__btn" onClick={onReplay}>
        <Icon name="refresh" size={13} /> Reload page
      </button>
      <span className="dls-ctl__label">Network</span>
      <div className="dls-seg" role="group" aria-label="Network speed">
        {(["normal", "slow"] as Net[]).map((n) => (
          <button key={n} aria-pressed={net === n} onClick={() => setNet(n)}>
            {n === "normal" ? "Normal" : "Slow"}
          </button>
        ))}
      </div>
      <label className="dls-ctl__check">
        <input type="checkbox" checked={failNext} onChange={(e) => setFailNext(e.target.checked)} />
        Fail next checkbox save
      </label>
    </div>
  );
}

function Spinner({ size = 22 }: { size?: number }) {
  return <span className="dls-spin" style={{ width: size, height: size }} aria-hidden />;
}

function Cols() {
  return (
    <colgroup>
      <col style={{ width: 40 }} />
      <col />
      <col style={{ width: 88 }} />
      <col style={{ width: 118 }} />
    </colgroup>
  );
}

function Header({ count }: { count: number | null }) {
  return (
    <>
      <h3 style={{ fontSize: 14 }}>My tasks</h3>
      {count !== null && <span className="dk-badge">{count}</span>}
      <span className="dk-grow" />
      <button className="dk-btn dk-btn--primary">
        <Icon name="plus" size={15} /> New task
      </button>
    </>
  );
}

function useTimers() {
  const ids = useRef<number[]>([]);
  useEffect(() => () => ids.current.forEach((t) => window.clearTimeout(t)), []);
  return (fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    ids.current.push(id);
    return id;
  };
}

/* ─────────────────────────── BAD ─────────────────────────── */

function BadTasks({ net, failNextRef }: { net: Net; failNextRef: FailRef }) {
  const later = useTimers();
  const [loading, setLoading] = useState(true);
  const [sorting, setSorting] = useState(false);
  const [sort, setSort] = useState<SortKey | null>(null);
  const [done, setDone] = useState<Set<string>>(INITIAL_DONE);
  const [pending, setPending] = useState<Set<string>>(new Set());

  useEffect(() => {
    later(() => setLoading(false), TIMING[net].load);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const clickSort = (k: SortKey) => {
    setSorting(true);
    later(() => {
      setSort(k);
      setSorting(false);
    }, TIMING[net].sort);
  };

  const toggle = (key: string) => {
    const fail = failNextRef.current.v;
    if (fail) failNextRef.current.clear();
    setPending((p) => new Set(p).add(key));
    later(() => {
      setPending((p) => {
        const n = new Set(p);
        n.delete(key);
        return n;
      });
      if (!fail)
        setDone((d) => {
          const n = new Set(d);
          if (n.has(key)) n.delete(key);
          else n.add(key);
          return n;
        });
    }, TIMING[net].toggle);
  };

  if (loading)
    return (
      <div className="dls-fullspin">
        <Spinner size={28} />
      </div>
    );

  const rows = sortTasks(ISSUES, sort);
  return (
    <AppShell header={<Header count={null} />}>
      {sorting ? (
        <div className="dls-fullspin dls-fullspin--table">
          <Spinner />
        </div>
      ) : (
        <table className="dk-table dls-table">
          <Cols />
          <thead>
            <tr>
              <th />
              <th>
                <button className="dls-th" onClick={() => clickSort("title")}>Title</button>
              </th>
              <th>
                <button className="dls-th" onClick={() => clickSort("priority")}>Priority</button>
              </th>
              <th>
                <button className="dls-th" onClick={() => clickSort("assignee")}>Assignee</button>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((t) => {
              const isDone = done.has(t.key);
              const isPending = pending.has(t.key);
              return (
                <tr key={t.key}>
                  <td>
                    {isPending ? (
                      <Spinner size={14} />
                    ) : (
                      <input type="checkbox" className="dls-bad-check" checked={isDone} onChange={() => toggle(t.key)} aria-label={`Done: ${t.title}`} />
                    )}
                  </td>
                  <td className="dk-truncate">{t.title}</td>
                  <td>
                    <span className={PRI_CLASS[t.priority]}>{t.priority}</span>
                  </td>
                  <td>{person(t.assignee).name}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </AppShell>
  );
}

/* ─────────────────────────── GOOD ─────────────────────────── */

function GoodTasks({ net, failNextRef }: { net: Net; failNextRef: FailRef }) {
  const later = useTimers();
  const toast = useToast(5000);
  const [loading, setLoading] = useState(true);
  const [sort, setSort] = useState<SortKey | null>(null);
  const [dataSort, setDataSort] = useState<SortKey | null>(null);
  const [slowBar, setSlowBar] = useState(false);
  const [done, setDone] = useState<Set<string>>(INITIAL_DONE);
  const reqId = useRef(0);

  useEffect(() => {
    later(() => setLoading(false), TIMING[net].load);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const clickSort = (k: SortKey) => {
    setSort(k); // header reflects intent instantly
    const id = ++reqId.current;
    later(() => {
      if (reqId.current === id) setSlowBar(true);
    }, 1000);
    later(() => {
      if (reqId.current !== id) return;
      setDataSort(k);
      setSlowBar(false);
    }, TIMING[net].sort);
  };

  const flip = (key: string) =>
    setDone((d) => {
      const n = new Set(d);
      if (n.has(key)) n.delete(key);
      else n.add(key);
      return n;
    });

  const toggle = (t: Issue) => {
    const fail = failNextRef.current.v;
    if (fail) failNextRef.current.clear();
    const wasDone = done.has(t.key);
    flip(t.key); // optimistic
    later(() => {
      if (!fail) return;
      flip(t.key); // revert
      toast.show(
        <>
          <Icon name="alert" size={15} />
          <span>
            Couldn't mark “{t.title.length > 26 ? t.title.slice(0, 25) + "…" : t.title}” {wasDone ? "not done" : "done"}
          </span>
          <button
            onClick={() => {
              toast.hide();
              flip(t.key);
            }}
          >
            Retry
          </button>
        </>,
      );
    }, Math.min(TIMING[net].toggle, 1800));
  };

  const rows = sortTasks(ISSUES, dataSort);
  const busy = slowBar;

  const th = (k: SortKey, label: string) => (
    <th aria-sort={sort === k ? "ascending" : "none"}>
      <button className="dls-th" onClick={() => clickSort(k)} disabled={loading}>
        {label}
        <span className="dls-th__arrow" data-on={sort === k}>
          <Icon name="arrow-up" size={12} stroke={2} />
        </span>
      </button>
    </th>
  );

  return (
    <AppShell header={<Header count={loading ? null : ISSUES.length} />}>
      <div className="dls-tablewrap">
        <div className={`dls-bar ${busy ? "is-on" : ""}`} aria-hidden />
        <table className="dk-table dls-table" aria-busy={loading || busy}>
          <Cols />
          <thead>
            <tr>
              <th>
                <span className="dls-sr">Done</span>
              </th>
              {th("title", "Title")}
              {th("priority", "Priority")}
              {th("assignee", "Assignee")}
            </tr>
          </thead>
          {loading ? (
            <tbody aria-hidden>
              {[64, 48, 72, 56, 40, 68, 52, 60].map((w, i) => (
                <tr key={i} className="dls-skel-row">
                  <td>
                    <span className="dls-skel" style={{ width: 16, height: 16, borderRadius: 5 }} />
                  </td>
                  <td>
                    <span className="dls-skel" style={{ width: `${w}%` }} />
                  </td>
                  <td>
                    <span className="dls-skel" style={{ width: 52, height: 20, borderRadius: 10 }} />
                  </td>
                  <td>
                    <span className="dk-row" style={{ gap: 6 }}>
                      <span className="dls-skel" style={{ width: 20, height: 20, borderRadius: 10 }} />
                      <span className="dls-skel" style={{ width: 56 }} />
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          ) : (
            <tbody className={busy ? "dls-stale" : undefined}>
              {rows.map((t) => {
                const isDone = done.has(t.key);
                return (
                  <tr key={t.key} className={isDone ? "is-done" : undefined}>
                    <td>
                      <button
                        role="checkbox"
                        aria-checked={isDone}
                        aria-label={`Done: ${t.title}`}
                        className="dls-check"
                        onClick={() => toggle(t)}
                      >
                        <Icon name="check" size={12} stroke={2.4} />
                      </button>
                    </td>
                    <td className="dk-truncate">
                      <span className="dls-title">{t.title}</span>
                    </td>
                    <td>
                      <span className={PRI_CLASS[t.priority]}>{t.priority}</span>
                    </td>
                    <td>
                      <span className="dk-row" style={{ gap: 6 }}>
                        <Avatar id={t.assignee} size={20} />
                        <span className="dk-truncate">{person(t.assignee).name.split(" ")[0]}</span>
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          )}
        </table>
      </div>
      <span className="dls-sr" role="status" aria-live="polite">
        {loading ? "Loading tasks" : `${ISSUES.length} tasks`}
      </span>
      {toast.node}
    </AppShell>
  );
}

function Demo({ good }: { good: boolean }) {
  const [net, setNet] = useState<Net>("normal");
  const [failNext, setFailNext] = useState(false);
  const [run, setRun] = useState(0);
  const failNextRef = useRef({ v: false, clear: () => {} });
  failNextRef.current = { v: failNext, clear: () => setFailNext(false) };
  const Comp = good ? GoodTasks : BadTasks;
  return (
    <div className="dls-root">
      <Controls net={net} setNet={setNet} failNext={failNext} setFailNext={setFailNext} onReplay={() => setRun((r) => r + 1)} />
      <div className="dls-app">
        <Comp key={`${run}-${net}`} net={net} failNextRef={failNextRef} />
      </div>
    </div>
  );
}

export function Bad() {
  return <Demo good={false} />;
}
export function Good() {
  return <Demo good />;
}

export const meta: DemoModule["meta"] = {
  hint: "Reload the page, sort by a column, then tick a task. Turn on “Fail next” and tick another.",
  height: 460,
  frame: "browser",
};
