import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Users, UserCheck, CalendarDays, User, RefreshCw, Check, X } from 'lucide-react-native';
import { getUsers } from '../../utils/storage';
import { COLORS } from '../../constants/colors';
import { useAuth } from '../_layout';
import PageHeader from '../../components/organisms/PageHeader';
import StatRow from '../../components/molecules/StatRow';
import Badge from '../../components/atoms/Badge';
import EmptyState from '../../components/atoms/EmptyState';
import LoadingView from '../../components/atoms/LoadingView';

const ROLE_CARDS = [
  { key: 'siswi', label: 'Siswi', Icon: Users, bg: COLORS.primaryLight, color: COLORS.primary },
  { key: 'kader', label: 'Kader', Icon: UserCheck, bg: '#EFF6FF', color: COLORS.sky },
  { key: 'sekolah', label: 'Sekolah', Icon: CalendarDays, bg: '#FEF3C7', color: '#D97706' },
  { key: 'admin', label: 'Admin', Icon: User, bg: COLORS.borderLight, color: COLORS.textMid },
];

const isActive = (user) =>
  user.isActive === undefined || user.isActive === null ? true : Boolean(user.isActive);

export default function BerandaAdminScreen() {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const data = await getUsers();
      setUsers(data || []);
    } catch {
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const activeCount = users.filter(isActive).length;
  const inactiveCount = users.length - activeCount;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <PageHeader
        icon={<Users size={24} color={COLORS.primary} />}
        eyebrow="Admin"
        title="Beranda"
        subtitle="Ringkasan seluruh akun dan statusnya di aplikasi."
        right={
          <TouchableOpacity onPress={load} style={styles.refreshButton}>
            <RefreshCw size={20} color={COLORS.primary} />
          </TouchableOpacity>
        }
      />

      <View style={styles.greetingCard}>
        <Text style={styles.greetingLabel}>Selamat datang</Text>
        <Text style={styles.greetingName}>{user?.nama || user?.name || 'Administrator'}</Text>
        <Badge label="Administrator" variant="primary" style={styles.greetingBadge} />
      </View>

      {loading && users.length === 0 ? (
        <LoadingView fullScreen={false} text="Memuat ringkasan akun..." />
      ) : users.length === 0 ? (
        <EmptyState title="Belum ada akun" message="Ringkasan akun akan tampil setelah data tersedia." />
      ) : (
        <>
          <Text style={styles.sectionTitle}>Jumlah Akun per Role</Text>
          <View style={styles.roleGrid}>
            {ROLE_CARDS.map(({ key, label, Icon, bg, color }) => {
              const total = users.filter((item) => item.role === key).length;
              return (
                <View key={key} style={styles.roleCard}>
                  <View style={[styles.roleIcon, { backgroundColor: bg }]}>
                    <Icon size={20} color={color} />
                  </View>
                  <Text style={styles.roleLabel}>{label}</Text>
                  <Text style={styles.roleValue}>{total}</Text>
                  <Text style={styles.roleCaption}>akun terdaftar</Text>
                </View>
              );
            })}
          </View>

          <Text style={styles.sectionTitle}>Status Akun</Text>
          <View style={styles.card}>
            <StatRow
              icon={<Users size={18} color={COLORS.primary} />}
              iconBg={COLORS.primaryLight}
              label="Total Akun"
              value={`${users.length} akun`}
            />
            <StatRow
              icon={<Check size={18} color={COLORS.healthy} />}
              iconBg="#ECFDF5"
              label="Akun Aktif"
              value={`${activeCount} akun`}
              valueColor={COLORS.healthy}
            />
            <StatRow
              icon={<X size={18} color={COLORS.danger} />}
              iconBg={COLORS.dangerBg}
              label="Akun Nonaktif"
              value={`${inactiveCount} akun`}
              valueColor={inactiveCount > 0 ? COLORS.danger : COLORS.textDark}
              showBorder={false}
            />
          </View>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  content: { paddingBottom: 40 },
  refreshButton: { padding: 6 },
  greetingCard: {
    backgroundColor: COLORS.primaryLight,
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
    borderRadius: 20,
    marginHorizontal: 20,
    marginTop: 18,
    padding: 18,
  },
  greetingLabel: { fontSize: 11, fontWeight: '700', color: COLORS.primary, textTransform: 'uppercase' },
  greetingName: { fontSize: 20, fontWeight: 'bold', color: COLORS.textDark, marginTop: 6 },
  greetingBadge: { alignSelf: 'flex-start', marginTop: 10 },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginHorizontal: 24,
    marginTop: 26,
    marginBottom: 12,
  },
  roleGrid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: 14 },
  roleCard: {
    width: '48%',
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.borderMid,
    borderRadius: 18,
    padding: 16,
    marginHorizontal: '1%',
    marginBottom: 12,
  },
  roleIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  roleLabel: { fontSize: 12, color: COLORS.textMid, fontWeight: '700', marginTop: 12 },
  roleValue: { fontSize: 26, fontWeight: 'bold', color: COLORS.textDark, marginTop: 4 },
  roleCaption: { fontSize: 10, color: COLORS.textMuted, marginTop: 2 },
  card: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.borderMid,
    borderRadius: 20,
    marginHorizontal: 20,
    paddingHorizontal: 18,
    paddingVertical: 4,
  },
});
