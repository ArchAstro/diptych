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

function RouteEffects() {
  const { pathname, hash, key } = useLocation();
  const navType = useNavigationType();
  const firstMount = useRef(true);
  const prevPath = useRef(pathname);

  // Save on scroll only. Saving in the cleanup would run after the next page has rendered and
  // record that page's (clamped) position under this page's key.
  useEffect(() => {
    const save = () => { scrollPositions.set(key, window.scrollY); };
    window.addEventListener("scroll", save, { passive: true });
    return () => window.removeEventListener("scroll", save);
  }, [key]);

  // Runs once per history entry. navType is read, not a dependency: it changing on its own
  // (a filter writing ?q= with replace) is not a navigation.
  useEffect(() => {
    const samePage = prevPath.current === pathname;
    prevPath.current = pathname;
    const first = firstMount.current;
    firstMount.current = false;

    if (hash) {
      const el = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (el) { el.scrollIntoView(); return; }
    }
    if (navType === "POP") {
      const saved = scrollPositions.get(key);
      if (typeof saved === "number") {
        // A long page may still be laying out: keep trying for a few frames until it lands.
        let tries = 0;
        let raf = 0;
        const go = () => {
          window.scrollTo(0, saved);
          if (Math.abs(window.scrollY - saved) > 2 && tries++ < 20) raf = requestAnimationFrame(go);
        };
        go();
        return () => cancelAnimationFrame(raf);
      }
      window.scrollTo(0, 0);
      return;
    }
    // Same page, new query string (filters, lenses): keep the scroll position and the focus.
    if (samePage && navType === "REPLACE") return;
    window.scrollTo(0, 0);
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
