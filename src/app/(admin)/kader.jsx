import { UserCheck } from 'lucide-react-native';
import { getKader } from '../../utils/storage';
import { COLORS } from '../../constants/colors';
import UserManager from './_components/UserManager';

const FIELDS = [
  {
    key: 'noHp',
    label: 'No. HP',
    placeholder: '08xxxxxxxxxx',
    keyboardType: 'phone-pad',
    autoCapitalize: 'none',
  },
];

const detailText = (profile) => (profile.noHp ? `No. HP ${profile.noHp}` : '');

const detailBadges = () => [];

export default function KelolaKaderScreen() {
  return (
    <UserManager
      role="kader"
      eyebrow="Manajemen Anggota"
      title="Kelola Kader"
      subtitle="Tambah, ubah, nonaktifkan, dan reset kata sandi akun kader."
      icon={<UserCheck size={24} color={COLORS.primary} />}
      fields={FIELDS}
      loadDetails={getKader}
      detailText={detailText}
      detailBadges={detailBadges}
    />
  );
}
