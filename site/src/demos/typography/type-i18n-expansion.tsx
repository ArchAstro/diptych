import { useLayoutEffect, useRef, useState } from "react";
import "./type-i18n-expansion.css";
import { Avatar } from "../kit/primitives";
import { Icon } from "../kit/Icon";
import type { DemoModule } from "../registry";
import { DemoStrip, Seg, StripLabel } from "./typ-shared";

type Loc = "en" | "de" | "fr" | "ja" | "pseudo";

interface Strings {
  save: string;
  share: string;
  download: string;
  settings: string;
  files: string;
  activity: string;
  members: string;
  more: string;
  name: string;
  size: string;
  owner: string;
  title: string;
}

const EN: Strings = {
  save: "Save",
  share: "Share",
  download: "Download",
  settings: "Settings",
  files: "Files",
  activity: "Activity",
  members: "Members",
  more: "More",
  name: "Name",
  size: "Size",
  owner: "Owner",
  title: "Atlas launch",
};

// Pseudo-localization: accent every letter and pad by ~40% so clipping shows up before translators do.
const ACC: Record<string, string> = { a: "å", c: "ç", e: "é", i: "î", n: "ñ", o: "ö", s: "š", t: "ţ", u: "ü", g: "ĝ", y: "ý", A: "Å", D: "Ð", F: "Ƒ", M: "Ṁ", N: "Ñ", O: "Ö", S: "Š" };
const pseudo = (s: string) => `[${s.replace(/[a-zA-Z]/g, (c) => ACC[c] ?? c)} ${"~".repeat(Math.max(2, Math.round(s.length * 0.4)))}]`;

const T: Record<Loc, Strings> = {
  en: EN,
  de: {
    save: "Speichern",
    share: "Teilen",
    download: "Herunterladen",
    settings: "Einstellungen",
    files: "Dateien",
    activity: "Aktivität",
    members: "Mitglieder",
    more: "Mehr",
    name: "Name",
    size: "Größe",
    owner: "Inhaber",
    title: "Atlas-Start",
  },
  fr: {
    save: "Enregistrer",
    share: "Partager",
    download: "Télécharger",
    settings: "Paramètres",
    files: "Fichiers",
    activity: "Activité",
    members: "Membres",
    more: "Plus",
    name: "Nom",
    size: "Taille",
    owner: "Propriétaire",
    title: "Lancement d’Atlas",
  },
  ja: {
    save: "保存",
    share: "共有",
    download: "ダウンロード",
    settings: "設定",
    files: "ファイル",
    activity: "アクティビティ",
    members: "メンバー",
    more: "その他",
    name: "名前",
    size: "サイズ",
    owner: "所有者",
    title: "Atlas ローンチ",
  },
  pseudo: Object.fromEntries(Object.entries(EN).map(([k, v]) => [k, k === "title" ? v : pseudo(v)])) as unknown as Strings,
};

const FILES = [
  { name: "launch-brief.pdf", size: "1.2 MB", who: "ada" },
  { name: "status-page.fig", size: "8.4 MB", who: "leo" },
  { name: "press-kit.zip", size: "24 MB", who: "priya" },
];

const ACTIONS: { key: keyof Strings; icon: string; primary?: boolean }[] = [
  { key: "save", icon: "check", primary: true },
  { key: "share", icon: "share" },
  { key: "download", icon: "download" },
  { key: "settings", icon: "settings" },
];

function Strip({ loc, setLoc }: { loc: Loc; setLoc: (l: Loc) => void }) {
  return (
    <DemoStrip>
      <StripLabel>Locale</StripLabel>
      <Seg
        label="Locale"
        value={loc}
        onChange={setLoc}
        options={[
          { id: "en", label: "EN" },
          { id: "de", label: "DE" },
          { id: "fr", label: "FR" },
          { id: "ja", label: "JA" },
          { id: "pseudo", label: "Pseudo" },
        ]}
      />
    </DemoStrip>
  );
}

function FileTable({ t, bad }: { t: Strings; bad: boolean }) {
  return (
    <table className={`dk-table tie-table ${bad ? "tie-table--bad" : ""}`}>
      <thead>
        <tr>
          <th>{t.name}</th>
          <th className="dk-num">{t.size}</th>
          <th>{t.owner}</th>
        </tr>
      </thead>
      <tbody>
        {FILES.map((f) => (
          <tr key={f.name}>
            <td>
              <span className="tie-file">
                <Icon name="file" size={14} /> {f.name}
              </span>
            </td>
            <td className="dk-num">{f.size}</td>
            <td>
              <Avatar id={f.who} size={18} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function Bad() {
  const [loc, setLoc] = useState<Loc>("en");
  const [tab, setTab] = useState<"files" | "activity" | "members">("files");
  const t = T[loc];
  return (
    <div className="tie-root">
      <Strip loc={loc} setLoc={setLoc} />
      <div className="tie-page tie-bad" lang={loc === "pseudo" ? "en" : loc}>
        <div className="tie-top">
          <h3>{t.title}</h3>
          <div className="tie-bad__bar">
            {ACTIONS.map((a) => (
              <button key={a.key} className={`tie-bad__btn ${a.primary ? "is-primary" : ""}`}>
                {t[a.key]}
              </button>
            ))}
          </div>
        </div>
        <div className="tie-bad__tabs" role="tablist">
          {(["files", "activity", "members"] as const).map((k) => (
            <button key={k} role="tab" aria-selected={tab === k} className="tie-bad__tab" onClick={() => setTab(k)}>
              {t[k]}
            </button>
          ))}
        </div>
        <FileTable t={t} bad />
      </div>
    </div>
  );
}

/** Intrinsic-width toolbar that moves trailing actions into a More menu when they don't fit. */
function Toolbar({ t }: { t: Strings }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState(ACTIONS.length);
  const [open, setOpen] = useState(false);
  useLayoutEffect(() => {
    const wrap = wrapRef.current;
    const meas = measureRef.current;
    if (!wrap || !meas) return;
    const calc = () => {
      const avail = wrap.clientWidth;
      const ws = Array.from(meas.children).map((c) => (c as HTMLElement).offsetWidth);
      const more = ws.pop() ?? 0;
      const gap = 6;
      const total = (n: number) => ws.slice(0, n).reduce((a, b) => a + b + gap, 0) - gap;
      let n = ACTIONS.length;
      if (total(n) > avail) {
        n = ACTIONS.length - 1;
        while (n > 1 && total(n) + gap + more > avail) n--;
      }
      setFit(n);
    };
    calc();
    const ro = new ResizeObserver(calc);
    ro.observe(wrap);
    return () => ro.disconnect();
  }, [t]);
  const shown = ACTIONS.slice(0, fit);
  const hidden = ACTIONS.slice(fit);
  return (
    <div className="tie-bar" ref={wrapRef}>
      <div className="tie-bar__measure" ref={measureRef} aria-hidden>
        {ACTIONS.map((a) => (
          <span key={a.key} className="dk-btn">
            <Icon name={a.icon} size={14} />
            {t[a.key]}
          </span>
        ))}
        <span className="dk-btn">
          {t.more}
          <Icon name="chevron-down" size={14} />
        </span>
      </div>
      {shown.map((a) => (
        <button key={a.key} className={`dk-btn ${a.primary ? "dk-btn--primary" : ""}`}>
          <Icon name={a.icon} size={14} />
          {t[a.key]}
        </button>
      ))}
      {hidden.length > 0 && (
        <span className="tie-more">
          <button className="dk-btn" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
            {t.more}
            <Icon name="chevron-down" size={14} />
          </button>
          {open && (
            <div className="dk-menu tie-menu" role="menu">
              {hidden.map((a) => (
                <button key={a.key} role="menuitem" className="dk-menu__item" onClick={() => setOpen(false)}>
                  <Icon name={a.icon} size={14} />
                  {t[a.key]}
                </button>
              ))}
            </div>
          )}
        </span>
      )}
    </div>
  );
}

export function Good() {
  const [loc, setLoc] = useState<Loc>("en");
  const [tab, setTab] = useState<"files" | "activity" | "members">("files");
  const t = T[loc];
  return (
    <div className="tie-root">
      <Strip loc={loc} setLoc={setLoc} />
      <div className="tie-page tie-good" lang={loc === "pseudo" ? "en" : loc}>
        <div className="tie-top tie-top--good">
          <h3>{t.title}</h3>
          <Toolbar t={t} key={loc} />
        </div>
        <div className="tie-tabs-wrap">
          <div className="tie-tabs" role="tablist">
            {(["files", "activity", "members"] as const).map((k) => (
              <button key={k} role="tab" aria-selected={tab === k} className="tie-tab" onClick={() => setTab(k)}>
                {t[k]}
              </button>
            ))}
          </div>
        </div>
        <FileTable t={t} bad={false} />
      </div>
    </div>
  );
}

export const meta: DemoModule["meta"] = {
  hint: "Switch the locale to DE, then FR and Pseudo: watch which labels clip or collide, and which ones make room.",
  height: 400,
};
