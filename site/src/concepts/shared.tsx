/**
 * Concept artboard support (Phase 2 of the site overhaul). Dev-only: the route that
 * mounts these is registered behind import.meta.env.DEV in App.tsx.
 */
import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import type { Scenario } from "../lib/types";
import { cachedDemo, frameFor, loadDemo, type DemoModule } from "../demos/registry";
import { DeviceFrame } from "../components/DeviceFrame";
import { CATEGORIES, categoryOf, scenariosIn } from "../lib/data";

export function useDemo(id: string) {
  const [demo, setDemo] = useState<DemoModule | undefined>(() => cachedDemo(id));
  useEffect(() => {
    let live = true;
    setDemo(cachedDemo(id));
    loadDemo(id).then((m) => live && setDemo(m)).catch(() => undefined);
    return () => { live = false; };
  }, [id]);
  return demo;
}

/** ?theme=light|dark pins the theme for artboard frames. */
export function useConceptTheme() {
  const [params] = useSearchParams();
  const theme = params.get("theme");
  useEffect(() => {
    const root = document.documentElement;
    const prev = root.dataset.theme;
    if (theme === "light" || theme === "dark") root.dataset.theme = theme;
    return () => { if (prev) root.dataset.theme = prev; else delete root.dataset.theme; };
  }, [theme]);
}

export function usePager(s: Scenario, letter: string) {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const siblings = scenariosIn(s.category);
  const i = siblings.findIndex((x) => x.id === s.id);
  const prev = siblings[i - 1];
  const next = siblings[i + 1];
  const q = params.toString() ? `?${params}` : "";
  const href = (id: string) => `/concept/${letter}/${id}${q}`;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.closest(".dk") || /INPUT|TEXTAREA|SELECT/.test(t.tagName))) return;
      if (e.key === "[" && prev) navigate(href(prev.id));
      if (e.key === "]" && next) navigate(href(next.id));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });
  const cat = categoryOf(s.category);
  return { prev, next, href, cat, index: i + 1, total: siblings.length, fig: `${Number(cat?.index ?? 0)}.${i + 1}` };
}

export function Stage({ s, tone, demo, nonce = 0 }: { s: Scenario; tone: "bad" | "good"; demo?: DemoModule; nonce?: number }) {
  const Comp = demo ? (tone === "bad" ? demo.Bad : demo.Good) : null;
  const kind = frameFor(s.platform, demo?.meta?.frame);
  return (
    <div className={`cx-stage cx-stage--${kind}`} data-tone={tone} data-own-motion={s.category === "motion" || undefined}>
      <DeviceFrame kind={kind} height={demo?.meta?.height}>
        {Comp ? <Comp key={nonce} /> : <div className="demo-loading" role="status" aria-label="Loading demo" />}
      </DeviceFrame>
    </div>
  );
}

export function ResetIcon() {
  return (
    <svg aria-hidden="true" width="14" height="14" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 10a6 6 0 1 1-1.8-4.3M16 4v3.5h-3.5" />
    </svg>
  );
}

export function SearchIcon() {
  return (
    <svg aria-hidden="true" width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
      <path d="M9 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12Zm8 2-3.8-3.8" />
    </svg>
  );
}

export { CATEGORIES, scenariosIn };
export const hostOf = (url: string) => { try { return new URL(url).hostname.replace(/^www\./, ""); } catch { return url; } };
