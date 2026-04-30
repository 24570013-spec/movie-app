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
    const prefix = file.fieldname === 'heroFile' ? 'hero' : 'logo';
    cb(null, `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1e9)}${ext}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (_req, file, cb) => {
    if (!/^image\/(jpeg|png|webp|jpg|svg\+xml)$/i.test(file.mimetype)) {
      return cb(new Error('File harus berupa gambar JPG, PNG, WEBP, atau SVG'));
    }
    return cb(null, true);
  }
});

function ok(res, data, message) {
  return res.json({ success: true, message, data });
}

function fail(res, status, message, error) {
  return res.status(status).json({
    success: false,
    message,
    ...(error ? { error } : {})
  });
}

const ALLOWED_KEYS = [
  'site_name',
  'site_badge',
  'site_logo',
  'hero_judul',
  'hero_deskripsi',
  'hero_gambar',
  'footer_teks',
  'social_instagram',
  'social_twitter',
  'social_facebook'
];

// GET /api/settings — ambil semua settings (publik)
router.get('/', (req, res) => {
  db.query('SELECT setting_key, setting_value FROM site_settings', (err, results) => {
    if (err) {
      return fail(res, 500, 'Gagal mengambil pengaturan', err.message);
    }
    const settings = {};
    results.forEach((row) => {
      settings[row.setting_key] = row.setting_value;
    });
    return ok(res, settings, 'Berhasil mengambil pengaturan');
  });
});

// PUT /api/settings — update settings, support multipart (untuk upload logo)
router.put(
  '/',
  authMiddleware,
  upload.fields([
    { name: 'logoFile', maxCount: 1 },
    { name: 'heroFile', maxCount: 1 }
  ]),
  (req, res) => {
    const body = { ...req.body };

    // Jika ada file logo yang diupload, simpan path-nya
    if (req.files?.logoFile?.[0]) {
      body.site_logo = `/uploads/${req.files.logoFile[0].filename}`;
    }
    // Jika ada file hero yang diupload, simpan path-nya
    if (req.files?.heroFile?.[0]) {
      body.hero_gambar = `/uploads/${req.files.heroFile[0].filename}`;
    }

    // Validasi: semua value harus string
    const schema = z.record(z.string(), z.string().max(2000));
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return fail(res, 400, 'Data tidak valid');
    }

    const updates = parsed.data;
    const keys = Object.keys(updates).filter((k) => ALLOWED_KEYS.includes(k));

    if (keys.length === 0) {
      return fail(res, 400, 'Tidak ada kunci pengaturan yang valid');
    }

    const queries = keys.map(
      (key) =>
        new Promise((resolve, reject) => {
          db.query(
            'INSERT INTO site_settings (setting_key, setting_value) VALUES (?, ?) ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)',
            [key, updates[key]],
            (err) => {
              if (err) return reject(err);
              resolve();
            }
          );
        })
    );

    Promise.all(queries)
      .then(() => {
        // Kembalikan semua settings terbaru agar frontend bisa langsung sinkron
        db.query('SELECT setting_key, setting_value FROM site_settings', (err, results) => {
          if (err) return ok(res, null, 'Pengaturan berhasil disimpan');
          const settings = {};
          results.forEach((row) => { settings[row.setting_key] = row.setting_value; });
          // Jika ada heroFile, pastikan hero_gambar selalu ada di root data
          if (req.files?.heroFile?.[0]) {
            settings.hero_gambar = `/uploads/${req.files.heroFile[0].filename}`;
          }
          return ok(res, settings, 'Pengaturan berhasil disimpan');
        });
      })
      .catch((err) => fail(res, 500, 'Gagal menyimpan pengaturan', err.message));
  }
);

router.use((err, _req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') return fail(res, 400, 'Ukuran file maksimal 5MB');
    return fail(res, 400, 'Upload file gagal', err.message);
  }
  if (err?.message) return fail(res, 400, err.message);
  return next(err);
});

module.exports = router;
