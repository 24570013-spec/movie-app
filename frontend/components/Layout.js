import Link from 'next/link';
import { useRouter } from 'next/router';
import { useEffect, useState, useCallback } from 'react';
import { isAuthenticated, apiUrl, fetcher, removeAuthToken, fetchSettings, DEFAULT_SETTINGS, mediaUrl } from '../lib/api';

export default function Layout({ children, settings: initialSettings }) {
  const router = useRouter();
  const [loggedIn, setLoggedIn] = useState(false);
  const [navSearch, setNavSearch] = useState('');
  const [settings, setSettings] = useState(initialSettings || DEFAULT_SETTINGS);

  const refreshAuth = useCallback(() => {
    setLoggedIn(isAuthenticated());
  }, []);

  useEffect(() => {
    refreshAuth();
    window.addEventListener('storage', refreshAuth);
    return () => window.removeEventListener('storage', refreshAuth);
  }, [refreshAuth]);

  useEffect(() => {
    refreshAuth();
  }, [router.pathname, refreshAuth]);

  // Load settings dari cache/API saat mount, lalu listen event update
  useEffect(() => {
    // Ambil dari cache dulu (tidak flicker)
    fetchSettings().then(setSettings);

    // Sinkron langsung saat settings disimpan di tab yang sama
    const handleSettingsUpdate = (e) => {
      if (e.detail) setSettings((prev) => ({ ...prev, ...e.detail }));
    };
    window.addEventListener('sj:settings-updated', handleSettingsUpdate);
    return () => window.removeEventListener('sj:settings-updated', handleSettingsUpdate);
  }, []);

  useEffect(() => {
    if (router.pathname === '/') {
      setNavSearch(router.query.q || '');
    } else {
      setNavSearch('');
    }
  }, [router.pathname, router.query.q]);

  const handleNavSearch = useCallback(
    (e) => {
      e.preventDefault();
      const q = navSearch.trim();
      if (router.pathname === '/') {
        router.push({ pathname: '/', query: q ? { q } : {} }, undefined, { shallow: true });
      } else {
        router.push({ pathname: '/', query: q ? { q } : {} });
      }
    },
    [navSearch, router]
  );

  const handleLogout = useCallback(async () => {
    try {
      await fetcher(apiUrl('/auth/logout'), { method: 'POST' });
    } catch (_) {}
    removeAuthToken();
    setLoggedIn(false);
    router.push('/');
  }, [router]);

  // Gambar logo: bisa URL atau path upload
  const logoSrc = settings.site_logo ? mediaUrl(settings.site_logo) : null;

  return (
    <div>
      {/* Admin Bar */}
      {loggedIn && (
        <div className="admin-bar">
          <div className="container d-flex align-items-center justify-content-between">
            <div className="d-flex align-items-center gap-3">
              <span className="admin-bar-label">
                <span className="admin-bar-dot" />
                Mode Admin
              </span>
              <div className="d-flex gap-2">
                <Link href="/add" className="admin-bar-btn admin-bar-btn-primary">
                  + Tambah Film
                </Link>
                <Link href="/admin/settings" className="admin-bar-btn">
                  ⚙ Pengaturan Tampilan
                </Link>
                <Link href="/dashboard" className="admin-bar-btn">
                  Dashboard
                </Link>
              </div>
            </div>
            <button onClick={handleLogout} className="admin-bar-btn admin-bar-btn-danger">
              Keluar
            </button>
          </div>
        </div>
      )}

      {/* Navbar */}
      <nav className="navbar navbar-expand-lg navbar-dark imdb-navbar">
        <div className="container">
          <Link href="/" className="navbar-brand imdb-brand">
            {logoSrc ? (
              <img src={logoSrc} alt={settings.site_name} className="navbar-logo" />
            ) : (
              <span className="imdb-badge">{settings.site_badge}</span>
            )}
            <span>{settings.site_name}</span>
          </Link>

          <form className="imdb-search-wrap d-none d-lg-flex" onSubmit={handleNavSearch}>
            <input
              type="text"
              className="form-control imdb-search"
              placeholder="Cari film..."
              aria-label="Cari film"
              value={navSearch}
              onChange={(e) => setNavSearch(e.target.value)}
            />
          </form>

          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#navbarNav"
            aria-controls="navbarNav"
            aria-expanded="false"
            aria-label="Toggle navigation"
          >
            <span className="navbar-toggler-icon" />
          </button>

          <div className="collapse navbar-collapse" id="navbarNav">
            <form className="d-flex d-lg-none my-2" onSubmit={handleNavSearch}>
              <input
                type="text"
                className="form-control imdb-search me-2"
                placeholder="Cari film..."
                value={navSearch}
                onChange={(e) => setNavSearch(e.target.value)}
              />
              <button className="btn btn-primary" type="submit">Cari</button>
            </form>

            <ul className="navbar-nav ms-auto align-items-lg-center">
              <li className="nav-item">
                <Link href="/" className={`nav-link ${router.pathname === '/' ? 'active' : ''}`}>
                  Daftar Film
                </Link>
              </li>
              {loggedIn ? (
                <>
                  <li className="nav-item">
                    <Link href="/add" className={`nav-link ${router.pathname === '/add' ? 'active' : ''}`}>
                      Tambah Film
                    </Link>
                  </li>
                  <li className="nav-item">
                    <Link href="/dashboard" className={`nav-link ${router.pathname === '/dashboard' ? 'active' : ''}`}>
                      Dashboard
                    </Link>
                  </li>
                  <li className="nav-item ms-lg-2">
                    <button onClick={handleLogout} className="btn btn-sm navbar-logout-btn">
                      Keluar
                    </button>
                  </li>
                </>
              ) : (
                <li className="nav-item ms-lg-2">
                  <Link href="/login" className="btn btn-sm navbar-login-btn">
                    Masuk
                  </Link>
                </li>
              )}
            </ul>
          </div>
        </div>
      </nav>

      <main className="container py-4 main-container">{children}</main>

      <footer className="footer-utama">
        <div className="container">
          <div className="footer-konten">
            {/* Kiri: nama + deskripsi */}
            <div className="footer-brand">
              {logoSrc ? (
                <img src={logoSrc} alt={settings.site_name} className="footer-logo" />
              ) : (
                <span className="imdb-badge" style={{ fontSize: '0.8rem' }}>{settings.site_badge}</span>
              )}
              <span className="footer-brand-nama">{settings.site_name}</span>
            </div>

            {/* Tengah: copyright */}
            <div className="footer-copy">{settings.footer_teks}</div>

            {/* Kanan: media sosial */}
            {(settings.social_instagram || settings.social_twitter || settings.social_facebook) && (
              <div className="footer-sosial">
                {settings.social_instagram && (
                  <a href={settings.social_instagram} target="_blank" rel="noopener noreferrer" className="footer-sosial-link" title="Instagram">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>
                  </a>
                )}
                {settings.social_twitter && (
                  <a href={settings.social_twitter} target="_blank" rel="noopener noreferrer" className="footer-sosial-link" title="Twitter / X">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
                  </a>
                )}
                {settings.social_facebook && (
                  <a href={settings.social_facebook} target="_blank" rel="noopener noreferrer" className="footer-sosial-link" title="Facebook">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
}
