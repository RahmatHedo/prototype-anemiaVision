import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Dimensions } from 'react-native';
import { BarChart, LineChart } from 'react-native-chart-kit';
import { BarChart3, Users, TrendingUp, CalendarDays } from 'lucide-react-native';
import { getSesiAnalytics } from '../../utils/storage';
import { COLORS } from '../../constants/colors';
import {
  KATEGORI,
  getKategoriBg,
  getKategoriColor,
  getKategoriLabel,
  getKategoriShort,
} from '../../constants/anemia';
import { formatPersen } from '../../utils/format';
import PageHeader from '../../components/organisms/PageHeader';
import LoadingView from '../../components/atoms/LoadingView';
import EmptyState from '../../components/atoms/EmptyState';
import Badge from '../../components/atoms/Badge';
import StatRow from '../../components/molecules/StatRow';

const chartWidth = Math.max(Dimensions.get('window').width - 56, 280);

const chartConfig = {
  backgroundGradientFrom: COLORS.white,
  backgroundGradientTo: COLORS.white,
  color: (opacity = 1) => `rgba(13, 148, 136, ${opacity})`,
  labelColor: (opacity = 1) => `rgba(100, 116, 139, ${opacity})`,
  strokeColor: (opacity = 1) => `rgba(13, 148, 136, ${opacity})`,
  barPercentage: 0.55,
  decimalPlaces: 0,
};

function ProgressBar({ value, color = COLORS.primary }) {
  const pct = Math.max(0, Math.min(100, Number(value) || 0));
  return (
    <View style={styles.progressTrack}>
      <View style={[styles.progressFill, { width: `${pct}%`, backgroundColor: color }]} />
    </View>
  );
}

function statusInfo(status) {
  if (status === 'aktif') return { label: 'Aktif', variant: 'primary' };
  if (status === 'selesai') return { label: 'Selesai', variant: 'healthy' };
  if (status === 'belum_mulai') return { label: 'Belum Mulai', variant: 'default' };
  return { label: status || '-', variant: 'default' };
}

export default function SekolahAnalitikScreen() {
  const [sesi, setSesi] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadSesi = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getSesiAnalytics();
      setSesi(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(e.message || 'Gagal memuat analitik sesi.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSesi();
  }, []);

  const daftarSesi = Array.isArray(sesi) ? sesi : [];
  const labels = daftarSesi.map((item) => `S${item.nomorSesi ?? item.id}`);
  const totalPerSesi = daftarSesi.map((item) => Number(item.total || 0));
  const anemiaPerSesi = daftarSesi.map((item) => Number(item.persentaseAnemia || 0));
  const komposisi = KATEGORI.map((kategori) => ({
    kategori,
    jumlah: daftarSesi.reduce((sum, item) => sum + Number(item[kategori] || 0), 0),
  }));
  const totalSkrining = komposisi.reduce((sum, item) => sum + item.jumlah, 0);
  const rataAnemia =
    daftarSesi.length > 0
      ? Math.round(anemiaPerSesi.reduce((sum, value) => sum + value, 0) / daftarSesi.length)
      : 0;

  if (loading) {
    return <LoadingView text="Memuat analitik skrining..." />;
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      <PageHeader
        icon={<BarChart3 size={24} color={COLORS.primary} />}
        eyebrow="Monitor Skrining"
        title="Analitik Sesi"
        subtitle="Perbandingan jumlah siswi dan kategori anemia di setiap sesi."
      />

      {error ? (
        <EmptyState
          icon={<BarChart3 size={40} color={COLORS.textMuted} />}
          title="Analitik belum tersedia"
          message={error}
          actionLabel="Coba Lagi"
          onAction={loadSesi}
        />
      ) : daftarSesi.length === 0 ? (
        <EmptyState
          icon={<CalendarDays size={40} color={COLORS.textMuted} />}
          title="Belum ada sesi skrining"
          message="Grafik dan perbandingan akan muncul setelah sesi skrining tercatat."
          actionLabel="Muat Ulang"
          onAction={loadSesi}
        />
      ) : (
        <>
          <View style={styles.card}>
            <StatRow
              icon={<CalendarDays size={18} color={COLORS.primary} />}
              iconBg={COLORS.primaryLight}
              label="Jumlah sesi"
              value={`${daftarSesi.length} sesi`}
            />
            <StatRow
              icon={<Users size={18} color={COLORS.primary} />}
              iconBg={COLORS.primaryLight}
              label="Total siswi terskrining"
              value={`${totalSkrining} siswi`}
            />
            <StatRow
              icon={<TrendingUp size={18} color={COLORS.severe} />}
              iconBg={COLORS.dangerBg}
              label="Rata-rata persentase anemia"
              value={formatPersen(rataAnemia)}
              valueColor={COLORS.severe}
              showBorder={false}
            />
          </View>

          <Text style={styles.sectionTitle}>Jumlah Siswi per Sesi</Text>
          <View style={styles.chartCard}>
            <BarChart
              data={{ labels, datasets: [{ data: totalPerSesi }] }}
              width={chartWidth}
              height={220}
              yAxisLabel=""
              yAxisSuffix=""
              fromZero
              verticalLabelRotation={labels.length > 4 ? 30 : 0}
              chartConfig={chartConfig}
              style={styles.chart}
            />
          </View>

          <Text style={styles.sectionTitle}>Tren Persentase Anemia</Text>
          <View style={styles.chartCard}>
            {daftarSesi.length > 1 ? (
              <LineChart
                data={{
                  labels,
                  datasets: [
                    {
                      data: anemiaPerSesi,
                      color: (opacity = 1) => `rgba(239, 68, 68, ${opacity})`,
                      strokeWidth: 3,
                    },
                  ],
                }}
                width={chartWidth}
                height={220}
                yAxisLabel=""
                yAxisSuffix="%"
                fromZero
                verticalLabelRotation={labels.length > 4 ? 30 : 0}
                chartConfig={chartConfig}
                bezier
                style={styles.chart}
              />
            ) : (
              <Text style={styles.chartNote}>
                Tren tersedia setelah minimal dua sesi skrining tercatat.
              </Text>
            )}
          </View>

          <Text style={styles.sectionTitle}>Persentase Tiap Kategori</Text>
          <View style={styles.card}>
            {totalSkrining === 0 ? (
              <EmptyState compact title="Belum ada kategori" message="Data kategori belum tercatat." />
            ) : (
              komposisi.map(({ kategori, jumlah }) => {
                const persentase = Math.round((jumlah / totalSkrining) * 100);
                const warna = getKategoriColor(kategori);
                return (
                  <View key={kategori} style={styles.kategoriRow}>
                    <View style={styles.kategoriTop}>
                      <Badge
                        label={getKategoriLabel(kategori)}
                        backgroundColor={getKategoriBg(kategori)}
                        color={warna}
                      />
                      <Text style={styles.kategoriCount}>
                        {jumlah} · {formatPersen(persentase)}
                      </Text>
                    </View>
                    <ProgressBar value={persentase} color={warna} />
                  </View>
                );
              })
            )}
          </View>

          <Text style={styles.sectionTitle}>Detail per Sesi</Text>
          {daftarSesi.map((item) => {
            const total = Number(item.total || 0);
            const info = statusInfo(item.status);
            return (
              <View key={item.id} style={styles.sesiCard}>
                <View style={styles.sesiHeader}>
                  <View>
                    <Text style={styles.sesiTitle}>Sesi {item.nomorSesi ?? item.id}</Text>
                    <Text style={styles.sesiSub}>
                      {item.tahunAjaran || '-'} · Progres {formatPersen(item.progres || 0)}
                    </Text>
                  </View>
                  <Badge label={info.label} variant={info.variant} />
                </View>
                <ProgressBar value={item.progres || 0} />

                <View style={styles.sesiStats}>
                  <View style={styles.sesiStat}>
                    <Text style={styles.sesiStatLabel}>Total siswi</Text>
                    <Text style={styles.sesiStatValue}>{total}</Text>
                  </View>
                  <View style={styles.sesiStat}>
                    <Text style={styles.sesiStatLabel}>Anemia</Text>
                    <Text style={[styles.sesiStatValue, { color: COLORS.severe }]}>
                      {Number(item.anemia || 0)}
                    </Text>
                  </View>
                  <View style={styles.sesiStat}>
                    <Text style={styles.sesiStatLabel}>Persentase</Text>
                    <Text style={[styles.sesiStatValue, { color: COLORS.severe }]}>
                      {formatPersen(item.persentaseAnemia || 0)}
                    </Text>
                  </View>
                </View>

                {KATEGORI.map((kategori) => {
                  const jumlah = Number(item[kategori] || 0);
                  const persentase = total > 0 ? Math.round((jumlah / total) * 100) : 0;
                  const warna = getKategoriColor(kategori);
                  return (
                    <View key={kategori} style={styles.detailRow}>
                      <Text style={[styles.detailLabel, { color: warna }]}>
                        {getKategoriShort(kategori)}
                      </Text>
                      <ProgressBar value={persentase} color={warna} />
                      <Text style={styles.detailCount}>
                        {jumlah} · {formatPersen(persentase)}
                      </Text>
                    </View>
                  );
                })}
              </View>
            );
          })}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  scrollContent: { paddingBottom: 40 },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    marginHorizontal: 20,
    marginTop: 16,
    paddingHorizontal: 18,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: COLORS.borderMid,
  },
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
  chartCard: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    marginHorizontal: 20,
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: COLORS.borderMid,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  chart: { borderRadius: 12 },
  chartNote: { fontSize: 12, color: COLORS.textLight, textAlign: 'center', paddingVertical: 28 },
  progressTrack: {
    height: 7,
    width: '100%',
    backgroundColor: COLORS.borderLight,
    borderRadius: 99,
    overflow: 'hidden',
    marginTop: 6,
  },
  progressFill: { height: '100%', borderRadius: 99 },
  kategoriRow: { paddingVertical: 8 },
  kategoriTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  kategoriCount: { fontSize: 12, color: COLORS.textMid, fontWeight: '600' },
  sesiCard: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    marginHorizontal: 20,
    marginBottom: 14,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.borderMid,
  },
  sesiHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  sesiTitle: { fontSize: 15, fontWeight: 'bold', color: COLORS.textDark },
  sesiSub: { fontSize: 11, color: COLORS.textLight, marginTop: 3 },
  sesiStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
    marginBottom: 14,
  },
  sesiStat: { flex: 1, alignItems: 'center' },
  sesiStatLabel: { fontSize: 11, color: COLORS.textLight },
  sesiStatValue: { fontSize: 16, fontWeight: 'bold', color: COLORS.textDark, marginTop: 3 },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
  },
  detailLabel: { width: 62, fontSize: 11, fontWeight: '700' },
  detailCount: { width: 92, textAlign: 'right', fontSize: 11, color: COLORS.textLight },
});
