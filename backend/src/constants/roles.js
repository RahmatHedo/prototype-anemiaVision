const ROLES = ['siswi', 'kader', 'sekolah', 'admin'];

const ADMIN_ROLES = ['admin'];
const ADMIN_KADER_ROLES = ['admin', 'kader'];
const SEKOLAH_ADMIN_ROLES = ['sekolah', 'admin'];
const ALL_ROLES = ROLES;
const KATEGORI = ['normal', 'ringan', 'sedang', 'berat'];
const STATUS_SESI = ['belum_mulai', 'aktif', 'selesai'];
const STATUS_MINUM = ['diminum', 'terlewat'];
const KETERATURAN_MENSTRUASI = ['Teratur', 'Tidak Teratur', 'Tidak diisi'];
const VOLUME_MENSTRUASI = ['Sedikit', 'Normal', 'Banyak', 'Tidak diisi'];
const KEPATUHAN_TTD = ['Rutin', 'Kadang-kadang', 'Tidak Pernah', 'Tidak diisi'];
const FREKUENSI_MAKAN = ['Sering', 'Cukup', 'Jarang/Tidak Pernah', 'Tidak diisi'];
const GEJALA = ['lelah', 'pusing', 'mata_berkunang', 'pucat', 'sesak_napas'];

module.exports = {
  ROLES,
  ALL_ROLES,
  ADMIN_ROLES,
  ADMIN_KADER_ROLES,
  SEKOLAH_ADMIN_ROLES,
  KATEGORI,
  STATUS_SESI,
  STATUS_MINUM,
  KETERATURAN_MENSTRUASI,
  VOLUME_MENSTRUASI,
  KEPATUHAN_TTD,
  FREKUENSI_MAKAN,
  GEJALA,
};
