-- Membuat database baru bernama sinema_jayakarta
CREATE DATABASE sinema_jayakarta;

-- Menggunakan database sinema_jayakarta
USE sinema_jayakarta;

-- Membuat tabel movie dengan kolom lengkap
CREATE TABLE movie (
    id_film INT PRIMARY KEY AUTO_INCREMENT,
    judul VARCHAR(255) NOT NULL,
    tahun_rilis YEAR,
    sutradara VARCHAR(255),
    sinopsis TEXT,
    rating DECIMAL(3,1),
    bahasa VARCHAR(50),
    cover VARCHAR(600),
    durasi VARCHAR(50),
    genre VARCHAR(255),
    penulis VARCHAR(500),
    produser VARCHAR(500),
    pemain TEXT
);

-- Menambahkan index untuk pencarian
CREATE INDEX idx_judul ON movie(judul);
CREATE INDEX idx_tahun_rilis ON movie(tahun_rilis);
CREATE INDEX idx_sutradara ON movie(sutradara);
CREATE FULLTEXT INDEX idx_sinopsis ON movie(sinopsis);
CREATE INDEX idx_rating ON movie(rating);
CREATE INDEX idx_bahasa ON movie(bahasa);
CREATE INDEX idx_genre ON movie(genre);

-- ============================================================
-- MIGRASI: Jika database sudah ada dan tabel sudah terbuat,
-- jalankan perintah ALTER TABLE berikut saja (jangan jalankan
-- CREATE DATABASE / CREATE TABLE di atas):
-- ============================================================
-- ALTER TABLE movie ADD COLUMN durasi VARCHAR(50) AFTER cover;
-- ALTER TABLE movie ADD COLUMN genre VARCHAR(255) AFTER durasi;
-- ALTER TABLE movie ADD COLUMN penulis VARCHAR(500) AFTER genre;
-- ALTER TABLE movie ADD COLUMN produser VARCHAR(500) AFTER penulis;
-- ALTER TABLE movie ADD COLUMN pemain TEXT AFTER produser;

-- ============================================================
-- Tabel pengaturan tampilan website (site settings)
-- ============================================================
CREATE TABLE site_settings (
    id INT PRIMARY KEY AUTO_INCREMENT,
    setting_key VARCHAR(100) NOT NULL UNIQUE,
    setting_value TEXT,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Data default
INSERT INTO site_settings (setting_key, setting_value) VALUES
('site_name', 'Sinema Jayakarta'),
('site_badge', 'SJ'),
('hero_judul', 'Sinema Jayakarta'),
('hero_deskripsi', 'Temukan daftar film, lihat detail, tambah, edit, dan hapus data film dengan tampilan rapi dan mudah digunakan.'),
('hero_gambar', 'https://images.unsplash.com/photo-1517604931442-7ac5c11a8e50?auto=format&fit=crop&w=600&q=80'),
('footer_teks', '© 2026 Sinema Jayakarta — Website film sederhana.');

-- ============================================================
-- MIGRASI: Jika database sudah ada, jalankan ini saja:
-- ============================================================
-- CREATE TABLE site_settings (
--     id INT PRIMARY KEY AUTO_INCREMENT,
--     setting_key VARCHAR(100) NOT NULL UNIQUE,
--     setting_value TEXT,
--     updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
-- );
-- INSERT INTO site_settings (setting_key, setting_value) VALUES
-- ('site_name', 'Sinema Jayakarta'),
-- ('site_badge', 'SJ'),
-- ('hero_judul', 'Sinema Jayakarta'),
-- ('hero_deskripsi', 'Temukan daftar film, lihat detail, tambah, edit, dan hapus data film dengan tampilan rapi dan mudah digunakan.'),
-- ('hero_gambar', 'https://images.unsplash.com/photo-1517604931442-7ac5c11a8e50?auto=format&fit=crop&w=600&q=80'),
-- ('footer_teks', '© 2026 Sinema Jayakarta — Website film sederhana.');

-- ============================================================
-- Tambah settings baru (logo + media sosial)
-- Jalankan jika tabel site_settings sudah ada:
-- ============================================================
-- INSERT IGNORE INTO site_settings (setting_key, setting_value) VALUES
-- ('site_logo', ''),
-- ('social_instagram', ''),
-- ('social_twitter', ''),
-- ('social_facebook', '');
