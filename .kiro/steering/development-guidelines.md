---
inclusion: auto
---

# Development Guidelines — Sinema Jayakarta

## Prinsip Development

1. **Jangan ubah struktur yang sudah jalan** — kecuali ada bug atau request eksplisit
2. **Ikuti pattern yang ada** — lihat file existing sebelum buat fitur baru
3. **Validasi di backend** — gunakan Zod schema untuk semua input
4. **Protected routes harus cek auth** — gunakan `authMiddleware` di backend, `isAuthenticated()` di frontend
5. **Response format konsisten** — pakai helper `ok()` dan `fail()` di backend

## Backend Patterns

**Route handler:**
```javascript
router.get('/endpoint', (req, res) => {
  // validation
  // database query
  // return ok(res, data, message) atau fail(res, status, message, error)
});
```

**Protected route:**
```javascript
router.post('/endpoint', authMiddleware, (req, res) => {
  // req.token tersedia setelah authMiddleware
});
```

**Database query:**
```javascript
db.query(query, params, (err, results) => {
  if (err) return fail(res, 500, 'Error message', err.message);
  return ok(res, results, 'Success message');
});
```

## Frontend Patterns

**Protected page:**
```javascript
useEffect(() => {
  if (!isAuthenticated()) {
    router.replace('/login');
  }
}, [router]);
```

**API call:**
```javascript
const data = await fetcher(apiUrl('/endpoint'), {
  method: 'POST',
  body: JSON.stringify(payload)
});
```

**Form dengan file upload:**
```javascript
const formData = new FormData();
Object.entries(form).forEach(([key, value]) => {
  formData.append(key, value ?? '');
});
if (file) formData.append('coverFile', file);

await fetcher(apiUrl('/movies'), {
  method: 'POST',
  body: formData
});
```

## Error Handling

**Backend:**
- Validation error: `400` dengan detail error dari Zod
- Not found: `404` dengan message "Movie not found"
- Unauthorized: `401` dengan message "Unauthorized. Harus login terlebih dahulu."
- Server error: `500` dengan message + error detail

**Frontend:**
- Simpan error di state `errorMessage`
- Tampilkan di `<div className="alert alert-danger">`
- Clear error sebelum request baru

## Testing Checklist

Sebelum commit fitur baru:
- [ ] Backend endpoint tested di Postman
- [ ] Frontend form validation works
- [ ] Protected routes redirect ke login jika belum auth
- [ ] Error handling tampil dengan jelas
- [ ] Loading states berfungsi
- [ ] Database query tidak error
- [ ] File upload (jika ada) tersimpan di `backend/uploads/`

## Common Tasks

**Tambah endpoint baru:**
1. Buat route di `backend/routes/movie.js` atau file baru
2. Tambah ke `server.js` jika file baru
3. Test di Postman
4. Update frontend `lib/api.js` jika perlu helper baru
5. Update steering file ini

**Tambah halaman baru:**
1. Buat file di `frontend/pages/`
2. Tambah link di `Layout.js` jika perlu
3. Cek auth jika halaman protected
4. Test navigation

**Fix bug:**
1. Reproduce bug
2. Cek error di console (browser/terminal)
3. Fix di file terkait
4. Test ulang
5. Commit dengan message jelas

## Git Workflow

```bash
git add .
git commit -m "feat: deskripsi fitur" # atau "fix: deskripsi bug"
git push
```

Commit message format:
- `feat:` — fitur baru
- `fix:` — bug fix
- `refactor:` — refactor code tanpa ubah behavior
- `docs:` — update dokumentasi
- `style:` — format code (whitespace, semicolon, dll)
