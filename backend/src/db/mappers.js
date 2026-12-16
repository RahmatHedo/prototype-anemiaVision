const optionalNumber = (value) =>
  value === null || value === undefined ? null : Number(value);

const gejalaList = (value) => {
  if (!value) return [];
  if (Array.isArray(value)) return value;
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const userOut = (row) => ({
  id: Number(row.id),
  nama: row.nama,
  email: row.email,
  role: row.role,
  isActive: row.is_active === undefined ? true : Boolean(row.is_active),
  createdAt: row.created_at,
  siswiId: optionalNumber(row.siswi_id),
  kaderId: optionalNumber(row.kader_id),
});

const siswiOut = (row) => ({
  id: Number(row.id),
  userId: optionalNumber(row.user_id),
  nama: row.nama,
  email: row.email,
  nis: row.nis,
  tanggalLahir: row.tanggal_lahir,
  noHp: row.no_hp,
  isActive: row.is_active === undefined ? true : Boolean(row.is_active),
  kategoriTerakhir: row.kategori_terakhir || null,
  tanggalSkriningTerakhir: row.tanggal_skrining_terakhir || null,
  persentaseMinum: optionalNumber(row.persentase_minum),
});

const kaderOut = (row) => ({
  id: Number(row.id),
  userId: optionalNumber(row.user_id),
  nama: row.nama,
  email: row.email,
  noHp: row.no_hp,
  isActive: row.is_active === undefined ? true : Boolean(row.is_active),
});

const sesiOut = (row) => ({
  id: Number(row.id),
  nomorSesi: Number(row.nomor_sesi),
  tahunAjaran: row.tahun_ajaran,
  tanggalMulai: row.tanggal_mulai,
  tanggalSelesai: row.tanggal_selesai,
  status: row.status,
});

const skriningOut = (row) => ({
  id: Number(row.id),
  siswiId: Number(row.siswi_id),
  jenis: row.jenis,
  sesiId: optionalNumber(row.sesi_id),
  kaderId: optionalNumber(row.kader_id),
  fotoUrl: row.foto_url || null,
  kadarHb: optionalNumber(row.kadar_hb),
  confidence: optionalNumber(row.confidence),
  kategori: row.kategori,
  catatan: row.catatan || '',
  usia: Number(row.usia) || 0,
  keteraturanMenstruasi: row.keteraturan_menstruasi || 'Tidak diisi',
  durasiMenstruasi: Number(row.durasi_menstruasi) || 0,
  pembalutPerHari: Number(row.pembalut_per_hari) || 0,
  volumeMenstruasi: row.volume_menstruasi || 'Tidak diisi',
  kepatuhanTtd: row.kepatuhan_ttd || 'Tidak diisi',
  frekuensiMakan: row.frekuensi_makan || 'Tidak diisi',
  gejala: gejalaList(row.gejala),
  tanggalSkrining: row.tanggal_skrining,
  namaSiswi: row.nama_siswi || null,
  namaKader: row.nama_kader || null,
  nomorSesi: optionalNumber(row.nomor_sesi),
  tahunAjaran: row.tahun_ajaran || null,
});

const pemberianOut = (row) => ({
  id: Number(row.id),
  siswiId: Number(row.siswi_id),
  kaderId: Number(row.kader_id),
  sesiId: Number(row.sesi_id),
  jumlahTablet: Number(row.jumlah_tablet),
  tanggalDiberikan: row.tanggal_diberikan,
  createdAt: row.created_at,
  namaSiswi: row.nama_siswi || null,
  namaKader: row.nama_kader || null,
  nomorSesi: optionalNumber(row.nomor_sesi),
});

const minumOut = (row) => ({
  id: Number(row.id),
  siswiId: Number(row.siswi_id),
  pemberianId: optionalNumber(row.pemberian_id),
  tanggalMinum: row.tanggal_minum,
  status: row.status,
  catatan: row.catatan || '',
  createdAt: row.created_at,
  namaSiswi: row.nama_siswi || null,
  jumlahTablet: optionalNumber(row.jumlah_tablet),
});

module.exports = {
  userOut,
  siswiOut,
  kaderOut,
  sesiOut,
  skriningOut,
  pemberianOut,
  minumOut,
};
