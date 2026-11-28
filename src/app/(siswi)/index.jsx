import { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  Modal,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  HeartPulse,
  ClipboardList,
  Pill,
  ChevronRight,
  RefreshCw,
  CalendarDays,
  X,
} from 'lucide-react-native';
import { useAuth } from '../_layout';
import {
  getSkrining,
  getSkriningById,
  getMinum,
  getPemberian,
} from '../../utils/storage';
import {
  getKategoriLabel,
  getKategoriColor,
  getKategoriBg,
  getRekomendasi,
} from '../../constants/anemia';
import { formatTanggal, formatWaktuLengkap } from '../../utils/format';
import { COLORS } from '../../constants/colors';
import PageHeader from '../../components/organisms/PageHeader';
import ScreeningListItem from '../../components/molecules/ScreeningListItem';
import ScreeningDetailModal from '../../components/organisms/ScreeningDetailModal';
import Button from '../../components/atoms/Button';
import EmptyState from '../../components/atoms/EmptyState';
import LoadingView from '../../components/atoms/LoadingView';
import Badge from '../../components/atoms/Badge';
import StatRow from '../../components/molecules/StatRow';

const sortByDate = (items, key) =>
  [...items].sort((a, b) => String(b[key] || '').localeCompare(String(a[key] || '')));

const statusLabel = (status) => (status === 'diminum' ? 'Diminum' : 'Terlewat');

export default function SiswiBerandaScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [skrining, setSkrining] = useState([]);
  const [minum, setMinum] = useState([]);
  const [pemberian, setPemberian] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [detailSkrining, setDetailSkrining] = useState(null);
  const [detailVisible, setDetailVisible] = useState(false);
  const [selectedMinum, setSelectedMinum] = useState(null);

  const load = useCallback(async (refresh = false) => {
    if (refresh) setRefreshing(true);
    else setLoading(true);
    try {
      const [skriningData, minumData, pemberianData] = await Promise.all([
        getSkrining(),
        getMinum(),
        getPemberian(),
      ]);
      setSkrining(sortByDate(skriningData || [], 'tanggalSkrining'));
      setMinum(sortByDate(minumData || [], 'tanggalMinum'));
      setPemberian(sortByDate(pemberianData || [], 'tanggalDiberikan'));
      setError(null);
    } catch (e) {
      setError(e?.message || 'Gagal memuat ringkasan.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openSkrining = async (item) => {
    if (!item) return;
    setDetailSkrining(item);
    setDetailVisible(true);
    try {
      const fresh = await getSkriningById(item.id);
      if (fresh) setDetailSkrining(fresh);
    } catch (e) {
      console.error(e);
    }
  };

  const latest = skrining[0] || null;
  const latestMandiri = skrining.find((item) => item.jenis === 'mandiri') || null;
  const latestKader = skrining.find((item) => item.jenis === 'kader') || null;
  const latestMinum = minum[0] || null;
  const diminumCount = minum.filter((item) => item.status === 'diminum').length;
  const terlewatCount = minum.filter((item) => item.status === 'terlewat').length;
  const pemberianOf = (item) =>
    pemberian.find((entry) => String(entry.id) === String(item?.pemberianId)) || null;

  const sourceText = (() => {
    const asal = pemberianOf(selectedMinum);
    if (!asal) return 'Dicatat sendiri oleh siswi';
    const sesi = asal.nomorSesi ? ` · Sesi ${asal.nomorSesi}` : '';
    return `${asal.namaKader || 'Kader sekolah'}${sesi} · ${formatTanggal(asal.tanggalDiberikan)}`;
  })();

  if (loading) return <LoadingView text="Memuat ringkasan..." />;

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => load(true)}
            colors={[COLORS.primary]}
            tintColor={COLORS.primary}
          />
        }
      >
        <PageHeader
          icon={<HeartPulse size={24} color={COLORS.primary} />}
          eyebrow="Portal Siswi"
          title={`Halo, ${user?.nama || 'Siswi'}`}
          subtitle="Pantau hasil skrining dan konsistensi minum Tablet Tambah Darah (TTD)."
          right={
            <TouchableOpacity style={styles.refreshButton} onPress={() => load(true)}>
              <RefreshCw size={18} color={COLORS.primary} />
            </TouchableOpacity>
          }
        />

        {error ? (
          <View style={styles.errorCard}>
            <Text style={styles.errorText}>{error}</Text>
            <Button
              title="Coba Lagi"
              onPress={() => load(true)}
              variant="secondary"
              size="sm"
              style={styles.errorButton}
            />
          </View>
        ) : null}

        <View style={styles.sectionHead}>
          <Text style={styles.sectionTitle}>Status Anemia Terakhir</Text>
          {latest ? <Badge label={getKategoriLabel(latest.kategori)} backgroundColor={getKategoriBg(latest.kategori)} color={getKategoriColor(latest.kategori)} /> : null}
        </View>
        {latest ? (
          <TouchableOpacity
            style={[
              styles.statusCard,
              {
                borderColor: getKategoriColor(latest.kategori),
                backgroundColor: getKategoriBg(latest.kategori),
              },
            ]}
            onPress={() => openSkrining(latest)}
            activeOpacity={0.9}
          >
            <Text style={[styles.statusKategori, { color: getKategoriColor(latest.kategori) }]}>
              {getKategoriLabel(latest.kategori)}
            </Text>
            <View style={styles.statusDateRow}>
              <CalendarDays size={15} color={COLORS.textMid} />
              <Text style={styles.statusDate}>{formatWaktuLengkap(latest.tanggalSkrining)}</Text>
            </View>
            <Text style={styles.statusRekomendasi}>{getRekomendasi(latest.kategori)}</Text>
            <Text style={styles.detailLink}>Lihat detail skrining →</Text>
          </TouchableOpacity>
        ) : (
          <EmptyState
            compact
            icon={<ClipboardList size={34} color={COLORS.textMuted} />}
            title="Belum ada hasil skrining"
            message="Lakukan skrining mandiri pertama untuk melihat status anemia Anda."
            actionLabel="Mulai Skrining"
            onAction={() => router.push('/(siswi)/camera')}
            style={styles.emptyCard}
          />
        )}

        <TouchableOpacity
          style={styles.ctaCard}
          onPress={() => router.push('/(siswi)/camera')}
          activeOpacity={0.9}
        >
          <View style={styles.ctaIcon}>
            <HeartPulse size={26} color={COLORS.white} />
          </View>
          <View style={styles.ctaText}>
            <Text style={styles.ctaTitle}>Skrining Mandiri Baru</Text>
            <Text style={styles.ctaSubtitle}>Foto konjungtiva, isi data klinis, hasil langsung tersimpan.</Text>
          </View>
          <ChevronRight size={20} color={COLORS.white} />
        </TouchableOpacity>

        <View style={styles.sectionHead}>
          <Text style={styles.sectionTitle}>Skrining Terbaru</Text>
          <Badge label={`${skrining.length} data`} variant="primary" />
        </View>
        {latestMandiri || latestKader ? (
          <View style={styles.list}>
            {latestMandiri ? (
              <View>
                <Text style={styles.listCaption}>Mandiri</Text>
                <ScreeningListItem item={latestMandiri} onPress={() => openSkrining(latestMandiri)} />
              </View>
            ) : null}
            {latestKader ? (
              <View>
                <Text style={styles.listCaption}>Dari Kader</Text>
                <ScreeningListItem item={latestKader} onPress={() => openSkrining(latestKader)} />
              </View>
            ) : null}
          </View>
        ) : (
          <EmptyState
            compact
            title="Riwayat skrining masih kosong"
            message="Skrining mandiri dan skrining dari kader akan muncul di sini."
            style={styles.emptyCard}
          />
        )}
        <Button
          title="Lihat Semua Riwayat Skrining"
          onPress={() => router.push('/(siswi)/riwayat')}
          variant="outline"
          fullWidth
          style={styles.sectionButton}
        />

        <View style={styles.sectionHead}>
          <Text style={styles.sectionTitle}>Riwayat Minum Obat</Text>
          <Badge label={`${diminumCount} diminum`} variant="healthy" />
        </View>
        <View style={styles.card}>
          <StatRow
            icon={<Pill size={18} color={COLORS.primary} />}
            iconBg={COLORS.primaryLight}
            label="Total catatan"
            value={`${minum.length} kali`}
            showBorder
          />
          <StatRow
            icon={<Pill size={18} color={COLORS.healthy} />}
            iconBg="#ECFDF5"
            label="Status diminum"
            value={`${diminumCount} kali`}
            showBorder
          />
          <StatRow
            icon={<Pill size={18} color={COLORS.severe} />}
            iconBg={COLORS.dangerBg}
            label="Status terlewat"
            value={`${terlewatCount} kali`}
          />
        </View>
        {latestMinum ? (
          <TouchableOpacity
            style={styles.minumCard}
            onPress={() => setSelectedMinum(latestMinum)}
            activeOpacity={0.9}
          >
            <View style={styles.minumInfo}>
              <Text style={styles.minumTitle}>Catatan terakhir · {statusLabel(latestMinum.status)}</Text>
              <Text style={styles.minumDate}>{formatWaktuLengkap(latestMinum.tanggalMinum)}</Text>
              <Text style={styles.minumCatatan}>{latestMinum.catatan || 'Tanpa catatan'}</Text>
            </View>
            <ChevronRight size={18} color={COLORS.textMuted} />
          </TouchableOpacity>
        ) : (
          <EmptyState
            compact
            title="Belum ada catatan minum obat"
            message="Catat konsumsi TTD harian Anda agar pemantauan lebih akurat."
            actionLabel="Catat Minum"
            onAction={() => router.push('/(siswi)/obat')}
            style={styles.emptyCard}
          />
        )}
        <Button
          title="Lihat Riwayat Minum Obat"
          onPress={() => router.push('/(siswi)/obat')}
          variant="outline"
          fullWidth
          style={styles.sectionButton}
        />
      </ScrollView>

      <ScreeningDetailModal
        visible={detailVisible}
        item={detailSkrining}
        onClose={() => setDetailVisible(false)}
      />

      <Modal
        transparent
        animationType="fade"
        visible={Boolean(selectedMinum)}
        onRequestClose={() => setSelectedMinum(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.detailModal}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Detail Minum Obat</Text>
              <TouchableOpacity onPress={() => setSelectedMinum(null)} style={styles.closeButton}>
                <X size={20} color={COLORS.textLight} />
              </TouchableOpacity>
            </View>
            <StatRow
              label="Tanggal"
              value={formatWaktuLengkap(selectedMinum?.tanggalMinum)}
              showBorder
            />
            <StatRow
              label="Status"
              value={statusLabel(selectedMinum?.status)}
              valueColor={selectedMinum?.status === 'diminum' ? COLORS.healthy : COLORS.severe}
              showBorder
            />
            <StatRow
              label="Jumlah tablet"
              value={selectedMinum?.jumlahTablet ? `${selectedMinum.jumlahTablet} tablet` : '-'}
              showBorder
            />
            <Text style={styles.modalLabel}>Catatan</Text>
            <Text style={styles.modalValue}>{selectedMinum?.catatan || '-'}</Text>
            <Text style={styles.modalLabel}>Asal pemberian</Text>
            <Text style={styles.modalValue}>{sourceText}</Text>
            <Button
              title="Tutup"
              onPress={() => setSelectedMinum(null)}
              variant="secondary"
              fullWidth
              style={styles.modalButton}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  scroll: { flex: 1 },
  content: { paddingBottom: 40 },
  refreshButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorCard: {
    backgroundColor: COLORS.dangerBg,
    borderColor: COLORS.dangerBorder,
    borderWidth: 1,
    borderRadius: 16,
    marginHorizontal: 20,
    marginTop: 16,
    padding: 14,
  },
  errorText: { color: COLORS.danger, fontSize: 12, lineHeight: 18 },
  errorButton: { marginTop: 10, alignSelf: 'flex-start' },
  sectionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: 20,
    marginTop: 24,
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.textDark,
    letterSpacing: 0.3,
  },
  statusCard: {
    borderRadius: 20,
    borderWidth: 1.5,
    marginHorizontal: 20,
    padding: 18,
  },
  statusKategori: { fontSize: 22, fontWeight: 'bold' },
  statusDateRow: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
  statusDate: { fontSize: 12, color: COLORS.textMid, marginLeft: 6 },
  statusRekomendasi: { fontSize: 12, color: COLORS.textMid, lineHeight: 18, marginTop: 12 },
  detailLink: { fontSize: 12, fontWeight: '700', color: COLORS.primary, marginTop: 12 },
  ctaCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    borderRadius: 20,
    marginHorizontal: 20,
    marginTop: 18,
    padding: 18,
  },
  ctaIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.18)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  ctaText: { flex: 1 },
  ctaTitle: { color: COLORS.white, fontSize: 15, fontWeight: 'bold' },
  ctaSubtitle: { color: COLORS.white, opacity: 0.9, fontSize: 11, marginTop: 4, lineHeight: 15 },
  list: { marginHorizontal: 20 },
  listCaption: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textLight,
    textTransform: 'uppercase',
    marginBottom: 6,
    marginTop: 4,
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    marginHorizontal: 20,
    paddingHorizontal: 18,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: COLORS.borderMid,
  },
  minumCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.borderMid,
    marginHorizontal: 20,
    marginTop: 12,
    padding: 14,
  },
  minumInfo: { flex: 1, paddingRight: 8 },
  minumTitle: { fontSize: 13, fontWeight: '700', color: COLORS.textDark },
  minumDate: { fontSize: 11, color: COLORS.textLight, marginTop: 4 },
  minumCatatan: { fontSize: 11, color: COLORS.textMid, marginTop: 6 },
  sectionButton: { marginHorizontal: 20, marginTop: 12 },
  emptyCard: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.borderMid,
    borderRadius: 18,
    marginHorizontal: 20,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15,23,42,0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  detailModal: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: COLORS.white,
    borderRadius: 22,
    padding: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  modalTitle: { fontSize: 16, fontWeight: 'bold', color: COLORS.textDark },
  closeButton: { padding: 4 },
  modalLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textLight,
    textTransform: 'uppercase',
    marginTop: 14,
    marginBottom: 6,
  },
  modalValue: { fontSize: 13, color: COLORS.textMid, lineHeight: 18 },
  modalButton: { marginTop: 20 },
});
