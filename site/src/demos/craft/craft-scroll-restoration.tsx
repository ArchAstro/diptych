import { useEffect, useLayoutEffect, useRef, useState } from "react";
import "./craft-scroll-restoration.css";
import { Icon } from "../kit/Icon";
import { Note } from "../kit/primitives";
import type { DemoModule } from "../registry";
import { CbButton, CbChip, CbSpinner, CbStrip, useLater } from "./craft-shared-b";

const ROW_H = 56;
const PAGE = 50;
const FETCH_MS = 700;

interface Tx {
  n: number;
  id: string;
  who: string;
  amount: number;
  date: string;
  hue: number;
}
const WHO = ["Northwind Traders", "Acme Robotics", "Globex Studio", "Initech", "Umbrella Health", "Stark Freight", "Wayne Analytics", "Hooli Cloud", "Pied Piper", "Vandelay Imports"];
const TXS: Tx[] = Array.from({ length: 150 }, (_, i) => {
  const day = 30 - Math.floor(i / 5);
  return {
    n: i + 1,
    id: `TX-${8200 - i}`,
    who: WHO[(i * 7) % WHO.length],
    amount: 18 + ((i * 37) % 460) + ((i * 13) % 100) / 100,
    date: `Nov ${Math.max(1, day)}`,
    hue: ((i * 7) % WHO.length) * 36,
  };
});
const money = (n: number) => `$${n.toFixed(2)}`;

interface Snapshot {
  pages: number;
  scrollTop: number;
  lastId: string;
}

function Row({ t, onOpen, flash }: { t: Tx; onOpen: (t: Tx) => void; flash?: boolean }) {
  return (
    <li>
      <a
        href={`/billing/transactions/${t.id}`}
        className={`csr-row ${flash ? "is-flash" : ""}`}
        onClick={(e) => {
          e.preventDefault();
          onOpen(t);
        }}
      >
        <span className="csr-row__av" style={{ background: `oklch(0.92 0.05 ${t.hue})`, color: `oklch(0.4 0.1 ${t.hue})` }}>
          {t.who[0]}
        </span>
        <span className="csr-row__main">
          <span className="csr-row__who dk-truncate">{t.who}</span>
          <span className="csr-row__sub">
            {t.date} · #{t.n}
          </span>
        </span>
        <span className="csr-row__amt">−{money(t.amount)}</span>
      </a>
    </li>
  );
}

function List({
  initial,
  onOpen,
  onScrollTop,
  jumpRef,
}: {
  initial: Snapshot | null;
  onOpen: (t: Tx, snap: Snapshot) => void;
  onScrollTop: (y: number) => void;
  jumpRef: React.MutableRefObject<(() => void) | null>;
}) {
  const [pages, setPages] = useState(initial ? initial.pages : 0);
  const [loadingMore, setLoadingMore] = useState(false);
  const [flashId, setFlashId] = useState(initial?.lastId ?? null);
  const scroller = useRef<HTMLDivElement>(null);
  const pendingScroll = useRef<number | null>(null);
  const { later } = useLater();

  // No cache → skeleton + fetch page 1. Cache → render synchronously at the saved offset.
  useEffect(() => {
    if (initial) return;
    later(() => setPages(1), FETCH_MS);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useLayoutEffect(() => {
    const el = scroller.current;
    if (!el) return;
    if (initial && pendingScroll.current == null && el.dataset.restored !== "1") {
      el.scrollTop = initial.scrollTop;
      el.dataset.restored = "1";
    }
    if (pendingScroll.current != null) {
      el.scrollTop = pendingScroll.current;
      pendingScroll.current = null;
    }
    onScrollTop(el.scrollTop);
  });
  useEffect(() => {
    if (!flashId) return;
    const id = later(() => setFlashId(null), 1100);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flashId]);

  jumpRef.current = () => {
    const el = scroller.current;
    if (!el || pages === 0) return;
    setPages(3);
    pendingScroll.current = 139 * ROW_H - el.clientHeight / 2 + ROW_H / 2;
    if (pages === 3) {
      el.scrollTop = pendingScroll.current;
      pendingScroll.current = null;
    }
  };

  const loadMore = () => {
    setLoadingMore(true);
    later(() => {
      setPages((p) => Math.min(3, p + 1));
      setLoadingMore(false);
    }, 500);
  };

  const items = TXS.slice(0, pages * PAGE);
  const open = (t: Tx) => onOpen(t, { pages, scrollTop: scroller.current?.scrollTop ?? 0, lastId: t.id });

  return (
    <div className="csr-page">
      <header className="csr-head">
        <h1 className="csr-title">Transactions</h1>
        <span className="csr-filter">
          <Icon name="filter" size={12} /> Last 30 days · Refunds
        </span>
      </header>
      <div className="csr-scroll" ref={scroller} onScroll={(e) => onScrollTop(e.currentTarget.scrollTop)}>
        {pages === 0 ? (
          <ul className="csr-list" aria-busy="true" aria-label="Loading transactions">
            {Array.from({ length: 8 }, (_, i) => (
              <li key={i} className="csr-skel">
                <span className="csr-skel__av" />
                <span className="csr-skel__lines">
                  <span style={{ width: `${50 + ((i * 17) % 35)}%` }} />
                  <span style={{ width: "30%" }} />
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <>
            <ul className="csr-list">
              {items.map((t) => (
                <Row key={t.id} t={t} onOpen={open} flash={t.id === flashId} />
              ))}
            </ul>
            {pages < 3 ? (
              <button className="csr-more" onClick={loadMore} disabled={loadingMore}>
                {loadingMore ? <CbSpinner size={14} /> : null} Load more
              </button>
            ) : (
              <div className="csr-end">That’s every refund in the last 30 days.</div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function Detail({ t, onBack }: { t: Tx; onBack: () => void }) {
  return (
    <div className="csr-page csr-detail">
      <header className="csr-dhead">
        <button className="csr-back" onClick={onBack}>
          <Icon name="chevron-left" size={18} /> Transactions
        </button>
      </header>
      <div className="csr-dbody">
        <span className="csr-row__av csr-row__av--lg" style={{ background: `oklch(0.92 0.05 ${t.hue})`, color: `oklch(0.4 0.1 ${t.hue})` }}>
          {t.who[0]}
        </span>
        <div className="csr-damt">−{money(t.amount)}</div>
        <div className="dk-muted">Refund to {t.who}</div>
        <dl className="csr-dl">
          <div>
            <dt>Status</dt>
            <dd>
              <span className="dk-badge dk-badge--success">Refunded</span>
            </dd>
          </div>
          <div>
            <dt>Date</dt>
            <dd>{t.date}, 2026</dd>
          </div>
          <div>
            <dt>Reference</dt>
            <dd className="dk-mono">{t.id}</dd>
          </div>
          <div>
            <dt>Position in feed</dt>
            <dd>#{t.n}</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}

function Demo({ restore }: { restore: boolean }) {
  const [open, setOpen] = useState<Tx | null>(null);
  const [scrollTop, setScrollTop] = useState(0);
  const [note, setNote] = useState<string | null>(null);
  const cache = useRef<Snapshot | null>(null);
  const jumpRef = useRef<(() => void) | null>(null);
  const savedAt = useRef(0);
  const { later, cancel } = useLater();
  const noteT = useRef<number | undefined>(undefined);

  const say = (s: string) => {
    setNote(s);
    cancel(noteT.current);
    noteT.current = later(() => setNote(null), 2400);
  };

  const onOpen = (t: Tx, snap: Snapshot) => {
    savedAt.current = snap.scrollTop;
    if (restore) cache.current = snap; // stored per history entry (history.state / route cache)
    setOpen(t);
    setNote(null);
  };
  const onBack = () => {
    setOpen(null);
    if (!restore && savedAt.current > 200) say(`Back: list refetched and reset to the top. You were at ${Math.round(savedAt.current).toLocaleString("en-US")}px.`);
    if (restore && savedAt.current > 0) say(`Restored to ${Math.round(savedAt.current).toLocaleString("en-US")}px from cache. No refetch.`);
  };
  const topRow = Math.floor(scrollTop / ROW_H) + 1;

  return (
    <div className="csr-root">
      <div className="csr-viewport">
        {open ? <Detail t={open} onBack={onBack} /> : <List initial={restore ? cache.current : null} onOpen={onOpen} onScrollTop={setScrollTop} jumpRef={jumpRef} />}
        {note && <Note tone={restore ? "good" : "bad"}>{note}</Note>}
      </div>
      <CbStrip
        className="csr-strip"
        chip={restore ? <CbChip tone="good" rule="cache + offset" source="Vercel WIG" /> : <CbChip tone="bad" rule="no restore" />}
      >
        <span className="csr-read">
          {open ? (
            <span className="dk-faint">list unmounted</span>
          ) : (
            <>
              scrollTop <b>{Math.round(scrollTop).toLocaleString("en-US")}px</b> · #{topRow}
            </>
          )}
        </span>
        <CbButton onClick={() => jumpRef.current?.()} disabled={!!open}>
          Jump to #140
        </CbButton>
      </CbStrip>
    </div>
  );
}

export function Bad() {
  return <Demo restore={false} />;
}
export function Good() {
  return <Demo restore />;
}

export const meta: DemoModule["meta"] = {
  hint: "Jump to #140 (or scroll), open a refund, then tap ‹ Transactions to go back.",
};
