import { Suspense, lazy, useEffect, useRef } from "react";
import { Navigate, Route, Routes, useLocation, useNavigationType, useParams } from "react-router-dom";
import { guideUrl, principleUrl, topicUrl, libraryUrl } from "./lib/routes";
import { Layout } from "./components/Layout";
import { Home } from "./pages/Home";
import { ScenarioPage } from "./pages/ScenarioPage";
import { LibraryPage } from "./pages/LibraryPage";
import { SkillsPage } from "./pages/SkillsPage";
const ResearchIndex = lazy(() => import("./pages/GuidesPage").then((m) => ({ default: m.ResearchIndex })));
const ResearchDocPage = lazy(() => import("./pages/GuidesPage").then((m) => ({ default: m.ResearchDocPage })));
import { NotFound } from "./pages/NotFound";
import { CATEGORIES, PRINCIPLES } from "./lib/data";
import { CapturePage } from "./pages/CapturePage";

const scrollPositions = new Map<string, number>();
/**
 * The scroll position of the page on screen. One listener for the app's life: while a navigation
 * is in flight (`frozen`) scroll events are ignored, because the incoming page fires them (a
 * shorter document clamps the scroll) before any effect of ours has run.
 */
const live = { key: "", y: 0, frozen: false };
if (typeof window !== "undefined") {
  window.addEventListener("scroll", () => { if (!live.frozen) live.y = window.scrollY; }, { passive: true });
}

function RouteEffects() {
  const { pathname, hash, key } = useLocation();
  const navType = useNavigationType();
  const firstMount = useRef(true);
  const prevPath = useRef(pathname);

  // During render, before the new page reaches the DOM: file the outgoing page's position and stop listening.
  if (live.key !== key) {
    if (live.key) scrollPositions.set(live.key, live.y);
    live.key = key;
    live.frozen = true;
  }

  // Runs once per history entry. navType is read, not a dependency: it changing on its own
  // (a filter writing ?q= with replace) is not a navigation.
  useEffect(() => {
    // Whatever happens below, start tracking this page once its scroll position has been set.
    const track = () => { live.y = window.scrollY; live.frozen = false; };
    const samePage = prevPath.current === pathname;
    prevPath.current = pathname;
    const first = firstMount.current;
    firstMount.current = false;

    if (hash) {
      const el = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (el) { el.scrollIntoView(); track(); return; }
    }
    if (navType === "POP") {
      const saved = scrollPositions.get(key);
      if (typeof saved === "number") {
        // A long page may still be laying out: keep trying for a few frames until it lands.
        let tries = 0;
        let raf = 0;
        const go = () => {
          window.scrollTo(0, saved);
          if (Math.abs(window.scrollY - saved) > 2 && tries++ < 40) raf = requestAnimationFrame(go);
          else track();
        };
        go();
        return () => { cancelAnimationFrame(raf); };
      }
      window.scrollTo(0, 0);
      track();
      return;
    }
    // Same page, new query string (filters, lenses): keep the scroll position and the focus.
    if (samePage && navType === "REPLACE") { track(); return; }
    window.scrollTo(0, 0);
    track();
    if (!first) document.getElementById("main")?.focus({ preventScroll: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, hash, key]);

  return null;
}

/** Old URLs keep working (protect list rows 7 and 12). */
function OldResearch() {
  const { slug = "" } = useParams();
  const { hash } = useLocation();
  return <Navigate to={`${guideUrl(slug)}${hash}`} replace />;
}
function OldTopic() {
  const { category = "" } = useParams();
  if (!CATEGORIES.some((c) => c.slug === category)) return <NotFound />;
  return <Navigate to={topicUrl(category)} replace />;
}
function OldPrinciples() {
  const { hash } = useLocation();
  const id = hash ? decodeURIComponent(hash.slice(1)) : "";
  // Old group anchors (#g-ia) have no single principle: land on the whole lens.
  return <Navigate to={PRINCIPLES.some((p) => p.id === id) ? principleUrl(id) : libraryUrl({ lens: "principle" })} replace />;
}

function RouteFallback() {
  return (
    <div className="page" role="status" aria-busy="true" style={{ minHeight: "100dvh", paddingTop: "var(--space-8)" }}>
      <span className="visually-hidden">Loading page…</span>
    </div>
  );
}

export function App() {
  return (
    <>
      <RouteEffects />
      <Routes>
        <Route path="capture/:id" element={<CapturePage />} />
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="patterns/:category" element={<OldTopic />} />
          <Route path="p/:id" element={<ScenarioPage />} />
          <Route path="principles" element={<OldPrinciples />} />
          <Route path="library" element={<LibraryPage />} />
          <Route path="skills" element={<SkillsPage />} />
          <Route path="guides" element={<Suspense fallback={<RouteFallback />}><ResearchIndex /></Suspense>} />
          <Route path="guides/:slug" element={<Suspense fallback={<RouteFallback />}><ResearchDocPage /></Suspense>} />
          <Route path="research" element={<Navigate to="/guides" replace />} />
          <Route path="research/:slug" element={<OldResearch />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </>
  );
}
