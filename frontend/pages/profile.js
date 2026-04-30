import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { isAuthenticated } from '../lib/api';

export default function ProfilePage() {
  const router = useRouter();
  const [authChecked, setAuthChecked] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);

  useEffect(() => {
    const authenticated = isAuthenticated();
    setLoggedIn(authenticated);
    setAuthChecked(true);

    if (!authenticated) {
      router.replace('/login');
    }
  }, [router]);

  if (!authChecked) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="row justify-content-center">
      <div className="col-xl-8 col-lg-9">
        <div className="card shadow-sm border-0">
          <div className="card-body p-5">
            <div className="d-flex flex-column flex-md-row justify-content-between align-items-start gap-3 mb-4">
              <div>
                <h1 className="h3 mb-2">Dashboard Admin</h1>
                <p className="text-muted mb-0">
                  Selamat datang, <strong>admin</strong>. Kelola daftar film dan lihat statistik singkat di sini.
                </p>
              </div>
              <div className="text-end">
                <span className="badge bg-success">Status: Aktif</span>
              </div>
            </div>

            <div className="row g-4 mb-4">
              <div className="col-md-4">
                <div className="card h-100 border-primary shadow-sm">
                  <div className="card-body">
                    <h2 className="h6">Tambah Film</h2>
                    <p className="small text-muted mb-3">
                      Gunakan halaman tambah untuk menyimpan film baru ke database.
                    </p>
                    <Link href="/add" className="btn btn-primary btn-sm">
                      Buka Tambah Film
                    </Link>
                  </div>
                </div>
              </div>
              <div className="col-md-4">
                <div className="card h-100 border-info shadow-sm">
                  <div className="card-body">
                    <h2 className="h6">Lihat Film</h2>
                    <p className="small text-muted mb-3">
                      Kembali ke daftar film untuk mencari, melihat detail, atau mengedit film.
                    </p>
                    <Link href="/" className="btn btn-info btn-sm text-white">
                      Lihat Daftar Film
                    </Link>
                  </div>
                </div>
              </div>
              <div className="col-md-4">
                <div className="card h-100 border-warning shadow-sm">
                  <div className="card-body">
                    <h2 className="h6">Keluar</h2>
                    <p className="small text-muted mb-3">
                      Jika selesai bekerja, logout untuk mengamankan akses aplikasi.
                    </p>
                    <Link href="/logout" className="btn btn-warning btn-sm text-dark">
                      Logout Sekarang
                    </Link>
                  </div>
                </div>
              </div>
            </div>

            <div className="border-top pt-4">
              <h3 className="h6 mb-3">Informasi Akun</h3>
              <div className="row">
                <div className="col-sm-6 mb-3">
                  <div className="text-muted small">Username</div>
                  <div className="fw-semibold">admin</div>
                </div>
                <div className="col-sm-6 mb-3">
                  <div className="text-muted small">Peran</div>
                  <div className="fw-semibold">Administrator</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
