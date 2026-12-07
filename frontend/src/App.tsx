import { useEffect } from "react";
import { BrowserRouter, Link, Route, Routes, useLocation } from "react-router-dom";

import AlbumPage from "./pages/AlbumPage";
import NotFoundPage from "./pages/NotFoundPage";
import TrackPage from "./pages/TrackPage";

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <div className="app-shell">
        <a className="skip-link" href="#main-content">
          Skip to content
        </a>
        <header className="site-header">
          <Link className="brand" to="/">
            <span className="brand-mark" aria-hidden="true">
              ☀
            </span>
            <span>Long Hot Summer</span>
          </Link>
          <p className="header-note">An unofficial album companion</p>
        </header>

        <main id="main-content" className="site-main">
          <Routes>
            <Route path="/" element={<AlbumPage />} />
            <Route path="/tracks/:slug" element={<TrackPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </main>

        <footer className="site-footer">
          <p>An unofficial fan project. Not affiliated with the artist or rights holders.</p>
          <p>No album artwork, audio recordings or lyrics are included.</p>
        </footer>
      </div>
    </BrowserRouter>
  );
}

export default App;
