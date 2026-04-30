import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { apiUrl, fetcher, isAuthenticated, fetchSettings, invalidateSettingsCache, mediaUrl } from '../../lib/api';

export default function HalamanPengaturan({ settings: initialSettings }) {
  const router = useRouter();
  const [form, setForm] = useState(initialSettings || {});
  const [saving, setSaving] = useState(false);
  const [sukses, setSukses] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [logoFile, setLogoFile] = useState(null);
  const [heroFile, setHeroFile] = useState(null);

  useEffect(() => {
    if (!isAuthenticated()) {
      router.replace('/login');
      return;
    }
    setCheckingAuth(false);
  }, [router]);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSukses('');
    setErrorMessage('');

    try {
      const formData = new FormData();
      // Kirim semua field teks
      Object.entries(form).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          formData.append(key, value);
        }
      });
      // Kirim file jika ada
      if (logoFile) formData.append('logoFile', logoFile);
      if (heroFile) formData.append('heroFile', heroFile);

      const result = await fetcher(apiUrl('/settings'), {
        method: 'PUT',
        body: formData
      });

      // Invalidate cache lama
      invalidateSettingsCache();

      // Update form dengan data terbaru dari server (termasuk path gambar baru)
      if (result?.data) {
        setForm((prev) => ({ ...prev, ...result.data }));
      }

      // Fetch ulang settings terbaru dan broadcast ke semua komponen
      await fetchSettings(true);

      setLogoFile(null);
      setHeroFile(null);
      setSukses('Pengaturan berhasil disimpan! Navbar, hero, dan footer sudah diperbarui.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setErrorMessage(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (checkingAuth) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Memuat...</span>
        </div>
      </div>
    );
  }

  const logoPreviewSrc = logoFile
    ? URL.createObjectURL(logoFile)
    : form.site_logo
    ? mediaUrl(form.site_logo)
    : null;

  const heroPreviewSrc = heroFile
    ? URL.createObjectURL(heroFile)
    : form.hero_gambar
    ? mediaUrl(form.hero_gambar)
    : null;

  return (
    <div>
      <div className="mb-4">
        <h1 className="fw-bold mb-1">⚙ Pengaturan Tampilan</h1>
        <p className="text-muted mb-0 small">
          Ubah nama, logo, hero section, footer, dan media sosial — perubahan langsung sinkron ke seluruh halaman
        </p>
      </div>

      {sukses && (
        <div className="alert mb-4" role="alert" style={{ background: 'rgba(16,185,129,0.15)', border: '1px solid rgba(16,185,129,0.3)', color: '#6ee7b7', borderRadius: '0.75rem' }}>
          ✅ {sukses}
        </div>
      )}
      {errorMessage && (
        <div className="alert alert-danger mb-4" role="alert" style={{ borderRadius: '0.75rem' }}>
          ⚠️ {errorMessage}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="row g-4">

          {/* ── Identitas Website ── */}
          <div className="col-12">
            <div className="settings-seksi">
              <div className="settings-seksi-header">
                <h2 className="settings-seksi-judul">🏷 Identitas Website</h2>
                <p className="settings-seksi-sub">Nama, badge, dan logo yang tampil di navbar</p>
              </div>
              <div className="row g-3">
                <div className="col-md-8">
                  <label className="form-label">Nama Website</label>
                  <input name="site_name" value={form.site_name || ''} onChange={handleChange} className="form-control" placeholder="Sinema Jayakarta" />
                  <div className="form-text text-muted">Tampil di navbar dan tab browser</div>
                </div>
                <div className="col-md-4">
                  <label className="form-label">Badge Navbar</label>
                  <input name="site_badge" value={form.site_badge || ''} onChange={handleChange} className="form-control" placeholder="SJ" maxLength={4} />
                  <div className="form-text text-muted">Dipakai jika tidak ada logo. Maks. 4 karakter</div>
                </div>

                {/* Upload Logo */}
                <div className="col-12">
                  <label className="form-label">
                    Upload Logo <span className="text-muted small">(opsional — menggantikan badge teks)</span>
                  </label>
                  <div className="settings-upload-area">
                    <input
                      type="file"
                      accept="image/*"
                      className="form-control"
                      onChange={(e) => {
                        const file = e.target.files?.[0] || null;
                        setLogoFile(file);
                      }}
                    />
                    {logoPreviewSrc ? (
                      <div className="settings-upload-preview">
                        <img src={logoPreviewSrc} alt="Preview logo" className="settings-logo-preview" />
                        <span className="text-muted small">
                          {logoFile ? `📎 ${logoFile.name} (baru)` : 'Logo saat ini'}
                        </span>
                        {form.site_logo && !logoFile && (
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-danger ms-2"
                            onClick={() => {
                              setForm((prev) => ({ ...prev, site_logo: '' }));
                              setLogoFile(null);
                            }}
                          >
                            Hapus Logo
                          </button>
                        )}
                      </div>
                    ) : (
                      <p className="text-muted small mt-2 mb-0">JPG, PNG, WEBP, atau SVG — Maks. 5MB</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Preview navbar */}
              <div className="settings-preview mt-3">
                <div className="settings-preview-label">Pratinjau Navbar</div>
                <div className="settings-preview-navbar">
                  {logoPreviewSrc ? (
                    <img src={logoPreviewSrc} alt="logo" className="navbar-logo" style={{ marginRight: '0.5rem' }} />
                  ) : (
                    <span className="imdb-badge" style={{ fontSize: '0.85rem', padding: '0.2rem 0.45rem' }}>
                      {form.site_badge || 'SJ'}
                    </span>
                  )}
                  <span className="fw-bold ms-2">{form.site_name || 'Sinema Jayakarta'}</span>
                </div>
              </div>
            </div>
          </div>

          {/* ── Hero Section ── */}
          <div className="col-12">
            <div className="settings-seksi">
              <div className="settings-seksi-header">
                <h2 className="settings-seksi-judul">🎬 Hero Section</h2>
                <p className="settings-seksi-sub">Banner besar di halaman utama</p>
              </div>
              <div className="row g-3">
                <div className="col-12">
                  <label className="form-label">Judul Hero</label>
                  <input name="hero_judul" value={form.hero_judul || ''} onChange={handleChange} className="form-control form-control-lg" placeholder="Sinema Jayakarta" />
                </div>
                <div className="col-12">
                  <label className="form-label">Deskripsi Hero</label>
                  <textarea name="hero_deskripsi" value={form.hero_deskripsi || ''} onChange={handleChange} className="form-control" rows={3} placeholder="Temukan daftar film..." />
                </div>

                {/* Upload gambar hero */}
                <div className="col-12">
                  <label className="form-label">Gambar Hero</label>
                  <div className="settings-upload-area">
                    <input
                      type="file"
                      accept="image/*"
                      className="form-control mb-2"
                      onChange={(e) => {
                        const file = e.target.files?.[0] || null;
                        setHeroFile(file);
                        if (file) setForm((prev) => ({ ...prev, hero_gambar: '' }));
                      }}
                    />
                    <div className="form-text text-muted mb-2">— atau gunakan URL gambar —</div>
                    <input
                      name="hero_gambar"
                      value={form.hero_gambar || ''}
                      onChange={(e) => {
                        handleChange(e);
                        if (e.target.value) setHeroFile(null);
                      }}
                      className="form-control"
                      placeholder="https://images.unsplash.com/..."
                    />
                    {heroPreviewSrc && (
                      <div className="settings-upload-preview mt-2">
                        <img
                          src={heroPreviewSrc}
                          alt="Preview hero"
                          style={{ maxHeight: '140px', borderRadius: '0.75rem', objectFit: 'cover', width: '100%' }}
                          onError={(e) => { e.target.style.display = 'none'; }}
                        />
                        {heroFile && <p className="text-muted small mt-1 mb-0">📎 {heroFile.name}</p>}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ── Footer ── */}
          <div className="col-12">
            <div className="settings-seksi">
              <div className="settings-seksi-header">
                <h2 className="settings-seksi-judul">📄 Footer</h2>
                <p className="settings-seksi-sub">Teks copyright di bagian bawah setiap halaman</p>
              </div>
              <label className="form-label">Teks Footer</label>
              <input name="footer_teks" value={form.footer_teks || ''} onChange={handleChange} className="form-control" placeholder="© 2026 Sinema Jayakarta — Website film sederhana." />
              <div className="settings-preview mt-3">
                <div className="settings-preview-label">Pratinjau Footer</div>
                <div className="settings-preview-footer">
                  {form.footer_teks || '© 2026 Sinema Jayakarta — Website film sederhana.'}
                </div>
              </div>
            </div>
          </div>

          {/* ── Media Sosial ── */}
          <div className="col-12">
            <div className="settings-seksi">
              <div className="settings-seksi-header">
                <h2 className="settings-seksi-judul">🔗 Media Sosial</h2>
                <p className="settings-seksi-sub">Link media sosial yang tampil di footer</p>
              </div>
              <div className="row g-3">
                <div className="col-md-4">
                  <label className="form-label">Instagram</label>
                  <input name="social_instagram" value={form.social_instagram || ''} onChange={handleChange} className="form-control" placeholder="https://instagram.com/..." />
                </div>
                <div className="col-md-4">
                  <label className="form-label">Twitter / X</label>
                  <input name="social_twitter" value={form.social_twitter || ''} onChange={handleChange} className="form-control" placeholder="https://twitter.com/..." />
                </div>
                <div className="col-md-4">
                  <label className="form-label">Facebook</label>
                  <input name="social_facebook" value={form.social_facebook || ''} onChange={handleChange} className="form-control" placeholder="https://facebook.com/..." />
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* Tombol simpan */}
        <div className="mt-4 d-flex gap-2">
          <button type="submit" className="btn btn-primary px-4" disabled={saving}>
            {saving ? (
              <span>
                <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true" />
                Menyimpan...
              </span>
            ) : '💾 Simpan Pengaturan'}
          </button>
          <button type="button" className="btn btn-outline-secondary" onClick={() => router.push('/')}>
            Lihat Website
          </button>
        </div>
      </form>
    </div>
  );
}

export async function getServerSideProps() {
  const { fetchSettings } = await import('../../lib/api');
  const settings = await fetchSettings(true);
  return { props: { settings } };
}
