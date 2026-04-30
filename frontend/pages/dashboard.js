import { useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { isAuthenticated } from '../lib/api';

export default function DashboardPage() {
  const router = useRouter();

  useEffect(() => {
    if (!isAuthenticated()) {
      router.replace('/login');
    }
  }, [router]);

  if (!isAuthenticated()) {
    return <div className="text-center py-5">Memeriksa status login...</div>;
  }

  return (
    <div className="card shadow-sm p-4">
      <h1 className="mb-2">Dashboard</h1>
      <p className="text-muted mb-4">Kelola data film dan akses fitur admin dari halaman ini.</p>
      <div className="d-flex flex-wrap gap-2">
        <Link href="/add" className="btn btn-primary">
          Tambah Film
        </Link>
        <Link href="/" className="btn btn-outline-secondary">
          Lihat Daftar Film
        </Link>
      </div>
    </div>
  );
}

