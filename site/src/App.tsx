import { Suspense, lazy, useEffect, useRef } from "react";
import { Navigate, Route, Routes, useLocation, useNavigationType, useParams } from "react-router-dom";
import { guideUrl, principleUrl, topicUrl, libraryUrl } from "./lib/routes";
import { Layout } from "./components/Layout";
import { Home } from "./pages/Home";
import { ScenarioPage } from "./pages/ScenarioPage";
import { LibraryPage } from "./pages/LibraryPage";
import { SkillsPage } from "./pages/SkillsPage";
const ResearchIndex = lazy(() => import("./pages/ResearchPage").then((m) => ({ default: m.ResearchIndex })));
const ResearchDocPage = lazy(() => import("./pages/ResearchPage").then((m) => ({ default: m.ResearchDocPage })));
import { NotFound } from "./pages/NotFound";
import { CapturePage } from "./pages/CapturePage";
// Overhaul concept mocks: development only, never in the production bundle.
const ConceptRoute = import.meta.env.DEV ? lazy(() => import("./concepts")) : null;

const scrollPositions = new Map<string, number>();

function RouteEffects() {
  const { pathname, hash, key } = useLocation();
  const navType = useNavigationType();
  const firstMount = useRef(true);

  useEffect(() => {
    const save = () => {
      scrollPositions.set(key, window.scrollY);
    };
    window.addEventListener("scroll", save, { passive: true });
    return () => {
      save();
      window.removeEventListener("scroll", save);
    };
  }, [key]);

  useEffect(() => {
    if (hash) {
      const targetId = decodeURIComponent(hash.slice(1));
      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView();
        return;
      }
    }
    if (navType === "POP") {
      const saved = scrollPositions.get(key);
      if (typeof saved === "number") {
        window.scrollTo(0, saved);
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash, navType, key]);

  useEffect(() => {
    if (firstMount.current) {
      firstMount.current = false;
      return;
    }
    if (!hash && navType !== "POP") {
      const main = document.getElementById("main");
      main?.focus({ preventScroll: true });
    }
  }, [pathname, hash, navType]);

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
  return <Navigate to={topicUrl(category)} replace />;
}
function OldPrinciples() {
  const { hash } = useLocation();
  return <Navigate to={hash ? principleUrl(decodeURIComponent(hash.slice(1))) : libraryUrl({ lens: "principle" })} replace />;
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
        {ConceptRoute && <Route path="concept/:letter/:id" element={<Suspense fallback={<RouteFallback />}><ConceptRoute /></Suspense>} />}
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
