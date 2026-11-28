import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import {
  LayoutDashboard,
  Users,
  ClipboardCheck,
  HeartPulse,
  CalendarDays,
  BarChart3,
  ChevronRight,
} from 'lucide-react-native';
import { getDashboard } from '../../utils/storage';
import { COLORS } from '../../constants/colors';
import {
  KATEGORI,
  getKategoriBg,
  getKategoriColor,
  getKategoriLabel,
} from '../../constants/anemia';
import { formatPersen } from '../../utils/format';
import PageHeader from '../../components/organisms/PageHeader';
import LoadingView from '../../components/atoms/LoadingView';
import EmptyState from '../../components/atoms/EmptyState';
import Badge from '../../components/atoms/Badge';
import StatRow from '../../components/molecules/StatRow';

function ProgressBar({ value, color = COLORS.primary, height = 8 }) {
  const pct = Math.max(0, Math.min(100, Number(value) || 0));
  return (
    <View style={[styles.progressTrack, { height }]}>
      <View style={[styles.progressFill, { width: `${pct}%`, backgroundColor: color, height }]} />
    </View>
  );
}

export default function SekolahBerandaScreen() {
  const router = useRouter();
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getDashboard();
      setDashboard(data || {});
    } catch (e) {
      setError(e.message || 'Gagal memuat ringkasan sekolah.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const totalSiswi = Number(dashboard?.totalSiswi || 0);
  const sudah = Number(dashboard?.sudahSkrining || 0);
  const belum = Number(dashboard?.belumSkrining || 0);
  const sebaran = dashboard?.sebaranStatus || {};
  const kepatuhan = dashboard?.kepatuhan || {};
  const diminum = Number(kepatuhan.diminum || 0);
  const terlewat = Number(kepatuhan.terlewat || 0);
  const totalMinum = diminum + terlewat;
  const persentaseMinum =
    kepatuhan.persentase !== undefined && kepatuhan.persentase !== null
      ? Number(kepatuhan.persentase)
      : totalMinum > 0
        ? Math.round((diminum / totalMinum) * 100)
        : 0;
  const totalStatus = KATEGORI.reduce((sum, kategori) => sum + Number(sebaran[kategori] || 0), 0);
  const progresSkrining = totalSiswi > 0 ? Math.round((sudah / totalSiswi) * 100) : 0;
  const sesiAktif = dashboard?.sesiAktif;
  const totalSesi = Number(dashboard?.totalSesi || 0);

  if (loading) {
    return <LoadingView text="Memuat ringkasan sekolah..." />;
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      <PageHeader
        icon={<LayoutDashboard size={24} color={COLORS.primary} />}
        eyebrow="Ringkasan Sekolah"
        title="Beranda Sekolah"
        subtitle="Pantau skrining, status anemia, dan kepatuhan TTD siswi."
      />

      {error || !dashboard ? (
        <EmptyState
          icon={<LayoutDashboard size={40} color={COLORS.textMuted} />}
          title="Ringkasan belum tersedia"
          message={error || 'Data dashboard tidak dapat ditampilkan.'}
          actionLabel="Coba Lagi"
          onAction={loadDashboard}
        />
      ) : (
        <>
          <View style={styles.heroCard}>
            <View style={styles.heroIcon}>
              <Users size={26} color={COLORS.primary} />
            </View>
            <View style={styles.heroText}>
              <Text style={styles.heroLabel}>Total Siswi Terdaftar</Text>
              <Text style={styles.heroValue}>{totalSiswi}</Text>
              <View style={styles.heroCaptionRow}>
                <CalendarDays size={14} color={COLORS.textLight} />
                <Text style={styles.heroCaption}>
                  {sesiAktif
                    ? `Sesi aktif: Sesi ${sesiAktif.nomorSesi} · ${sesiAktif.tahunAjaran || '-'}`
                    : `${totalSesi} sesi skrining tercatat`}
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <View style={styles.sectionHeading}>
                <ClipboardCheck size={18} color={COLORS.primary} />
                <Text style={styles.cardTitle}>Progres Skrining</Text>
              </View>
              <Badge label={formatPersen(progresSkrining)} variant="primary" />
            </View>
            <ProgressBar value={progresSkrining} />
            <View style={styles.splitRow}>
              <View style={styles.splitItem}>
                <Text style={styles.splitLabel}>Sudah skrining</Text>
                <Text style={[styles.splitValue, { color: COLORS.healthy }]}>{sudah} siswi</Text>
              </View>
              <View style={styles.splitItem}>
                <Text style={styles.splitLabel}>Belum skrining</Text>
                <Text style={[styles.splitValue, { color: COLORS.warning }]}>{belum} siswi</Text>
              </View>
            </View>
          </View>

          <Text style={styles.sectionTitle}>Sebaran Status Anemia</Text>
          <View style={styles.card}>
            {totalStatus === 0 ? (
              <EmptyState
                compact
                title="Belum ada hasil skrining"
                message="Sebaran status akan muncul setelah skrining siswi dicatat."
              />
            ) : (
              KATEGORI.map((kategori) => {
                const jumlah = Number(sebaran[kategori] || 0);
                const persentase = Math.round((jumlah / totalStatus) * 100);
                const warna = getKategoriColor(kategori);
                return (
                  <View key={kategori} style={styles.statusRow}>
                    <View style={styles.statusTop}>
                      <Badge
                        label={getKategoriLabel(kategori)}
                        backgroundColor={getKategoriBg(kategori)}
                        color={warna}
                      />
                      <Text style={styles.statusCount}>
                        {jumlah} siswi · {formatPersen(persentase)}
                      </Text>
                    </View>
                    <ProgressBar value={persentase} color={warna} height={6} />
                  </View>
                );
              })
            )}
          </View>

          <Text style={styles.sectionTitle}>Kepatuhan Minum TTD</Text>
          <View style={styles.card}>
            <StatRow
              icon={<HeartPulse size={18} color={COLORS.healthy} />}
              iconBg={COLORS.primaryLight}
              label="Diminum"
              value={`${diminum} kali`}
              valueColor={COLORS.healthy}
            />
            <StatRow
              icon={<HeartPulse size={18} color={COLORS.warning} />}
              iconBg="#FEFCE8"
              label="Terlewat"
              value={`${terlewat} kali`}
              valueColor={COLORS.warning}
            />
            <StatRow
              icon={<ClipboardCheck size={18} color={COLORS.primary} />}
              iconBg={COLORS.primaryLight}
              label="Persentase kepatuhan"
              value={formatPersen(persentaseMinum)}
              valueColor={COLORS.primary}
              showBorder={false}
            />
            <ProgressBar value={persentaseMinum} />
          </View>

          <View style={styles.quickRow}>
            <TouchableOpacity
              style={styles.quickCard}
              onPress={() => router.push('/(sekolah)/analitik')}
              activeOpacity={0.85}
            >
              <BarChart3 size={20} color={COLORS.primary} />
              <Text style={styles.quickTitle}>Analitik</Text>
              <Text style={styles.quickSub}>Perbandingan sesi</Text>
              <ChevronRight size={16} color={COLORS.textMuted} style={styles.quickArrow} />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.quickCard}
              onPress={() => router.push('/(sekolah)/siswa')}
              activeOpacity={0.85}
            >
              <Users size={20} color={COLORS.primary} />
              <Text style={styles.quickTitle}>Data Siswi</Text>
              <Text style={styles.quickSub}>Riwayat tiap siswi</Text>
              <ChevronRight size={16} color={COLORS.textMuted} style={styles.quickArrow} />
            </TouchableOpacity>
          </View>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  scrollContent: { paddingBottom: 40 },
  heroCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 20,
    marginHorizontal: 20,
    marginTop: 24,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.borderMid,
  },
  heroIcon: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: COLORS.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  heroText: { flex: 1 },
  heroLabel: { fontSize: 12, color: COLORS.textLight, fontWeight: '600' },
  heroValue: { fontSize: 30, fontWeight: 'bold', color: COLORS.textDark, marginTop: 2 },
  heroCaptionRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  heroCaption: { fontSize: 11, color: COLORS.textLight, marginLeft: 5, flex: 1 },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    marginHorizontal: 20,
    marginTop: 12,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.borderMid,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  sectionHeading: { flexDirection: 'row', alignItems: 'center' },
  cardTitle: { fontSize: 14, fontWeight: 'bold', color: COLORS.textDark, marginLeft: 8 },
  progressTrack: {
    width: '100%',
    backgroundColor: COLORS.borderLight,
    borderRadius: 99,
    overflow: 'hidden',
    marginTop: 6,
    marginBottom: 6,
  },
  progressFill: { borderRadius: 99 },
  splitRow: { flexDirection: 'row', marginTop: 12 },
  splitItem: { flex: 1, alignItems: 'center' },
  splitLabel: { fontSize: 11, color: COLORS.textLight },
  splitValue: { fontSize: 15, fontWeight: 'bold', marginTop: 4 },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textLight,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginLeft: 24,
    marginTop: 24,
    marginBottom: 10,
  },
  statusRow: { marginBottom: 14 },
  statusTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  statusCount: { fontSize: 12, color: COLORS.textMid, fontWeight: '600' },
  quickRow: { flexDirection: 'row', marginHorizontal: 20, marginTop: 20 },
  quickCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.borderMid,
    padding: 14,
    marginHorizontal: 4,
  },
  quickTitle: { fontSize: 13, fontWeight: 'bold', color: COLORS.textDark, marginTop: 8 },
  quickSub: { fontSize: 11, color: COLORS.textLight, marginTop: 2 },
  quickArrow: { position: 'absolute', top: 14, right: 12 },
});
