export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
export const API_PREFIX = process.env.NEXT_PUBLIC_API_PREFIX || '/api';

const getAuthToken = () => {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('authToken');
};

export const isAuthenticated = () => !!getAuthToken();
export const setAuthToken = (token) => {
  if (typeof window === 'undefined') return;
  localStorage.setItem('authToken', token);
};
export const removeAuthToken = () => {
  if (typeof window === 'undefined') return;
  localStorage.removeItem('authToken');
};

export async function fetcher(url, options = {}) {
  const token = getAuthToken();
  const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData;
  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(options.headers || {})
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(url, {
    ...options,
    headers
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || data.message || 'Request failed');
  }

  return data;
}

export function apiUrl(pathname) {
  const base = API_URL.replace(/\/$/, '');
  const prefix = API_PREFIX.startsWith('/') ? API_PREFIX : `/${API_PREFIX}`;
  const path = pathname.startsWith('/') ? pathname : `/${pathname}`;
  return `${base}${prefix}${path}`;
}

export function mediaUrl(path) {
  if (!path) return '';
  if (/^https?:\/\//i.test(path)) return path;
  const base = API_URL.replace(/\/$/, '');
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${base}${normalized}`;
}

// Default settings jika API belum tersedia
export const DEFAULT_SETTINGS = {
  site_name: 'Sinema Jayakarta',
  site_badge: 'SJ',
  hero_judul: 'Sinema Jayakarta',
  hero_deskripsi: 'Temukan daftar film, lihat detail, tambah, edit, dan hapus data film dengan tampilan rapi dan mudah digunakan.',
  hero_gambar: 'https://images.unsplash.com/photo-1517604931442-7ac5c11a8e50?auto=format&fit=crop&w=600&q=80',
  footer_teks: '© 2026 Sinema Jayakarta — Website film sederhana.',
  social_instagram: '',
  social_twitter: '',
  social_facebook: ''
};

const SETTINGS_CACHE_KEY = 'sj_settings_cache';
const SETTINGS_CACHE_TTL = 60 * 1000; // 1 menit

// Simpan settings ke localStorage sebagai cache
function saveSettingsCache(settings) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(SETTINGS_CACHE_KEY, JSON.stringify({
      data: settings,
      ts: Date.now()
    }));
    // Broadcast ke semua tab/komponen
    window.dispatchEvent(new CustomEvent('sj:settings-updated', { detail: settings }));
  } catch (_) {}
}

// Baca cache settings dari localStorage
function readSettingsCache() {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(SETTINGS_CACHE_KEY);
    if (!raw) return null;
    const { data, ts } = JSON.parse(raw);
    if (Date.now() - ts > SETTINGS_CACHE_TTL) return null; // expired
    return data;
  } catch (_) {
    return null;
  }
}

// Ambil settings dari API (server-side safe), dengan cache client-side
export async function fetchSettings(forceRefresh = false) {
  // Coba cache dulu (hanya di client)
  if (!forceRefresh && typeof window !== 'undefined') {
    const cached = readSettingsCache();
    if (cached) return { ...DEFAULT_SETTINGS, ...cached };
  }

  try {
    const res = await fetch(apiUrl('/settings'));
    if (!res.ok) return DEFAULT_SETTINGS;
    const payload = await res.json();
    const merged = { ...DEFAULT_SETTINGS, ...(payload.data || {}) };
    // Simpan ke cache
    if (typeof window !== 'undefined') saveSettingsCache(merged);
    return merged;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

// Invalidate cache settings (panggil setelah simpan)
export function invalidateSettingsCache() {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(SETTINGS_CACHE_KEY);
  } catch (_) {}
}
