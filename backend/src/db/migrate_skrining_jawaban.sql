USE anemiavision;

ALTER TABLE skrining
  ADD COLUMN usia TINYINT UNSIGNED NOT NULL DEFAULT 0 AFTER catatan,
  ADD COLUMN keteraturan_menstruasi VARCHAR(20) NOT NULL DEFAULT 'Tidak diisi' AFTER usia,
  ADD COLUMN durasi_menstruasi TINYINT UNSIGNED NOT NULL DEFAULT 0 AFTER keteraturan_menstruasi,
  ADD COLUMN pembalut_per_hari TINYINT UNSIGNED NOT NULL DEFAULT 0 AFTER durasi_menstruasi,
  ADD COLUMN volume_menstruasi VARCHAR(20) NOT NULL DEFAULT 'Tidak diisi' AFTER pembalut_per_hari,
  ADD COLUMN kepatuhan_ttd VARCHAR(20) NOT NULL DEFAULT 'Tidak diisi' AFTER volume_menstruasi,
  ADD COLUMN frekuensi_makan VARCHAR(20) NOT NULL DEFAULT 'Tidak diisi' AFTER kepatuhan_ttd,
  ADD COLUMN gejala VARCHAR(255) NOT NULL DEFAULT '[]' AFTER frekuensi_makan;

UPDATE skrining sk
JOIN siswi s ON s.id = sk.siswi_id
SET sk.usia = GREATEST(
  0,
  YEAR(sk.tanggal_skrining) - YEAR(s.tanggal_lahir)
    - (DATE_FORMAT(sk.tanggal_skrining, '%m-%d') < DATE_FORMAT(s.tanggal_lahir, '%m-%d'))
)
WHERE s.tanggal_lahir IS NOT NULL;
