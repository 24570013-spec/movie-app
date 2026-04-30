import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { apiUrl, fetcher, isAuthenticated, setAuthToken } from '../lib/api';

export default function LoginPage() {
  const router = useRouter();
  const [credentials, setCredentials] = useState({ username: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (isAuthenticated()) {
      router.replace('/');
    }
  }, [router]);

  const handleChange = (event) => {
    setCredentials({ ...credentials, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setErrorMessage('');

    try {
      const payload = await fetcher(apiUrl('/auth/login'), {
        method: 'POST',
        body: JSON.stringify(credentials)
      });
      const token = payload?.data?.token || payload?.token;
      if (!token) {
        throw new Error('Token login tidak ditemukan dari response server');
      }
      setAuthToken(token);
      router.push('/add');
    } catch (error) {
      setErrorMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="row justify-content-center" style={{ minHeight: '70vh', alignItems: 'center' }}>
      <div className="col-xl-4 col-lg-5 col-md-7">
        {/* Logo */}
        <div className="text-center mb-4">
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
            <span className="imdb-badge" style={{ fontSize: '1.1rem', padding: '0.3rem 0.6rem' }}>SJ</span>
            <span className="fw-bold" style={{ fontSize: '1.25rem' }}>Sinema Jayakarta</span>
          </div>
        </div>

        <div style={{ background: 'rgba(15,23,42,0.9)', border: '1px solid rgba(148,163,184,0.15)', borderRadius: '1.25rem', padding: '2.5rem', boxShadow: '0 24px 65px rgba(15,23,42,0.4)' }}>
          <div className="mb-4 text-center">
            <h1 className="h3 mb-1 fw-bold">Masuk ke Akun</h1>
            <p className="text-muted mb-0 small">Masuk untuk mengelola data film</p>
          </div>
          {errorMessage && (
            <div className="alert alert-danger" style={{ borderRadius: '0.75rem', fontSize: '0.875rem' }}>
              ⚠️ {errorMessage}
            </div>
          )}
          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label">Username</label>
              <input
                name="username"
                value={credentials.username}
                onChange={handleChange}
                className="form-control form-control-lg"
                placeholder="Masukkan username"
                required
                autoComplete="username"
              />
            </div>
            <div className="mb-4">
              <label className="form-label">Password</label>
              <input
                name="password"
                type="password"
                value={credentials.password}
                onChange={handleChange}
                className="form-control form-control-lg"
                placeholder="Masukkan password"
                required
                autoComplete="current-password"
              />
            </div>
            <button className="btn btn-primary w-100 btn-lg" type="submit" disabled={loading}>
              {loading ? (
                <span>
                  <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true" />
                  Memproses...
                </span>
              ) : 'Masuk Sekarang'}
            </button>
          </form>
          <div className="mt-4 text-center text-muted small" style={{ background: 'rgba(148,163,184,0.08)', borderRadius: '0.75rem', padding: '0.75rem' }}>
            Demo: <strong style={{ color: '#f5c518' }}>admin</strong> / <strong style={{ color: '#f5c518' }}>admin123</strong>
          </div>
        </div>
      </div>
    </div>
  );
}
