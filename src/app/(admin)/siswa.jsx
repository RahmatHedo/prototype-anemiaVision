import { Users } from 'lucide-react-native';
import { getSiswa } from '../../utils/storage';
import { formatTanggal } from '../../utils/format';
import { COLORS } from '../../constants/colors';
import UserManager from './_components/UserManager';

const FIELDS = [
  { key: 'nis', label: 'NIS', placeholder: '20260001', required: true },
  { key: 'tanggalLahir', label: 'Tanggal Lahir', placeholder: 'YYYY-MM-DD' },
  {
    key: 'noHp',
    label: 'No. HP',
    placeholder: '08xxxxxxxxxx',
    keyboardType: 'phone-pad',
    autoCapitalize: 'none',
  },
];

const detailText = (profile) =>
  [
    profile.nis ? `NIS ${profile.nis}` : null,
    profile.tanggalLahir ? `Lahir ${formatTanggal(profile.tanggalLahir)}` : null,
    profile.noHp ? `HP ${profile.noHp}` : null,
  ]
    .filter(Boolean)
    .join(' • ');

const detailBadges = (profile) => {
  const badges = [];
  if (profile.kategoriTerakhir) {
    badges.push({ label: `Kategori: ${profile.kategoriTerakhir}`, variant: 'primary' });
  }
  if (profile.persentaseMinum !== null && profile.persentaseMinum !== undefined) {
    badges.push({
      label: `Minum ${Math.round(Number(profile.persentaseMinum))}%`,
      variant: 'synced',
    });
  }
  return badges;
};

export default function KelolaSiswaScreen() {
  return (
    <UserManager
      role="siswi"
      eyebrow="Manajemen Anggota"
      title="Kelola Siswi"
      subtitle="Tambah, ubah, nonaktifkan, dan reset kata sandi akun siswi."
      icon={<Users size={24} color={COLORS.primary} />}
      fields={FIELDS}
      loadDetails={getSiswa}
      detailText={detailText}
      detailBadges={detailBadges}
    />
  );
}
