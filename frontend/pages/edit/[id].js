import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { apiUrl, fetcher, isAuthenticated, mediaUrl } from '../../lib/api';

export default function EditMovie({ movie }) {
  const router = useRouter();
  const [form, setForm] = useState({
    judul: movie.judul || '',
    tahun_rilis: movie.tahun_rilis || '',
    sutradara: movie.sutradara || '',
    sinopsis: movie.sinopsis || '',
    rating: movie.rating || '',
    bahasa: movie.bahasa || '',
    cover: movie.cover || '',
    durasi: movie.durasi || '',
    genre: movie.genre || '',
    penulis: movie.penulis || '',
    produser: movie.produser || '',
    pemain: movie.pemain || ''
  });
  const [saving, setSaving] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [coverFile, setCoverFile] = useState(null);

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  useEffect(() => {
    if (!isAuthenticated()) {
      router.replace('/login');
      return;
    }
    setCheckingAuth(false);
  }, [router]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setErrorMessage('');

    try {
      const formData = new FormData();
      Object.entries(form).forEach(([key, value]) => {
        formData.append(key, value ?? '');
      });
      if (coverFile) {
        formData.append('coverFile', coverFile);
      }

      await fetcher(apiUrl(`/movies/${movie.id_film}`), {
        method: 'PUT',
        body: formData
      });
      router.push('/');
    } catch (error) {
      setErrorMessage(error.message);
    } finally {
      setSaving(false);
    }
  };

  if (checkingAuth) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-4">
        <h1 className="fw-bold mb-1">Edit Film</h1>
        <p className="text-muted mb-0 small">Perbarui informasi film: <strong style={{ color: '#e2e8f0' }}>{movie.judul}</strong></p>
      </div>

      {errorMessage && (
        <div className="alert alert-danger mb-4" role="alert" style={{ borderRadius: '0.75rem' }}>
          ⚠️ {errorMessage}
        </div>
      )}

      <div style={{ background: 'rgba(15,23,42,0.88)', border: '1px solid rgba(148,163,184,0.15)', borderRadius: '1.25rem', padding: '2rem' }}>
        <form onSubmit={handleSubmit}>
          <div className="row g-4">
            {/* Judul */}
            <div className="col-12">
              <label className="form-label">Judul Film <span style={{ color: '#f87171' }}>*</span></label>
              <input
                name="judul"
                value={form.judul}
                onChange={handleChange}
                className="form-control form-control-lg"
                placeholder="Masukkan judul film"
                required
              />
            </div>

            {/* Tahun & Sutradara */}
            <div className="col-md-6">
              <label className="form-label">Tahun Rilis</label>
              <input
                name="tahun_rilis"
                value={form.tahun_rilis}
                onChange={handleChange}
                className="form-control"
                type="number"
                min="1900"
                max="2100"
                placeholder="Contoh: 2024"
              />
            </div>
            <div className="col-md-6">
              <label className="form-label">Sutradara</label>
              <input
                name="sutradara"
                value={form.sutradara}
                onChange={handleChange}
                className="form-control"
                placeholder="Nama sutradara"
              />
            </div>

            {/* Bahasa & Rating */}
            <div className="col-md-6">
              <label className="form-label">Bahasa</label>
              <input
                name="bahasa"
                value={form.bahasa}
                onChange={handleChange}
                className="form-control"
                placeholder="Contoh: Indonesia, English"
              />
            </div>
            <div className="col-md-6">
              <label className="form-label">Rating <span className="text-muted small">(0 – 10)</span></label>
              <input
                name="rating"
                value={form.rating}
                onChange={handleChange}
                className="form-control"
                type="number"
                min="0"
                max="10"
                step="0.1"
                placeholder="Contoh: 8.5"
              />
            </div>

            {/* Cover Upload */}
            <div className="col-12">
              <label className="form-label">Upload Cover Baru</label>
              <div style={{ border: '2px dashed rgba(148,163,184,0.3)', borderRadius: '0.75rem', padding: '1.5rem', background: 'rgba(30,41,59,0.4)' }}>
                <input
                  name="coverFile"
                  onChange={(e) => setCoverFile(e.target.files?.[0] || null)}
                  className="form-control"
                  type="file"
                  accept="image/*"
                />
                {coverFile ? (
                  <div style={{ marginTop: '1rem', textAlign: 'center' }}>
                    <img
                      src={URL.createObjectURL(coverFile)}
                      alt="Preview baru"
                      style={{ maxHeight: '200px', borderRadius: '0.75rem', boxShadow: '0 8px 24px rgba(0,0,0,0.3)' }}
                    />
                    <p className="text-muted small mt-2 mb-0">📎 {coverFile.name} (cover baru)</p>
                  </div>
                ) : form.cover ? (
                  <div style={{ marginTop: '1rem', textAlign: 'center' }}>
                    <img
                      src={mediaUrl(form.cover)}
                      alt="Cover saat ini"
                      style={{ maxHeight: '200px', borderRadius: '0.75rem', boxShadow: '0 8px 24px rgba(0,0,0,0.3)' }}
                    />
                    <p className="text-muted small mt-2 mb-0">Cover saat ini</p>
                  </div>
                ) : (
                  <p className="text-muted small mt-2 mb-0">JPG, PNG, atau WEBP — Maks. 2MB</p>
                )}
              </div>
            </div>

            {/* Cover URL */}
            <div className="col-12">
              <label className="form-label">
                Cover URL <span className="text-muted small">(opsional)</span>
              </label>
              <input
                name="cover"
                value={form.cover}
                onChange={handleChange}
                className="form-control"
                type="text"
                placeholder="https://example.com/poster.jpg"
              />
            </div>

            {/* Sinopsis */}
            <div className="col-12">
              <label className="form-label">Sinopsis</label>
              <textarea
                name="sinopsis"
                value={form.sinopsis}
                onChange={handleChange}
                className="form-control"
                rows="5"
                placeholder="Tulis sinopsis film di sini..."
              />
            </div>

            {/* Durasi & Genre */}
            <div className="col-md-6">
              <label className="form-label">Durasi</label>
              <input
                name="durasi"
                value={form.durasi}
                onChange={handleChange}
                className="form-control"
                placeholder="Contoh: 2j 30m"
              />
            </div>
            <div className="col-md-6">
              <label className="form-label">Genre</label>
              <input
                name="genre"
                value={form.genre}
                onChange={handleChange}
                className="form-control"
                placeholder="Contoh: Aksi, Drama, Komedi"
              />
            </div>

            {/* Penulis */}
            <div className="col-12">
              <label className="form-label">Penulis Skenario</label>
              <input
                name="penulis"
                value={form.penulis}
                onChange={handleChange}
                className="form-control"
                placeholder="Nama penulis, pisahkan dengan koma"
              />
            </div>

            {/* Produser */}
            <div className="col-12">
              <label className="form-label">Produser</label>
              <input
                name="produser"
                value={form.produser}
                onChange={handleChange}
                className="form-control"
                placeholder="Nama produser, pisahkan dengan koma"
              />
            </div>

            {/* Pemain */}
            <div className="col-12">
              <label className="form-label">Pemain</label>
              <textarea
                name="pemain"
                value={form.pemain}
                onChange={handleChange}
                className="form-control"
                rows="3"
                placeholder="Nama pemain, pisahkan dengan koma. Contoh: Tom Hanks, Meryl Streep"
              />
            </div>
          </div>

          <div className="mt-4 d-flex gap-2">
            <button type="submit" className="btn btn-success px-4" disabled={saving}>
              {saving ? (
                <span>
                  <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true" />
                  Menyimpan...
                </span>
              ) : '✅ Simpan Perubahan'}
            </button>
            <button type="button" className="btn btn-outline-secondary" onClick={() => router.back()}>
              Batal
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export async function getServerSideProps({ params }) {
  try {
    const { apiUrl } = await import('../../lib/api');
    const payload = await fetcher(apiUrl(`/movies/${params.id}`));
    const movie = payload.data || payload;
    return { props: { movie } };
  } catch {
    return { notFound: true };
  }
}
