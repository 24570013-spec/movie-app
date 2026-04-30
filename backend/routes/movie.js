const express = require('express');
const router = express.Router();
const db = require('../database');
const { authMiddleware } = require('./auth');
const { z } = require('zod');
const multer = require('multer');
const fs = require('fs');
const path = require('path');

const uploadsDir = path.resolve(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    cb(null, `cover-${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!/^image\/(jpeg|png|webp|jpg)$/i.test(file.mimetype)) {
      return cb(new Error('File harus berupa gambar JPG, PNG, atau WEBP'));
    }
    return cb(null, true);
  }
});

const idParamSchema = z.coerce.number().int().positive();

function ok(res, data, message, pagination) {
  return res.json({
    success: true,
    message,
    data,
    ...(pagination ? { pagination } : {})
  });
}

function fail(res, status, message, error) {
  return res.status(status).json({
    success: false,
    message,
    ...(error ? { error } : {})
  });
}

router.get('/', (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 50));
  const offset = (page - 1) * limit;

  const query = 'SELECT * FROM movie ORDER BY id_film DESC LIMIT ? OFFSET ?';
  db.query(query, [limit, offset], (err, results) => {
    if (err) {
      return fail(res, 500, 'Gagal mengambil data film', err.message);
    }
    return ok(res, results, 'Berhasil mengambil data film', { page, limit, count: results.length });
  });
});

router.get('/search', (req, res) => {
  const { judul, sutradara } = req.query;
  let query = 'SELECT * FROM movie WHERE 1=1';
  const params = [];

  if (judul) {
    query += ' AND judul LIKE ?';
    params.push(`%${judul}%`);
  }
  if (sutradara) {
    query += ' AND sutradara LIKE ?';
    params.push(`%${sutradara}%`);
  }

  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 50));
  const offset = (page - 1) * limit;
  query += ' ORDER BY id_film DESC LIMIT ? OFFSET ?';
  params.push(limit, offset);

  db.query(query, params, (err, results) => {
    if (err) {
      return fail(res, 500, 'Gagal mencari film', err.message);
    }
    return ok(res, results, 'Berhasil mencari film', { page, limit, count: results.length });
  });
});

router.get('/:id', (req, res) => {
  const parsedId = idParamSchema.safeParse(req.params.id);
  if (!parsedId.success) {
    return fail(res, 400, 'ID film tidak valid');
  }
  const id = parsedId.data;
  const query = 'SELECT * FROM movie WHERE id_film = ?';
  db.query(query, [id], (err, results) => {
    if (err) {
      return fail(res, 500, 'Gagal mengambil detail film', err.message);
    }
    if (results.length === 0) {
      return fail(res, 404, 'Movie not found');
    }
    return ok(res, results[0], 'Berhasil mengambil detail film');
  });
});

// Helper: ubah string kosong jadi undefined, lalu optional
const optStr = (maxLen) =>
  z.preprocess(
    (v) => (v === '' || v === null || v === undefined ? undefined : String(v).trim()),
    z.string().max(maxLen).optional()
  );

const moviePayloadSchema = z.object({
  judul: z.string().trim().min(1, 'judul wajib diisi').max(255, 'judul terlalu panjang'),
  tahun_rilis: z
    .preprocess(
      (v) => (v === '' || v === null || v === undefined ? undefined : Number(v)),
      z.number().int().min(1900).max(2100).optional()
    ),
  sutradara: optStr(255),
  sinopsis: optStr(5000),
  rating: z
    .preprocess(
      (v) => (v === '' || v === null || v === undefined ? undefined : Number(v)),
      z.number().min(0).max(10).optional()
    ),
  bahasa: optStr(50),
  cover: z.preprocess(
    (v) => (v === '' || v === null || v === undefined ? undefined : String(v).trim()),
    z
      .string()
      .max(2048)
      .refine((v) => !v || /^https?:\/\//i.test(v) || v.startsWith('/uploads/'), 'cover harus berupa URL valid atau path upload')
      .optional()
  ),
  durasi: optStr(50),
  genre: optStr(255),
  penulis: optStr(500),
  produser: optStr(500),
  pemain: optStr(2000)
});

router.post('/', authMiddleware, upload.single('coverFile'), (req, res) => {
  const bodyWithCover = {
    ...req.body,
    cover: req.file ? `/uploads/${req.file.filename}` : req.body.cover
  };
  const parsed = moviePayloadSchema.safeParse(bodyWithCover);
  if (!parsed.success) {
    return fail(res, 400, 'Validasi gagal', parsed.error.issues.map((i) => ({ path: i.path.join('.'), message: i.message })));
  }
  const { judul, tahun_rilis, sutradara, sinopsis, rating, bahasa, cover, durasi, genre, penulis, produser, pemain } = parsed.data;
  const query = 'INSERT INTO movie (judul, tahun_rilis, sutradara, sinopsis, rating, bahasa, cover, durasi, genre, penulis, produser, pemain) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)';
  const params = [
    judul,
    tahun_rilis ?? null,
    sutradara || null,
    sinopsis || null,
    rating ?? null,
    bahasa || null,
    cover || null,
    durasi || null,
    genre || null,
    penulis || null,
    produser || null,
    pemain || null
  ];

  db.query(query, params, (err, result) => {
    if (err) {
      return fail(res, 500, 'Gagal menambahkan film', err.message);
    }
    return res.status(201).json({
      success: true,
      message: 'Film berhasil ditambahkan',
      data: { id: result.insertId }
    });
  });
});

router.put('/:id', authMiddleware, upload.single('coverFile'), (req, res) => {
  const parsedId = idParamSchema.safeParse(req.params.id);
  if (!parsedId.success) {
    return fail(res, 400, 'ID film tidak valid');
  }
  const id = parsedId.data;
  const bodyWithCover = {
    ...req.body,
    cover: req.file ? `/uploads/${req.file.filename}` : req.body.cover
  };
  const parsed = moviePayloadSchema.safeParse(bodyWithCover);
  if (!parsed.success) {
    return fail(res, 400, 'Validasi gagal', parsed.error.issues.map((i) => ({ path: i.path.join('.'), message: i.message })));
  }
  const { judul, tahun_rilis, sutradara, sinopsis, rating, bahasa, cover, durasi, genre, penulis, produser, pemain } = parsed.data;
  const query = 'UPDATE movie SET judul = ?, tahun_rilis = ?, sutradara = ?, sinopsis = ?, rating = ?, bahasa = ?, cover = ?, durasi = ?, genre = ?, penulis = ?, produser = ?, pemain = ? WHERE id_film = ?';
  const params = [
    judul,
    tahun_rilis ?? null,
    sutradara || null,
    sinopsis || null,
    rating ?? null,
    bahasa || null,
    cover || null,
    durasi || null,
    genre || null,
    penulis || null,
    produser || null,
    pemain || null,
    id
  ];

  db.query(query, params, (err, result) => {
    if (err) {
      return fail(res, 500, 'Gagal mengubah film', err.message);
    }
    if (result.affectedRows === 0) {
      return fail(res, 404, 'Movie not found');
    }
    return ok(res, { id }, 'Movie updated successfully');
  });
});

router.delete('/:id', authMiddleware, (req, res) => {
  const parsedId = idParamSchema.safeParse(req.params.id);
  if (!parsedId.success) {
    return fail(res, 400, 'ID film tidak valid');
  }
  const id = parsedId.data;
  const query = 'DELETE FROM movie WHERE id_film = ?';

  db.query(query, [id], (err, result) => {
    if (err) {
      return fail(res, 500, 'Gagal menghapus film', err.message);
    }
    if (result.affectedRows === 0) {
      return fail(res, 404, 'Movie not found');
    }
    return ok(res, { id }, 'Movie deleted successfully');
  });
});

router.use((err, _req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return fail(res, 400, 'Ukuran file maksimal 2MB');
    }
    return fail(res, 400, 'Upload file gagal', err.message);
  }
  if (err && err.message) {
    return fail(res, 400, err.message);
  }
  return next(err);
});

module.exports = router;
