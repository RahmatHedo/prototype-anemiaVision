import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { User, RefreshCw, CalendarDays, Check, X, Power } from 'lucide-react-native';
import { useAuth } from '../_layout';
import { getCurrentUser } from '../../utils/storage';
import { formatTanggal } from '../../utils/format';
import { COLORS } from '../../constants/colors';
import PageHeader from '../../components/organisms/PageHeader';
import StatRow from '../../components/molecules/StatRow';
import Badge from '../../components/atoms/Badge';
import Button from '../../components/atoms/Button';

export default function ProfilAdminScreen() {
  const { user, logout } = useAuth();
  const [profile, setProfile] = useState(null);

  const load = async () => {
    try {
      const data = await getCurrentUser();
      setProfile(data || null);
    } catch {
      setProfile(null);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const data = profile || user || {};
  const active =
    data.isActive === undefined || data.isActive === null ? true : Boolean(data.isActive);

  const handleLogout = () => {
    Alert.alert('Keluar dari Akun', 'Yakin ingin keluar dari akun admin?', [
      { text: 'Batal', style: 'cancel' },
      { text: 'Keluar', style: 'destructive', onPress: logout },
    ]);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <PageHeader
        icon={<User size={24} color={COLORS.primary} />}
        eyebrow="Admin"
        title="Profil"
        subtitle="Informasi akun administrator aplikasi."
        right={
          <TouchableOpacity onPress={load} style={styles.refreshButton}>
            <RefreshCw size={20} color={COLORS.primary} />
          </TouchableOpacity>
        }
      />

      <View style={styles.profileCard}>
        <View style={styles.avatarOuter}>
          <View style={styles.avatarInner}>
            <User size={38} color={COLORS.primary} />
          </View>
        </View>
        <Text style={styles.profileName}>{data.nama || data.name || 'Administrator'}</Text>
        <Badge label="Administrator" variant="primary" style={styles.roleBadge} />
        <Text style={styles.profileEmail}>{data.email || '-'}</Text>
      </View>

      <Text style={styles.sectionTitle}>Informasi Akun</Text>
      <View style={styles.card}>
        <StatRow label="ID Akun" value={data.id ?? '-'} />
        <StatRow label="Nama" value={data.nama || data.name || '-'} />
        <StatRow label="Email" value={data.email || '-'} />
        <StatRow label="Role" right={<Badge label="admin" variant="primary" />} />
        <StatRow
          label="Status"
          right={
            <Badge
              label={active ? 'Aktif' : 'Nonaktif'}
              variant={active ? 'synced' : 'danger'}
              icon={
                active ? (
                  <Check size={11} color={COLORS.healthy} />
                ) : (
                  <X size={11} color={COLORS.danger} />
                )
              }
            />
          }
        />
        <StatRow
          icon={<CalendarDays size={18} color={COLORS.primary} />}
          iconBg={COLORS.primaryLight}
          label="Bergabung"
          value={formatTanggal(data.createdAt)}
          showBorder={false}
        />
      </View>

      <Button
        title="Keluar dari Akun"
        onPress={handleLogout}
        variant="dangerOutline"
        icon={<Power size={16} color={COLORS.severe} />}
        fullWidth
        style={styles.logoutButton}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  content: { paddingBottom: 40 },
  refreshButton: { padding: 6 },
  profileCard: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    borderRadius: 24,
    marginHorizontal: 20,
    marginTop: 20,
    paddingVertical: 28,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  avatarOuter: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: COLORS.primaryBorder,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarInner: {
    width: 74,
    height: 74,
    borderRadius: 37,
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.borderMid,
  },
  profileName: { fontSize: 20, fontWeight: 'bold', color: COLORS.textDark, marginTop: 16 },
  roleBadge: { marginTop: 10 },
  profileEmail: { fontSize: 12, color: COLORS.textLight, marginTop: 10 },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginHorizontal: 24,
    marginTop: 26,
    marginBottom: 10,
  },
  card: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.borderMid,
    borderRadius: 20,
    marginHorizontal: 20,
    paddingHorizontal: 18,
    paddingVertical: 4,
  },
  logoutButton: { marginHorizontal: 20, marginTop: 32 },
});
