import { Suspense, lazy, useEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import Layout from "../shared/components/Layout";
import SmoothScroll from "../shared/components/SmoothScroll";
import HomePage from "../features/home/HomePage";
import "../shared/styles/layout.css";

const ProjectsPage = lazy(() => import("../features/projects/ProjectsPage"));
const LetterPage = lazy(() => import("../features/letter/LetterPage"));
const AppRedirectPage = lazy(() => import("../features/redirects/AppRedirectPage"));
const NotFoundPage = lazy(() => import("../features/redirects/NotFoundPage"));

export default function App() {
  const location = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  return (
    <SmoothScroll>
      <Layout>
        <Suspense fallback={<div className="route-loading-fallback">Loading...</div>}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/projects" element={<ProjectsPage />} />
            <Route path="/letter" element={<LetterPage />} />
            <Route path="/app/:slug" element={<AppRedirectPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </Layout>
    </SmoothScroll>
  );
}
