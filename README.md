# 🎬 Movie App — Sinema Jayakarta (Next.js + Express + MySQL)

Aplikasi fullstack sederhana untuk **manajemen data film**.

- **Frontend**: Next.js (port `3001`)
- **Backend**: Express REST API (port `4000`)
- **Database**: MySQL
- **Testing**: Postman collection tersedia

---

## ✅ Prasyarat

- Node.js (LTS disarankan)
- MySQL Server
- Postman (opsional, untuk testing)

---

## 📦 Struktur Project

```
movie-app/
├── backend/
│   ├── server.js
│   ├── database.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── movie.js
│   │   └── database.sql
│   └── .env.example
├── frontend/
│   ├── pages/
│   ├── lib/api.js
│   └── .env.local.example
└── Sinema Jayakarta.postman_collection.json
```

---

## 🗄️ Setup Database (MySQL)

1. Jalankan SQL berikut di MySQL:
   - `backend/routes/database.sql`
2. Pastikan database **`sinema_jayakarta`** dan tabel `movie` sudah terbentuk.

---

## ⚙️ Menjalankan Backend (Express)

1. Masuk folder backend:

```bash
cd backend
```

2. Install dependencies:

```bash
npm install
```

3. Buat file `.env` (copy dari `.env.example`):
   - `backend/.env.example` → `backend/.env`

4. Jalankan server:

```bash
npm start
```

Backend jalan di `http://localhost:4000`.

---

## 🎨 Menjalankan Frontend (Next.js)

1. Masuk folder frontend:

```bash
cd frontend
```

2. Install dependencies:

```bash
npm install
```

3. Buat file `.env.local` (copy dari `.env.local.example`):
   - `frontend/.env.local.example` → `frontend/.env.local`

4. Jalankan dev server:

```bash
npm run dev
```

Frontend jalan di `http://localhost:3001`.

---

## 🔗 API Endpoints (Standar `/api`)

Base URL: `http://localhost:4000/api`

### Movies
- `GET /movies` (pagination: `?page=1&limit=50`)
- `GET /movies/:id`
- `GET /movies/search?judul=...&sutradara=...` (pagination juga tersedia)
- `POST /movies` (butuh login)
- `PUT /movies/:id` (butuh login)
- `DELETE /movies/:id` (butuh login)

> `POST /movies` dan `PUT /movies/:id` mendukung `multipart/form-data` untuk upload file cover dengan field `coverFile`.

### Auth
- `POST /auth/login`
- `POST /auth/logout`

> Catatan: route lama tanpa prefix (`/movies`, `/auth`) masih tersedia untuk kompatibilitas, tapi dokumentasi ini memakai `/api/...`.

---

## 🧪 Testing dengan Postman

- Import: `Sinema Jayakarta.postman_collection.json`
- Jalankan request **Login** untuk mendapatkan token
- Simpan token ke Environment variable Postman bernama `token`
- Endpoint CRUD (POST/PUT/DELETE) memakai header:
  - `Authorization: Bearer {{token}}`

---

## 🔐 Login Default

- Username: `admin`
- Password: `admin123`

---

## 📌 Catatan UI & Akses Fitur

- Menu `Dashboard` dan `Tambah Film` hanya muncul setelah login.
- Akses langsung ke halaman admin tanpa login akan diarahkan ke halaman login.
- Upload gambar cover tersimpan di folder `backend/uploads` dan URL-nya disimpan ke kolom `cover` di database.