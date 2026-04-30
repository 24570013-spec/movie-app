import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { apiUrl, fetcher, isAuthenticated, mediaUrl, fetchSettings } from '../lib/api';

// Warna rating dinamis dengan gradasi halus berdasarkan nilai
function RatingBadge({ nilai }) {
  if (!nilai) return null;
  const n = parseFloat(nilai);

  // Interpolasi warna: merah (0) → oranye (5) → kuning (7) → hijau (9+)
  let bg, color, shadow;
  if (n >= 9) {
    bg = 'linear-gradient(135deg, #10b981, #059669)';
    shadow = 'rgba(16,185,129,0.4)';
    color = '#fff';
  } else if (n >= 8) {
    bg = 'linear-gradient(135deg, #22c55e, #16a34a)';
    shadow = 'rgba(34,197,94,0.4)';
    color = '#fff';
  } else if (n >= 7) {
    bg = 'linear-gradient(135deg, #84cc16, #65a30d)';
    shadow = 'rgba(132,204,22,0.4)';
    color = '#fff';
  } else if (n >= 6) {
    bg = 'linear-gradient(135deg, #eab308, #ca8a04)';
    shadow = 'rgba(234,179,8,0.4)';
    color = '#0f172a';
  } else if (n >= 5) {
    bg = 'linear-gradient(135deg, #f97316, #ea580c)';
    shadow = 'rgba(249,115,22,0.4)';
    color = '#fff';
  } else if (n >= 3) {
    bg = 'linear-gradient(135deg, #ef4444, #dc2626)';
    shadow = 'rgba(239,68,68,0.4)';
    color = '#fff';
  } else {
    bg = 'linear-gradient(135deg, #b91c1c, #991b1b)';
    shadow = 'rgba(185,28,28,0.4)';
    color = '#fff';
  }

  return (
    <span
      style={{
        background: bg,
        color,
        fontWeight: 700,
        padding: '0.3rem 0.65rem',
        borderRadius: '0.5rem',
        fontSize: '0.82rem',
        boxShadow: `0 2px 10px ${shadow}`,
        whiteSpace: 'nowrap',
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.25rem',
        letterSpacing: '0.01em'
      }}
    >
      ★ {n.toFixed(1)}
    </span>
  );
}

export default function Home({ movies: initialMovies, settings }) {
  const router = useRouter();
  const [movies, setMovies] = useState(initialMovies);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'table'

  // Sync search input with query param
  useEffect(() => {
    const q = router.query.q || '';
    setSearch(q);
    if (q) {
      performSearch(q);
    } else {
      // Reset to initial movies if no query
      setMovies(initialMovies);
    }
  }, [router.query.q]);

  const performSearch = async (query) => {
    setLoading(true);
    setErrorMessage('');
    try {
      const params = new URLSearchParams({ judul: query }).toString();
      const data = await fetcher(`${apiUrl('/movies/search')}?${params}`);
      setMovies(data.data || data);
    } catch (error) {
      setErrorMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (event) => {
    event.preventDefault();
    const q = search.trim();
    router.push({ pathname: '/', query: q ? { q } : {} }, undefined, { shallow: true });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Yakin ingin menghapus film ini?')) return;
    setErrorMessage('');
    try {
      await fetcher(apiUrl(`/movies/${id}`), { method: 'DELETE' });
      setMovies((current) => current.filter((movie) => movie.id_film !== id));
    } catch (error) {
      setErrorMessage(error.message);
    }
  };

  useEffect(() => {
    setLoggedIn(isAuthenticated());
  }, []);

  return (
    <div>
      {/* Hero Section */}
      <section className="page-hero p-4 p-md-5 mb-4 shadow-card">
        <div className="row align-items-center">
          <div className="col-md-7">
            <h1 className="display-5 fw-bold mb-3">{settings?.hero_judul || 'Sinema Jayakarta'}</h1>
            <p className="lead mb-4" style={{ color: 'rgba(248,250,252,0.85)' }}>
              {settings?.hero_deskripsi || 'Temukan daftar film, lihat detail, tambah, edit, dan hapus data film.'}
            </p>
            <div className="d-flex flex-wrap gap-2">
              <span className="badge py-2 px-3 fw-semibold" style={{ background: 'rgba(255,255,255,0.2)', backdropFilter: 'blur(8px)', borderRadius: '0.75rem', fontSize: '0.9rem' }}>
                🎬 {movies.length} Film
              </span>
            </div>
          </div>
          <div className="col-md-5 text-md-end mt-4 mt-md-0">
            {settings?.hero_gambar && (
              <img
                src={settings.hero_gambar}
                alt="Hero"
                className="img-fluid rounded-4 shadow"
                style={{ maxHeight: '220px', objectFit: 'cover', width: '100%' }}
              />
            )}
          </div>
        </div>
      </section>

      {/* Film List */}
      <div className="movie-table-card shadow-card mb-4" style={{ borderRadius: '1rem', padding: '1.5rem' }}>
        {errorMessage && (
          <div className="alert alert-danger mb-4" role="alert">
            {errorMessage}
          </div>
        )}

        {/* Toolbar */}
        <div className="d-flex flex-column flex-lg-row justify-content-between align-items-start align-items-lg-center gap-3 mb-4">
          <div>
            <h2 className="h5 mb-1 fw-bold">Daftar Film</h2>
            <p className="mb-0 text-muted small">
              {loading ? 'Mencari...' : search ? `Hasil pencarian: "${search}" — ${movies.length} film` : `${movies.length} film tersedia`}
            </p>
          </div>
          <div className="d-flex align-items-center gap-2 flex-wrap">
            {/* View Toggle */}
            <div className="view-toggle">
              <button
                className={`view-toggle-btn ${viewMode === 'grid' ? 'active' : ''}`}
                onClick={() => setViewMode('grid')}
                title="Grid View"
              >
                ⊞ Grid
              </button>
              <button
                className={`view-toggle-btn ${viewMode === 'table' ? 'active' : ''}`}
                onClick={() => setViewMode('table')}
                title="Table View"
              >
                ☰ Tabel
              </button>
            </div>
            {/* Search */}
            <form className="d-flex" onSubmit={handleSearch} style={{ minWidth: '260px' }}>
              <input
                className="form-control me-2"
                type="search"
                placeholder="Cari judul film..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <button className="btn btn-primary" type="submit" disabled={loading}>
                Cari
              </button>
            </form>
          </div>
        </div>

        {/* Loading Skeleton */}
        {loading && (
          <div className="movie-grid">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="skeleton skeleton-card" />
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && movies.length === 0 && (
          <div className="empty-state">
            <div className="empty-state-icon">🎬</div>
            <div className="empty-state-title">Tidak ada film ditemukan</div>
            <div className="empty-state-text">
              {search ? `Tidak ada film dengan judul "${search}". Coba kata kunci lain.` : 'Belum ada film yang ditambahkan.'}
            </div>
            {search && (
              <button className="btn btn-outline-primary" onClick={() => router.push('/')}>
                Lihat Semua Film
              </button>
            )}
          </div>
        )}

        {/* Grid View */}
        {!loading && movies.length > 0 && viewMode === 'grid' && (
          <div className="movie-grid">
            {movies.map((movie) => (
              <div key={movie.id_film} className="movie-card">
                <Link href={`/movies/${movie.id_film}`} style={{ textDecoration: 'none' }}>
                  {movie.cover ? (
                    <img
                      src={mediaUrl(movie.cover)}
                      alt={movie.judul}
                      className="movie-card-cover"
                    />
                  ) : (
                    <div className="movie-card-cover-placeholder">
                      🎬
                    </div>
                  )}
                </Link>
                <div className="movie-card-body">
                  <div className="movie-card-title">
                    <Link href={`/movies/${movie.id_film}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                      {movie.judul}
                    </Link>
                  </div>
                  <div className="movie-card-meta">
                    {movie.tahun_rilis && <span>📅 {movie.tahun_rilis}</span>}
                    {movie.bahasa && <span>🌐 {movie.bahasa}</span>}
                    {movie.rating && (
                      <RatingBadge nilai={movie.rating} />
                    )}
                  </div>
                  {movie.genre && (
                    <div className="movie-card-genre">
                      {movie.genre.split(',').map((g, i) => (
                        <span key={i} className="tabel-genre-badge">{g.trim()}</span>
                      ))}
                    </div>
                  )}
                  {movie.sutradara && (
                    <p className="text-muted small mb-0">🎥 {movie.sutradara}</p>
                  )}
                  {loggedIn && (
                    <div className="movie-card-actions">
                      <Link href={`/edit/${movie.id_film}`} className="btn btn-sm btn-outline-success flex-fill">
                        Edit
                      </Link>
                      <button
                        className="btn btn-sm btn-outline-danger flex-fill"
                        onClick={() => handleDelete(movie.id_film)}
                      >
                        Hapus
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Table View */}
        {!loading && movies.length > 0 && viewMode === 'table' && (
          <div className="table-responsive">
            <table className="tabel-film">
              <thead>
                <tr>
                  <th style={{ width: '72px' }}>Cover</th>
                  <th>Judul</th>
                  <th style={{ width: '90px' }}>Tahun</th>
                  <th>Sutradara</th>
                  <th>Genre</th>
                  <th style={{ width: '90px' }}>Rating</th>
                  <th style={{ width: '100px' }}>Bahasa</th>
                  <th style={{ width: loggedIn ? '180px' : '90px' }} className="text-end">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {movies.map((movie) => (
                  <tr key={movie.id_film}>
                    {/* Cover */}
                    <td>
                      {movie.cover ? (
                        <img
                          src={mediaUrl(movie.cover)}
                          alt={movie.judul}
                          className="tabel-cover"
                        />
                      ) : (
                        <div className="tabel-cover-placeholder">🎬</div>
                      )}
                    </td>

                    {/* Judul + Durasi */}
                    <td>
                      <Link href={`/movies/${movie.id_film}`} className="tabel-judul-link">
                        {movie.judul}
                      </Link>
                      {movie.durasi && (
                        <div className="tabel-sub">⏱ {movie.durasi}</div>
                      )}
                    </td>

                    {/* Tahun */}
                    <td className="tabel-muted">{movie.tahun_rilis || '—'}</td>

                    {/* Sutradara */}
                    <td className="tabel-muted">{movie.sutradara || '—'}</td>

                    {/* Genre */}
                    <td>
                      {movie.genre ? (
                        <div className="tabel-genre-wrap">
                          {movie.genre.split(',').map((g, i) => (
                            <span key={i} className="tabel-genre-badge">{g.trim()}</span>
                          ))}
                        </div>
                      ) : (
                        <span className="tabel-muted">—</span>
                      )}
                    </td>

                    {/* Rating */}
                    <td>
                      {movie.rating ? (
                        <RatingBadge nilai={movie.rating} />
                      ) : (
                        <span className="tabel-muted">—</span>
                      )}
                    </td>

                    {/* Bahasa */}
                    <td className="tabel-muted">{movie.bahasa || '—'}</td>

                    {/* Aksi */}
                    <td className="text-end">
                      <div className="tabel-aksi">
                        <Link href={`/movies/${movie.id_film}`} className="btn btn-sm tabel-btn-detail">
                          Detail
                        </Link>
                        {loggedIn && (
                          <>
                            <Link href={`/edit/${movie.id_film}`} className="btn btn-sm tabel-btn-edit">
                              Edit
                            </Link>
                            <button
                              className="btn btn-sm tabel-btn-hapus"
                              onClick={() => handleDelete(movie.id_film)}
                            >
                              Hapus
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export async function getServerSideProps() {
  const { apiUrl, fetchSettings } = await import('../lib/api');
  const [moviesRes, settings] = await Promise.all([
    fetch(apiUrl('/movies')).then((r) => r.json()).catch(() => ({ data: [] })),
    fetchSettings()
  ]);
  const movies = moviesRes.data || moviesRes || [];
  return { props: { movies, settings } };
}
