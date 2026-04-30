import { useEffect } from 'react';
import { useRouter } from 'next/router';
import { apiUrl, fetcher, removeAuthToken } from '../lib/api';

export default function LogoutPage() {
  const router = useRouter();

  useEffect(() => {
    const doLogout = async () => {
      try {
        await fetcher(apiUrl('/auth/logout'), { method: 'POST' });
      } catch (_) {
        // ignore errors; still clear token locally
      } finally {
        removeAuthToken();
        router.replace('/');
      }
    };

    doLogout();
  }, [router]);

  return (
    <div className="d-flex justify-content-center align-items-center min-vh-50">
      <div className="card shadow-sm p-4 text-center">
        <h1 className="h4 mb-3">Logout</h1>
        <p className="mb-2">Anda telah berhasil logout.</p>
        <p className="text-muted">Mengalihkan kembali ke halaman utama…</p>
      </div>
    </div>
  );
}
