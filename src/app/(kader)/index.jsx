import { useCallback, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Dimensions } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { BarChart } from 'react-native-chart-kit';
import { Users, Activity, AlertCircle, CalendarDays } from 'lucide-react-native';
import { COLORS } from '../../constants/colors';
import { getKaderAnalytics, getSiswa } from '../../utils/storage';
import PageHeader from '../../components/organisms/PageHeader';
import LoadingView from '../../components/atoms/LoadingView';
import EmptyState from '../../components/atoms/EmptyState';

const screenWidth = Dimensions.get('window').width - 40;

export default function KaderBerandaScreen() {
  const [loading, setLoading] = useState(true);
  const [sesi, setSesi] = useState([]);
  const [sesiAktif, setSesiAktif] = useState(null);
  const [totalSiswa, setTotalSiswa] = useState(0);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [analytics, siswa] = await Promise.all([getKaderAnalytics(), getSiswa()]);
      setSesi(analytics?.sesi || []);
      setSesiAktif(analytics?.sesiAktif || null);
      setTotalSiswa(Array.isArray(siswa) ? siswa.length : 0);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const chartData = {
    labels: sesi.map((s) => `S${s.nomorSesi}`),
    datasets: [{ data: sesi.length ? sesi.map((s) => Number(s.total) || 0) : [0] }],
  };
  const maxTotal = Math.max(1, ...sesi.map((s) => Number(s.total) || 0));

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <PageHeader
        icon={<Activity size={24} color={COLORS.primary} strokeWidth={2.5} />}
        eyebrow="AnemiaVision"
        title="Beranda Kader"
        subtitle="Ringkasan skrining per sesi"
      />
      {loading ? (
        <LoadingView fullScreen={false} text="Memuat data..." style={{ paddingVertical: 40 }} />
      ) : (
        <>
          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <Users size={18} color={COLORS.primary} />
              <Text style={styles.statValue}>{totalSiswa}</Text>
              <Text style={styles.statLabel}>Total Siswi</Text>
            </View>
            <View style={styles.statCard}>
              <CalendarDays size={18} color={COLORS.sky} />
              <Text style={styles.statValue}>{sesiAktif ? `Sesi ${sesiAktif.nomorSesi}` : '-'}</Text>
              <Text style={styles.statLabel}>Sesi Aktif</Text>
            </View>
            <View style={styles.statCard}>
              <AlertCircle size={18} color={COLORS.severe} />
              <Text style={styles.statValue}>{sesiAktif?.persentaseAnemia ?? 0}%</Text>
              <Text style={styles.statLabel}>Anemia Aktif</Text>
            </View>
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Sesi Aktif</Text>
            {sesiAktif ? (
              <>
                <Text style={styles.activeMain}>Sesi {sesiAktif.nomorSesi} - {sesiAktif.tahunAjaran}</Text>
                <Text style={styles.activeSub}>
                  {sesiAktif.total} siswi diskrining • {sesiAktif.anemia} terindikasi anemia
                </Text>
                <View style={styles.progressTrack}>
                  <View style={[styles.progressFill, { width: `${Math.min(100, Number(sesiAktif.progres) || 0)}%` }]} />
                </View>
                <Text style={styles.progressText}>Progres {sesiAktif.progres ?? 0}%</Text>
              </>
            ) : (
              <Text style={styles.activeSub}>Belum ada sesi aktif.</Text>
            )}
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Perbandingan Antar Sesi</Text>
            {sesi.length ? (
              <BarChart
                data={chartData}
                width={screenWidth - 32}
                height={220}
                fromZero
                yAxisLabel=""
                yAxisSuffix=""
                chartConfig={{
                  backgroundGradientFrom: COLORS.white,
                  backgroundGradientTo: COLORS.white,
                  decimalPlaces: 0,
                  color: (opacity = 1) => `rgba(13, 148, 136, ${opacity})`,
                  labelColor: () => COLORS.textLight,
                  barPercentage: 0.6,
                  propsForBackgroundLines: { stroke: COLORS.borderLight },
                }}
                style={styles.chart}
              />
            ) : (
              <EmptyState compact title="Belum ada data sesi." />
            )}
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Total Siswi Diskrining per Sesi</Text>
            {sesi.length ? sesi.map((s) => {
              const total = Number(s.total) || 0;
              const widthPct = `${Math.round((total / maxTotal) * 100)}%`;
              return (
                <View key={s.id} style={styles.sesiRow}>
                  <View style={styles.sesiRowHead}>
                    <Text style={styles.sesiName}>Sesi {s.nomorSesi} ({s.tahunAjaran})</Text>
                    <Text style={styles.sesiCount}>{total} siswi</Text>
                  </View>
                  <View style={styles.barTrack}>
                    <View style={[styles.barFill, { width: widthPct }]} />
                  </View>
                  <Text style={styles.sesiMeta}>
                    Normal {s.normal} • Ringan {s.ringan} • Sedang {s.sedang} • Berat {s.berat}
                  </Text>
                </View>
              );
            }) : <EmptyState compact title="Belum ada data sesi." />}
          </View>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  content: { paddingBottom: 32 },
  statsRow: { flexDirection: 'row', paddingHorizontal: 20, gap: 10, marginBottom: 16 },
  statCard: {
    flex: 1, backgroundColor: COLORS.white, borderRadius: 16, padding: 12,
    alignItems: 'center', borderWidth: 1, borderColor: COLORS.borderMid,
  },
  statValue: { fontSize: 16, fontWeight: 'bold', color: COLORS.textDark, marginTop: 6 },
  statLabel: { fontSize: 10, color: COLORS.textLight, marginTop: 2, textAlign: 'center' },
  card: {
    backgroundColor: COLORS.white, borderRadius: 20, marginHorizontal: 20, marginBottom: 16,
    padding: 16, borderWidth: 1, borderColor: COLORS.borderMid,
  },
  cardTitle: { fontSize: 15, fontWeight: 'bold', color: COLORS.textDark, marginBottom: 12 },
  activeMain: { fontSize: 14, fontWeight: '700', color: COLORS.primary },
  activeSub: { fontSize: 12, color: COLORS.textLight, marginTop: 4 },
  progressTrack: { height: 8, backgroundColor: COLORS.borderLight, borderRadius: 4, marginTop: 12, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: COLORS.primary, borderRadius: 4 },
  progressText: { fontSize: 11, color: COLORS.textMid, marginTop: 6, fontWeight: '600' },
  chart: { marginLeft: -8, borderRadius: 12 },
  sesiRow: { marginBottom: 14 },
  sesiRowHead: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  sesiName: { fontSize: 12, fontWeight: '700', color: COLORS.textDark },
  sesiCount: { fontSize: 12, fontWeight: '700', color: COLORS.primary },
  barTrack: { height: 10, backgroundColor: COLORS.borderLight, borderRadius: 5, overflow: 'hidden' },
  barFill: { height: '100%', backgroundColor: COLORS.primary, borderRadius: 5 },
  sesiMeta: { fontSize: 10, color: COLORS.textLight, marginTop: 4 },
});
