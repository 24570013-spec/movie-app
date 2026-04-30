import { apiUrl, fetcher, mediaUrl, isAuthenticated } from '../../lib/api';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';

function RatingBadge({ nilai, besar }) {
  if (!nilai) return null;
  const n = parseFloat(nilai);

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
        padding: besar ? '0.5rem 1.1rem' : '0.3rem 0.65rem',
        borderRadius: '0.5rem',
        fontSize: besar ? '1.1rem' : '0.82rem',
        boxShadow: `0 2px 10px ${shadow}`,
        whiteSpace: 'nowrap',
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.25rem'
      }}
    >
      ★ {n.toFixed(1)}{besar ? ' / 10' : ''}
    </span>
  );
}

function InfoBaris({ label, nilai }) {
  if (!nilai) return null;
  return (
    <div className="detail-info-baris">
      <span className="detail-info-label">{label}:</span>
      <span className="detail-info-nilai">{nilai}</span>
    </div>
  );
}

function DetailSeksi({ judul, nilai }) {
  if (!nilai) return null;
  return (
    <div className="detail-seksi">
      <h3 className="detail-seksi-judul">{judul}</h3>
      <p className="detail-seksi-nilai">{nilai}</p>
    </div>
  );
}

export default function DetailFilm({ movie }) {
  const router = useRouter();
  const [loggedIn, setLoggedIn] = useState(false);

  useEffect(() => {
    setLoggedIn(isAuthenticated());
  }, []);

  return (
    <div>
      {/* Tombol kembali */}
      <div className="mb-4">
        <button onClick={() => router.back()} className="btn btn-outline-secondary btn-sm">
          ← Kembali
        </button>
      </div>

      <div className="row g-4">
        {/* Kolom kiri — Cover */}
        <div className="col-lg-3 col-md-4">
          <div style={{ position: 'sticky', top: '1rem' }}>
            {movie.cover ? (
              <img
                src={mediaUrl(movie.cover)}
                alt={movie.judul}
                style={{
                  width: '100%',
                  borderRadius: '1rem',
                  boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
                  objectFit: 'cover',
                  aspectRatio: '2/3'
                }}
              />
            ) : (
              <div
                style={{
                  width: '100%',
                  aspectRatio: '2/3',
                  borderRadius: '1rem',
                  background: 'linear-gradient(135deg, rgba(59,130,246,0.2), rgba(14,165,233,0.2))',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '4rem',
                  opacity: 0.4,
                  border: '1px solid rgba(148,163,184,0.2)'
                }}
              >
                🎬
              </div>
            )}

            {/* Rating di bawah cover */}
            {movie.rating && (
              <div className="text-center mt-3">
                <RatingBadge nilai={movie.rating} besar />
              </div>
            )}

            {/* Tombol edit jika login */}
            {loggedIn && (
              <div className="mt-3">
                <Link href={`/edit/${movie.id_film}`} className="btn btn-success w-100">
                  ✏️ Edit Film
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Kolom kanan — Info */}
        <div className="col-lg-9 col-md-8">
          <div className="detail-konten">
            {/* Judul */}
            <h1 className="detail-judul">{movie.judul}</h1>

            {/* Info singkat (durasi, genre) */}
            <div className="detail-info-singkat">
              <InfoBaris label="Durasi" nilai={movie.durasi} />
              <InfoBaris label="Genre" nilai={movie.genre} />
            </div>

            {/* Badge tahun & bahasa */}
            {(movie.tahun_rilis || movie.bahasa) && (
              <div className="d-flex flex-wrap gap-2 mb-4">
                {movie.tahun_rilis && (
                  <span className="badge py-2 px-3" style={{ background: 'rgba(148,163,184,0.15)', color: '#94a3b8', borderRadius: '0.75rem' }}>
                    📅 {movie.tahun_rilis}
                  </span>
                )}
                {movie.bahasa && (
                  <span className="badge py-2 px-3" style={{ background: 'rgba(148,163,184,0.15)', color: '#94a3b8', borderRadius: '0.75rem' }}>
                    🌐 {movie.bahasa}
                  </span>
                )}
              </div>
            )}

            {/* Sinopsis */}
            {movie.sinopsis && (
              <p className="detail-sinopsis">{movie.sinopsis}</p>
            )}

            <hr className="detail-divider" />

            {/* Seksi detail */}
            <DetailSeksi judul="Sutradara" nilai={movie.sutradara} />
            <DetailSeksi judul="Penulis" nilai={movie.penulis} />
            <DetailSeksi judul="Produser" nilai={movie.produser} />
            <DetailSeksi judul="Pemain" nilai={movie.pemain} />

            {/* Jika semua seksi kosong */}
            {!movie.sutradara && !movie.penulis && !movie.produser && !movie.pemain && (
              <p className="text-muted">Belum ada informasi tambahan untuk film ini.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export async function getServerSideProps({ params }) {
  try {
    const payload = await fetcher(apiUrl(`/movies/${params.id}`));
    const movie = payload.data || payload;
    return { props: { movie } };
  } catch {
    return { notFound: true };
  }
}
