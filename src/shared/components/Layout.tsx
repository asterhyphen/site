import { useCallback, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import Preloader from "../../features/preloader/Preloader";
import SpiralBackground from "./SpiralBackground";

export default function Layout({ children }: { children: ReactNode }) {
  const location = useLocation();
  const [menuOpenPath, setMenuOpenPath] = useState<string | null>(null);
  const [hasLoaded, setHasLoaded] = useState(false);
  const isMenuOpen = menuOpenPath === location.pathname;

  const handlePreloaderComplete = useCallback(() => {
    setHasLoaded(true);
  }, []);

  useEffect(() => {
    document.body.style.overflow = isMenuOpen || !hasLoaded ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMenuOpen, hasLoaded]);

  return (
    <div className="app-shell">
      <SpiralBackground />
      {!hasLoaded && <Preloader onComplete={handlePreloaderComplete} />}

      <header className="site-header">
        <div className="header-inner">
          <div className="nav-logo">
            <Link to="/" className="logo-link">
              <span className="logo-text">Ahmed.-</span>
            </Link>
          </div>

          <nav className="desktop-nav" aria-label="Main Navigation">
            <div className="nav-links">
              <Link
                to="/"
                className={`nav-link ${location.pathname === "/" ? "active" : ""}`}
              >
                Home
              </Link>
              <Link
                to="/projects"
                className={`nav-link ${location.pathname === "/projects" ? "active" : ""}`}
              >
                Projects
              </Link>
            </div>
          </nav>

          <button
            type="button"
            className={`menu-toggle-btn ${isMenuOpen ? "open" : ""}`}
            onClick={() => setMenuOpenPath(isMenuOpen ? null : location.pathname)}
            aria-label={isMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={isMenuOpen}
          >
            <span className="menu-btn-line top" aria-hidden="true" />
            <span className="menu-btn-line bottom" aria-hidden="true" />
          </button>
        </div>
      </header>

      <div
        className={`fullscreen-menu-overlay ${isMenuOpen ? "active" : ""}`}
        aria-hidden={!isMenuOpen}
      >
        <div className="menu-backdrop" onClick={() => setMenuOpenPath(null)} aria-hidden="true" />
        <div className="menu-inner">
          <div className="menu-nav-links">
            <Link
              to="/"
              className={`menu-nav-link ${location.pathname === "/" ? "active" : ""}`}
              onClick={() => setMenuOpenPath(null)}
            >
              <span className="menu-text">Home</span>
            </Link>
            <Link
              to="/projects"
              className={`menu-nav-link ${location.pathname === "/projects" ? "active" : ""}`}
              onClick={() => setMenuOpenPath(null)}
            >
              <span className="menu-text">Projects</span>
            </Link>
          </div>
        </div>
      </div>

      <main className={`page-content-wrapper ${hasLoaded ? "loaded" : ""}`} role="main">
        {children}
      </main>
    </div>
  );
}
