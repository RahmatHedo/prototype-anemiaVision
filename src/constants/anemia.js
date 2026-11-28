import { COLORS } from './colors';

export const KATEGORI = ['normal', 'ringan', 'sedang', 'berat'];
export const ANEMIA_LEVELS = KATEGORI;

const LABELS = {
  normal: 'Normal',
  ringan: 'Anemia Ringan',
  sedang: 'Anemia Sedang',
  berat: 'Anemia Berat',
};

const SHORT_LABELS = {
  normal: 'Normal',
  ringan: 'Ringan',
  sedang: 'Sedang',
  berat: 'Berat',
};

const COLORS_BY_KATEGORI = {
  normal: COLORS.healthy,
  ringan: COLORS.mild,
  sedang: COLORS.moderate,
  berat: COLORS.severe,
};

const BG_BY_KATEGORI = {
  normal: '#ECFDF5',
  ringan: '#FEF3C7',
  sedang: '#FFEDD5',
  berat: '#FEE2E2',
};

const TEXT_BY_KATEGORI = {
  normal: COLORS.healthy,
  ringan: '#D97706',
  sedang: '#EA580C',
  berat: COLORS.severe,
};

export const getKategoriLabel = (kategori) => LABELS[kategori] || 'Belum ada hasil';
export const getKategoriShort = (kategori) => SHORT_LABELS[kategori] || '-';
export const getKategoriColor = (kategori) => COLORS_BY_KATEGORI[kategori] || COLORS.textLight;
export const getKategoriBg = (kategori) => BG_BY_KATEGORI[kategori] || COLORS.borderLight;
export const getKategoriTextColor = (kategori) => TEXT_BY_KATEGORI[kategori] || COLORS.textLight;

export function getRekomendasi(kategori) {
  switch (kategori) {
    case 'normal':
      return 'Kondisi baik. Tetap konsumsi makanan bergizi kaya zat besi dan vitamin C.';
    case 'ringan':
      return 'Minum Tablet Tambah Darah (TTD) rutin dan perbanyak bayam serta daging merah.';
    case 'sedang':
      return 'Konsultasi ke UKS sekolah atau Puskesmas dan evaluasi kadar Hb dalam 2 minggu.';
    case 'berat':
      return 'Segera rujuk ke Puskesmas untuk penanganan medis dan pemeriksaan Hb lengkap.';
    default:
      return 'Belum ada rekomendasi.';
  }
}

export function getRekomendasiMedis(kategori) {
  switch (kategori) {
    case 'normal':
      return 'Kondisi sehat. Jaga pola makan bergizi dan lakukan skrining pencegahan berkala.';
    case 'ringan':
      return 'TTD 1 tablet per minggu, perbanyak makanan kaya zat besi dan vitamin C.';
    case 'sedang':
      return 'Konsultasi Puskesmas, konsumsi TTD teratur, dan evaluasi Hb dalam 2 minggu.';
    case 'berat':
      return 'Kasus kritis. Rujuk siswi ke Puskesmas segera untuk tes laboratorium Hb lengkap.';
    default:
      return 'Belum ada rekomendasi medis.';
  }
}

const normalize = (value) => {
  if (value === 'No Anemia') return 'normal';
  if (['Normal', 'Ringan', 'Sedang', 'Berat'].includes(value)) {
    return value === 'Normal' ? 'normal' : value.toLowerCase();
  }
  return value;
};

export const getResultColor = (kategori) => getKategoriColor(normalize(kategori));
export const getResultBannerColor = (kategori) => getKategoriBg(normalize(kategori));
export const getResultTextColor = (kategori) => getKategoriTextColor(normalize(kategori));
export const getResultDisplay = (kategori) => getKategoriLabel(normalize(kategori));
export const getSeverityLabel = (kategori) => getKategoriLabel(normalize(kategori));
export const getRecommendation = (kategori) => getRekomendasi(normalize(kategori));
export const getMedicalRecommendation = (kategori) => getRekomendasiMedis(normalize(kategori));
export const getStatusDotColor = (item) =>
  getKategoriColor(normalize(item?.kategori || item?.result));
