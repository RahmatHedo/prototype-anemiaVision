CREATE DATABASE IF NOT EXISTS anemiavision CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE anemiavision;

DROP TABLE IF EXISTS minum_obat;
DROP TABLE IF EXISTS pemberian_obat;
DROP TABLE IF EXISTS skrining;
DROP TABLE IF EXISTS sesi_skrining;
DROP TABLE IF EXISTS kader;
DROP TABLE IF EXISTS siswi;
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS interventions;
DROP TABLE IF EXISTS self_screenings;
DROP TABLE IF EXISTS screenings;
DROP TABLE IF EXISTS hb_inputs;
DROP TABLE IF EXISTS sessions;

CREATE TABLE users (
  id INT NOT NULL AUTO_INCREMENT,
  nama VARCHAR(120) NOT NULL,
  email VARCHAR(191) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role ENUM('siswi', 'kader', 'sekolah', 'admin') NOT NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE siswi (
  id INT NOT NULL AUTO_INCREMENT,
  user_id INT NOT NULL,
  nis VARCHAR(50) NOT NULL,
  tanggal_lahir DATE DEFAULT NULL,
  no_hp VARCHAR(30) DEFAULT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY unik_siswi_user (user_id),
  CONSTRAINT fk_siswi_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE kader (
  id INT NOT NULL AUTO_INCREMENT,
  user_id INT NOT NULL,
  no_hp VARCHAR(30) DEFAULT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY unik_kader_user (user_id),
  CONSTRAINT fk_kader_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE sesi_skrining (
  id INT NOT NULL AUTO_INCREMENT,
  nomor_sesi TINYINT UNSIGNED NOT NULL,
  tahun_ajaran VARCHAR(20) NOT NULL,
  tanggal_mulai DATE NOT NULL,
  tanggal_selesai DATE NOT NULL,
  status ENUM('belum_mulai', 'aktif', 'selesai') NOT NULL DEFAULT 'belum_mulai',
  PRIMARY KEY (id),
  UNIQUE KEY unik_sesi (tahun_ajaran, nomor_sesi)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE skrining (
  id INT NOT NULL AUTO_INCREMENT,
  siswi_id INT NOT NULL,
  jenis ENUM('mandiri', 'kader') NOT NULL,
  sesi_id INT DEFAULT NULL,
  kader_id INT DEFAULT NULL,
  foto_url VARCHAR(500) DEFAULT NULL,
  kadar_hb DECIMAL(4,1) DEFAULT NULL,
  confidence DECIMAL(5,2) DEFAULT NULL,
  kategori ENUM('normal', 'ringan', 'sedang', 'berat') NOT NULL,
  catatan TEXT DEFAULT NULL,
  usia TINYINT UNSIGNED NOT NULL DEFAULT 0,
  keteraturan_menstruasi VARCHAR(20) NOT NULL DEFAULT 'Tidak diisi',
  durasi_menstruasi TINYINT UNSIGNED NOT NULL DEFAULT 0,
  pembalut_per_hari TINYINT UNSIGNED NOT NULL DEFAULT 0,
  volume_menstruasi VARCHAR(20) NOT NULL DEFAULT 'Tidak diisi',
  kepatuhan_ttd VARCHAR(20) NOT NULL DEFAULT 'Tidak diisi',
  frekuensi_makan VARCHAR(20) NOT NULL DEFAULT 'Tidak diisi',
  gejala VARCHAR(255) NOT NULL DEFAULT '[]',
  tanggal_skrining DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_skrining_siswi (siswi_id),
  KEY idx_skrining_sesi (sesi_id),
  KEY idx_skrining_jenis (jenis),
  CONSTRAINT fk_skrining_siswi FOREIGN KEY (siswi_id) REFERENCES siswi (id) ON DELETE CASCADE,
  CONSTRAINT fk_skrining_sesi FOREIGN KEY (sesi_id) REFERENCES sesi_skrining (id) ON DELETE SET NULL,
  CONSTRAINT fk_skrining_kader FOREIGN KEY (kader_id) REFERENCES kader (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE pemberian_obat (
  id INT NOT NULL AUTO_INCREMENT,
  siswi_id INT NOT NULL,
  kader_id INT NOT NULL,
  sesi_id INT NOT NULL,
  jumlah_tablet INT NOT NULL DEFAULT 1,
  tanggal_diberikan DATE NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_pemberian_siswi (siswi_id),
  CONSTRAINT fk_pemberian_siswi FOREIGN KEY (siswi_id) REFERENCES siswi (id) ON DELETE CASCADE,
  CONSTRAINT fk_pemberian_kader FOREIGN KEY (kader_id) REFERENCES kader (id) ON DELETE CASCADE,
  CONSTRAINT fk_pemberian_sesi FOREIGN KEY (sesi_id) REFERENCES sesi_skrining (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE minum_obat (
  id INT NOT NULL AUTO_INCREMENT,
  siswi_id INT NOT NULL,
  pemberian_id INT DEFAULT NULL,
  tanggal_minum DATE NOT NULL,
  status ENUM('diminum', 'terlewat') NOT NULL DEFAULT 'diminum',
  catatan TEXT DEFAULT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_minum_siswi (siswi_id),
  CONSTRAINT fk_minum_siswi FOREIGN KEY (siswi_id) REFERENCES siswi (id) ON DELETE CASCADE,
  CONSTRAINT fk_minum_pemberian FOREIGN KEY (pemberian_id) REFERENCES pemberian_obat (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO users (nama, email, password, role) VALUES
('Siti Aminah', 'siswa@anemiavision.test', '$2b$10$xOrJ./7MhhLTJPmKDSJ2TOtodHmTZvQYy667srrcmOZ/kX73qdPLe', 'siswi'),
('Rina Puspita', 'siswa2@anemiavision.test', '$2b$10$xOrJ./7MhhLTJPmKDSJ2TOtodHmTZvQYy667srrcmOZ/kX73qdPLe', 'siswi'),
('Dewi Anggraini', 'siswa3@anemiavision.test', '$2b$10$xOrJ./7MhhLTJPmKDSJ2TOtodHmTZvQYy667srrcmOZ/kX73qdPLe', 'siswi'),
('Maya Sari', 'siswa4@anemiavision.test', '$2b$10$xOrJ./7MhhLTJPmKDSJ2TOtodHmTZvQYy667srrcmOZ/kX73qdPLe', 'siswi'),
('Nadia Putri', 'siswa5@anemiavision.test', '$2b$10$xOrJ./7MhhLTJPmKDSJ2TOtodHmTZvQYy667srrcmOZ/kX73qdPLe', 'siswi'),
('Alya Rahma', 'siswa6@anemiavision.test', '$2b$10$xOrJ./7MhhLTJPmKDSJ2TOtodHmTZvQYy667srrcmOZ/kX73qdPLe', 'siswi'),
('Bella Kusuma', 'siswa7@anemiavision.test', '$2b$10$xOrJ./7MhhLTJPmKDSJ2TOtodHmTZvQYy667srrcmOZ/kX73qdPLe', 'siswi'),
('Citra Maharani', 'siswa8@anemiavision.test', '$2b$10$xOrJ./7MhhLTJPmKDSJ2TOtodHmTZvQYy667srrcmOZ/kX73qdPLe', 'siswi'),
('Kader Utama', 'kader@anemiavision.test', '$2b$10$xOrJ./7MhhLTJPmKDSJ2TOtodHmTZvQYy667srrcmOZ/kX73qdPLe', 'kader'),
('Kader Pendamping', 'kader2@anemiavision.test', '$2b$10$xOrJ./7MhhLTJPmKDSJ2TOtodHmTZvQYy667srrcmOZ/kX73qdPLe', 'kader'),
('Sekolah AnemiaVision', 'sekolah@anemiavision.test', '$2b$10$xOrJ./7MhhLTJPmKDSJ2TOtodHmTZvQYy667srrcmOZ/kX73qdPLe', 'sekolah'),
('Admin IT', 'admin@anemiavision.test', '$2b$10$xOrJ./7MhhLTJPmKDSJ2TOtodHmTZvQYy667srrcmOZ/kX73qdPLe', 'admin');

INSERT INTO siswi (user_id, nis, tanggal_lahir, no_hp) VALUES
(1, '2026001', '2010-05-12', '081234567891'),
(2, '2026002', '2010-07-21', '081234567892'),
(3, '2026003', '2010-03-02', '081234567893'),
(4, '2026004', '2009-11-14', '081234567894'),
(5, '2026005', '2010-01-30', '081234567895'),
(6, '2026006', '2010-09-09', '081234567896'),
(7, '2026007', '2009-12-19', '081234567897'),
(8, '2026008', '2010-04-25', '081234567898');

INSERT INTO kader (user_id, no_hp) VALUES
(9, '081299990001'),
(10, '081299990002');

INSERT INTO sesi_skrining (nomor_sesi, tahun_ajaran, tanggal_mulai, tanggal_selesai, status) VALUES
(1, '2026/2027', '2026-07-13', '2026-08-07', 'selesai'),
(2, '2026/2027', '2026-09-07', '2026-10-02', 'selesai'),
(3, '2026/2027', '2026-11-02', '2026-11-27', 'aktif'),
(4, '2026/2027', '2027-01-11', '2027-02-05', 'belum_mulai');

INSERT INTO skrining (siswi_id, jenis, sesi_id, kader_id, kategori, kadar_hb, confidence, catatan, usia, tanggal_skrining) VALUES
(1, 'kader', 1, 1, 'normal', 12.4, 91.50, 'Konjungtiva merah muda', 16, '2026-07-15 08:10:00'),
(2, 'kader', 1, 1, 'ringan', 11.2, 88.20, 'Perlu TTD rutin', 15, '2026-07-15 08:25:00'),
(3, 'kader', 1, 1, 'sedang', 10.1, 86.40, 'Konsultasi UKS', 16, '2026-07-16 08:40:00'),
(4, 'kader', 1, 2, 'berat', 8.9, 93.10, 'Rujuk Puskesmas', 16, '2026-07-16 09:05:00'),
(5, 'kader', 1, 2, 'normal', 13.1, 90.00, NULL, 16, '2026-07-17 08:15:00'),
(6, 'kader', 1, 1, 'ringan', 11.6, 87.70, NULL, 15, '2026-07-17 08:35:00'),
(1, 'kader', 2, 1, 'normal', 12.8, 92.30, NULL, 16, '2026-09-10 08:05:00'),
(2, 'kader', 2, 1, 'ringan', 11.4, 89.60, NULL, 16, '2026-09-10 08:20:00'),
(3, 'kader', 2, 2, 'ringan', 11.0, 88.90, 'Sudah mulai TTD', 16, '2026-09-11 08:30:00'),
(4, 'kader', 2, 2, 'berat', 9.2, 94.20, 'Tindak lanjut rujukan', 16, '2026-09-11 08:50:00'),
(7, 'kader', 2, 1, 'sedang', 10.4, 85.10, NULL, 16, '2026-09-12 08:10:00'),
(1, 'kader', 3, 1, 'normal', 12.9, 93.00, NULL, 16, '2026-11-04 08:00:00'),
(2, 'kader', 3, 1, 'sedang', 10.6, 87.50, 'Perlu evaluasi 2 minggu', 16, '2026-11-04 08:20:00'),
(5, 'kader', 3, 2, 'berat', 9.0, 95.00, 'Rujuk Puskesmas', 16, '2026-11-05 08:45:00'),
(8, 'kader', 3, 2, 'ringan', 11.5, 86.80, NULL, 16, '2026-11-05 09:00:00'),
(1, 'mandiri', NULL, NULL, 'normal', NULL, 94.50, 'Skrining mandiri', 16, '2026-11-20 15:30:00'),
(4, 'mandiri', NULL, NULL, 'berat', NULL, 91.20, 'Skrining mandiri', 17, '2026-11-21 16:10:00'),
(6, 'mandiri', NULL, NULL, 'ringan', NULL, 88.70, 'Skrining mandiri', 16, '2026-11-23 14:45:00');

INSERT INTO pemberian_obat (siswi_id, kader_id, sesi_id, jumlah_tablet, tanggal_diberikan) VALUES
(2, 1, 1, 4, '2026-07-20'),
(3, 1, 1, 8, '2026-07-20'),
(4, 2, 2, 8, '2026-09-15'),
(5, 2, 3, 4, '2026-11-08'),
(7, 1, 2, 4, '2026-09-16');

INSERT INTO minum_obat (siswi_id, pemberian_id, tanggal_minum, status, catatan) VALUES
(2, 1, '2026-07-27', 'diminum', NULL),
(2, 1, '2026-08-03', 'terlewat', 'Lupa membawa obat'),
(3, 2, '2026-08-03', 'diminum', NULL),
(4, 3, '2026-09-22', 'diminum', NULL),
(5, 4, '2026-11-15', 'diminum', NULL),
(7, 5, '2026-09-23', 'terlewat', NULL);
