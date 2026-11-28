import { Home, Clock, Eye, Pill, User, BarChart3, Users, UserCheck, CalendarDays } from 'lucide-react-native';

const ROLE_GROUP = {
  siswi: '(siswi)',
  kader: '(kader)',
  sekolah: '(sekolah)',
  admin: '(admin)',
};

export function getRoleGroup(role) {
  return ROLE_GROUP[role] || ROLE_GROUP.siswi;
}

export const ROLE_TABS = {
  siswi: {
    theme: 'light',
    tabs: [
      { name: 'index', title: 'Beranda', icon: Home },
      { name: 'riwayat', title: 'Riwayat', icon: Clock },
      { name: 'camera', title: 'Kamera', icon: Eye, floating: true, iconSize: 28 },
      { name: 'obat', title: 'Minum Obat', icon: Pill },
      { name: 'profil', title: 'Profil', icon: User },
    ],
  },
  kader: {
    theme: 'light',
    tabs: [
      { name: 'index', title: 'Beranda', icon: Home },
      { name: 'riwayat', title: 'Riwayat', icon: Clock },
      { name: 'camera', title: 'Kamera', icon: Eye, floating: true, iconSize: 28 },
      { name: 'obat', title: 'Obat', icon: Pill },
      { name: 'profil', title: 'Profil', icon: User },
    ],
  },
  sekolah: {
    theme: 'light',
    tabs: [
      { name: 'index', title: 'Beranda', icon: Home },
      { name: 'analitik', title: 'Analitik', icon: BarChart3 },
      { name: 'siswa', title: 'Data Siswi', icon: Users },
      { name: 'profil', title: 'Profil', icon: User },
    ],
  },
  admin: {
    theme: 'light',
    tabs: [
      { name: 'index', title: 'Beranda', icon: Home },
      { name: 'siswa', title: 'Siswi', icon: Users },
      { name: 'kader', title: 'Kader', icon: UserCheck },
      { name: 'sesi', title: 'Sesi', icon: CalendarDays },
      { name: 'profil', title: 'Profil', icon: User },
    ],
  },
};
