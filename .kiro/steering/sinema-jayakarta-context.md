---
inclusion: auto
---

# 🎬 Sinema Jayakarta — Project Context

Aplikasi fullstack manajemen data film dengan Next.js (frontend) dan Express (backend).

## Tech Stack

**Backend:**
- Node.js + Express (port 4000)
- MySQL (database: `sinema_jayakarta`)
- Packages: `mysql2`, `multer`, `zod`, `helmet`, `morgan`, `cors`

**Frontend:**
- Next.js 14 (port 3001)
- Bootstrap 5.3.2
- React 18
- Custom CSS dengan dark theme + gradient effects

## UI/UX Features

**Homepage:**
- Grid view (default) dan Table view dengan toggle
- Loading skeleton saat search
- Empty state dengan ilustrasi
- Navbar search yang berfungsi dari semua halaman
- Hero section dengan gradient + SVG wave
- Movie cards dengan hover effects

**Detail Page:**
- Sticky cover image
- Info grid dengan badges
- Rating dengan star icon (gold gradient)
- Back button dengan router.back()

**Forms (Add/Edit):**
- Live preview saat upload cover
- Drag & drop area untuk file upload
- Form validation visual
- Loading spinner di button

**Design System:**
- Primary color: Blue gradient (#3b82f6 → #2563eb)
- Accent: Yellow/Gold (#f5c518) untuk rating & active states
- Dark theme: #020617 → #0f172a gradient background
- Cards: rgba(15,23,42,0.88) dengan backdrop blur
- Borders: rgba(148,163,184,0.15-0.2)
- Shadows: 0 24px 65px rgba(15,23,42,0.25)
- Border radius: 0.75rem - 1.25rem
- Transitions: 0.2s - 0.3s cubic-bezier

## Struktur Database

Tabel: `movie`
```sql
id_film INT PRIMARY KEY AUTO_INCREMENT
judul VARCHAR(255) NOT NULL
tahun_rilis YEAR
sutradara VARCHAR(255)
sinopsis TEXT
rating DECIMAL(3,1)
bahasa VARCHAR(50)
cover VARCHAR(600)
durasi VARCHAR(50)
genre VARCHAR(255)
penulis VARCHAR(500)
produser VARCHAR(500)
pemain TEXT
```

Tabel: `site_settings`
```sql
id INT PRIMARY KEY AUTO_INCREMENT
setting_key VARCHAR(100) NOT NULL UNIQUE
setting_value TEXT
updated_at TIMESTAMP
```

Kunci settings yang tersedia:
- `site_name` — nama website di navbar
- `site_badge` — badge 2-4 karakter di navbar (contoh: SJ)
- `hero_judul` — judul di hero section homepage
- `hero_deskripsi` — deskripsi di hero section
- `hero_gambar` — URL gambar hero
- `footer_teks` — teks footer

## API Endpoints

Base URL: `http://localhost:4000/api`

**Movies:**
- `GET /movies` — list semua film (pagination: `?page=1&limit=50`)
- `GET /movies/:id` — detail film
- `GET /movies/search?judul=...&sutradara=...` — search film
- `POST /movies` — tambah film (butuh auth, support multipart/form-data untuk upload cover)
- `PUT /movies/:id` — update film (butuh auth, support multipart/form-data)
- `DELETE /movies/:id` — hapus film (butuh auth)

**Auth:**
- `POST /auth/login` — login (return token)
- `POST /auth/logout` — logout (invalidate token)

**Upload:**
- Cover film disimpan di `backend/uploads/`
- URL cover disimpan ke kolom `cover` di database
- Max file size: 2MB
- Format: JPG, PNG, WEBP
- CORS policy: `cross-origin` untuk akses dari frontend

## Authentication

- Username: `admin`
- Password: `admin123`
- Token disimpan di `localStorage` dengan key `authToken`
- Header: `Authorization: Bearer {token}`

## File Penting

**Backend:**
- `backend/server.js` — entry point, middleware setup, helmet config untuk CORS
- `backend/database.js` — MySQL connection pool
- `backend/routes/auth.js` — login/logout + authMiddleware
- `backend/routes/movie.js` — CRUD movies + upload handler
- `backend/routes/database.sql` — schema SQL
- `backend/.env` — config (copy dari `.env.example`)

**Frontend:**
- `frontend/pages/index.js` — homepage (grid/table view + search + toggle)
- `frontend/pages/login.js` — halaman login (centered card design)
- `frontend/pages/add.js` — tambah film (protected, live preview upload)
- `frontend/pages/edit/[id].js` — edit film (protected, show current cover)
- `frontend/pages/movies/[id].js` — detail film (sticky cover, info grid)
- `frontend/pages/dashboard.js` — dashboard admin (protected)
- `frontend/pages/profile.js` — profile admin (protected)
- `frontend/components/Layout.js` — navbar + footer (search berfungsi)
- `frontend/lib/api.js` — helper fetch + auth token management
- `frontend/styles/globals.css` — custom CSS (dark theme, animations, components)
- `frontend/.env.local` — config (copy dari `.env.local.example`)

## Environment Variables

**Backend (`.env`):**
```
PORT=4000
CORS_ORIGIN=http://localhost:3001
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=sinema_jayakarta
DB_CONNECTION_LIMIT=10
```

**Frontend (`.env.local`):**
```
NEXT_PUBLIC_API_URL=http://localhost:4000
NEXT_PUBLIC_API_PREFIX=/api
```

## Running the App

**Backend:**
```bash
cd backend
npm install
npm start
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```

## Features Implemented

✅ Navbar search berfungsi dari semua halaman
✅ Grid view + Table view dengan toggle
✅ Loading skeleton saat search
✅ Empty state dengan ilustrasi
✅ Live preview saat upload cover
✅ Hover effects di cards
✅ Rating badge dengan gold gradient
✅ Responsive design (mobile-friendly)
✅ Dark theme dengan gradient background
✅ Smooth transitions & animations
✅ Form validation visual
✅ Cover image CORS fix (helmet config)

## Known Issues & Notes

1. **File `.env` belum dibuat** — harus copy dari `.env.example` sebelum run
2. **Database harus disetup manual** — import `backend/routes/database.sql` ke MySQL
3. **Profile username hardcoded** — selalu tampil "admin", tidak diambil dari token
4. **View mode tidak persistent** — reset ke grid setiap reload (bisa ditambahkan localStorage)

## Validation Rules (Zod)

- `judul`: required, max 255 char
- `tahun_rilis`: optional, integer 1900-2100
- `sutradara`: optional, max 255 char
- `sinopsis`: optional, max 5000 char
- `rating`: optional, decimal 0-10
- `bahasa`: optional, max 50 char
- `cover`: optional, harus URL valid atau path `/uploads/...`

## Response Format

**Success:**
```json
{
  "success": true,
  "message": "...",
  "data": {...},
  "pagination": { "page": 1, "limit": 50, "count": 10 }
}
```

**Error:**
```json
{
  "success": false,
  "message": "...",
  "error": "..."
}
```

## Testing

Postman collection tersedia: `Sinema Jayakarta.postman_collection.json`

Workflow:
1. Login → simpan token ke environment variable `token`
2. Gunakan `{{token}}` di header `Authorization: Bearer {{token}}`
3. Test CRUD endpoints

## Code Style

- Backend: CommonJS (`require`), callback-based MySQL queries
- Frontend: ES6 modules, functional components, hooks
- Error handling: try-catch dengan state `errorMessage`
- Loading states: `loading`, `saving`, `checkingAuth`
- Protected routes: check `isAuthenticated()` di `useEffect`, redirect ke `/login` jika false
- CSS: Inline styles untuk component-specific, globals.css untuk reusable classes
