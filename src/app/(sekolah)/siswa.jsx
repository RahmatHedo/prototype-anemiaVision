import { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  ScrollView,
  TouchableOpacity,
  Modal,
  FlatList,
} from 'react-native';
import {
  Search,
  Users,
  Pill,
  CalendarDays,
  ChevronRight,
  X,
  ClipboardList,
} from 'lucide-react-native';
import { getSiswa, getSiswaDetail } from '../../utils/storage';
import { COLORS } from '../../constants/colors';
import {
  getKategoriBg,
  getKategoriColor,
  getKategoriLabel,
  getKategoriShort,
} from '../../constants/anemia';
import { formatPersen, formatTanggal, formatWaktuLengkap } from '../../utils/format';
import PageHeader from '../../components/organisms/PageHeader';
import LoadingView from '../../components/atoms/LoadingView';
import EmptyState from '../../components/atoms/EmptyState';
import Badge from '../../components/atoms/Badge';
import StatRow from '../../components/molecules/StatRow';
import ScreeningListItem from '../../components/molecules/ScreeningListItem';
import ScreeningDetailModal from '../../components/organisms/ScreeningDetailModal';

function labelMinum(value) {
  if (value === null || value === undefined) return 'Belum ada data';
  return formatPersen(value);
}

function lebarMinum(value) {
  const angka = Number(value);
  if (!Number.isFinite(angka)) return 0;
  return Math.max(0, Math.min(100, angka));
}

export default function SekolahDataSiswaScreen() {
  const [siswa, setSiswa] = useState([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState('');
  const [selectedSkrining, setSelectedSkrining] = useState(null);

  const loadSiswa = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getSiswa();
      setSiswa(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(e.message || 'Gagal memuat data siswi.');
      setSiswa([]);
    } finally {
      setLoading(false);
    }
  };

  const loadDetail = async (id) => {
    if (id === null || id === undefined) return;
    setDetailLoading(true);
    setDetailError('');
    try {
      const data = await getSiswaDetail(id);
      setDetail(data || null);
    } catch (e) {
      setDetail(null);
      setDetailError(e.message || 'Gagal memuat detail siswi.');
    } finally {
      setDetailLoading(false);
    }
  };

  useEffect(() => {
    loadSiswa();
  }, []);

  const openDetail = (item) => {
    setSelectedId(item.id);
    setDetail(null);
    setDetailError('');
    setSelectedSkrining(null);
    setModalVisible(true);
    loadDetail(item.id);
  };

  const closeDetail = () => {
    setModalVisible(false);
    setSelectedSkrining(null);
    setDetail(null);
    setSelectedId(null);
  };

  const keyword = query.trim().toLowerCase();
  const daftarSiswa = keyword
    ? siswa.filter((item) =>
        `${item.nama || ''} ${item.nis || ''}`.toLowerCase().includes(keyword)
      )
    : siswa;

  return (
    <View style={styles.container}>
      <PageHeader
        icon={<Users size={24} color={COLORS.primary} />}
        eyebrow="Data Sekolah"
        title="Data Siswi"
        subtitle="Lihat status anemia terakhir dan kepatuhan minum TTD tiap siswi."
      />

      <View style={styles.searchBox}>
        <Search size={18} color={COLORS.textMuted} />
        <TextInput
          style={styles.searchInput}
          placeholder="Cari nama atau NIS siswi"
          placeholderTextColor={COLORS.textMuted}
          value={query}
          onChangeText={setQuery}
          autoCapitalize="none"
        />
      </View>

      {loading ? (
        <LoadingView fullScreen={false} size="small" text="Memuat data siswi..." />
      ) : error ? (
        <EmptyState
          icon={<Users size={40} color={COLORS.textMuted} />}
          title="Data siswi belum tersedia"
          message={error}
          actionLabel="Coba Lagi"
          onAction={loadSiswa}
        />
      ) : (
        <FlatList
          data={daftarSiswa}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => {
            const kategori = item.kategoriTerakhir;
            return (
              <TouchableOpacity
                style={styles.siswaCard}
                onPress={() => openDetail(item)}
                activeOpacity={0.85}
              >
                <View style={styles.siswaInfo}>
                  <Text style={styles.siswaNama}>{item.nama || '-'}</Text>
                  <Text style={styles.siswaNis}>NIS: {item.nis || '-'}</Text>
                  <View style={styles.metaRow}>
                    <Badge
                      label={getKategoriLabel(kategori)}
                      backgroundColor={getKategoriBg(kategori)}
                      color={getKategoriColor(kategori)}
                    />
                    <Text style={styles.metaText}>
                      {item.tanggalSkriningTerakhir
                        ? formatTanggal(item.tanggalSkriningTerakhir)
                        : 'Belum skrining'}
                    </Text>
                  </View>
                  <View style={styles.minumRow}>
                    <Pill size={13} color={COLORS.primary} />
                    <Text style={styles.minumLabel}>TTD: {labelMinum(item.persentaseMinum)}</Text>
                    <View style={styles.minumTrack}>
                      <View
                        style={[
                          styles.minumFill,
                          { width: `${lebarMinum(item.persentaseMinum)}%` },
                        ]}
                      />
                    </View>
                  </View>
                </View>
                <ChevronRight size={18} color={COLORS.textMuted} />
              </TouchableOpacity>
            );
          }}
          ListEmptyComponent={
            <EmptyState
              icon={<Search size={40} color={COLORS.textMuted} />}
              title={keyword ? 'Siswi tidak ditemukan' : 'Belum ada data siswi'}
              message={
                keyword
                  ? 'Coba kata kunci nama atau NIS lainnya.'
                  : 'Data siswi akan muncul setelah akun siswi terdaftar.'
              }
            />
          }
        />
      )}

      <Modal
        animationType="slide"
        transparent
        visible={modalVisible}
        onRequestClose={closeDetail}
      >
        <View style={styles.backdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <View style={styles.modalHeaderText}>
                <Text style={styles.modalTitle}>
                  {detail?.siswi?.nama || 'Detail Siswi'}
                </Text>
                <Text style={styles.modalSubtitle}>
                  {detail?.siswi?.nis ? `NIS: ${detail.siswi.nis}` : 'Riwayat skrining dan minum obat'}
                </Text>
              </View>
              <TouchableOpacity onPress={closeDetail} style={styles.closeBtn}>
                <X size={20} color={COLORS.textLight} />
              </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={styles.modalScroll}>
              {detailLoading ? (
                <LoadingView fullScreen={false} size="small" text="Memuat detail siswi..." />
              ) : null}

              {!detailLoading && detailError ? (
                <EmptyState
                  title="Detail tidak dapat dimuat"
                  message={detailError}
                  actionLabel="Coba Lagi"
                  onAction={() => loadDetail(selectedId)}
                  compact
                />
              ) : null}

              {!detailLoading && detail?.siswi ? (
                <>
                  <View style={styles.card}>
                    <StatRow
                      icon={<CalendarDays size={18} color={COLORS.primary} />}
                      iconBg={COLORS.primaryLight}
                      label="Tanggal lahir"
                      value={formatTanggal(detail.siswi.tanggalLahir)}
                    />
                    <StatRow
                      icon={<Users size={18} color={COLORS.textLight} />}
                      iconBg={COLORS.borderLight}
                      label="No. HP"
                      value={detail.siswi.noHp || '-'}
                    />
                    <StatRow
                      icon={<ClipboardList size={18} color={COLORS.primary} />}
                      iconBg={COLORS.primaryLight}
                      label="Kategori terakhir"
                      value={getKategoriShort(detail.siswi.kategoriTerakhir)}
                      valueColor={getKategoriColor(detail.siswi.kategoriTerakhir)}
                    />
                    <StatRow
                      icon={<Pill size={18} color={COLORS.primary} />}
                      iconBg={COLORS.primaryLight}
                      label="Kepatuhan minum TTD"
                      value={labelMinum(detail.siswi.persentaseMinum)}
                      valueColor={COLORS.primary}
                      showBorder={false}
                    />
                  </View>

                  <Text style={styles.sectionTitle}>Riwayat Skrining</Text>
                  {detail.skrining && detail.skrining.length > 0 ? (
                    detail.skrining.map((item) => (
                      <ScreeningListItem
                        key={item.id}
                        item={item}
                        onPress={() => setSelectedSkrining(item)}
                      />
                    ))
                  ) : (
                    <EmptyState compact title="Belum ada riwayat skrining" />
                  )}

                  <Text style={styles.sectionTitle}>Riwayat Minum Obat</Text>
                  {detail.minum && detail.minum.length > 0 ? (
                    detail.minum.map((item) => (
                      <View key={item.id} style={styles.minumCard}>
                        <View style={styles.minumHeader}>
                          <Text style={styles.minumDate}>
                            {formatWaktuLengkap(item.tanggalMinum)}
                          </Text>
                          <Badge
                            label={item.status === 'diminum' ? 'Diminum' : 'Terlewat'}
                            variant={item.status === 'diminum' ? 'healthy' : 'pending'}
                          />
                        </View>
                        {item.jumlahTablet ? (
                          <Text style={styles.minumMeta}>
                            Jumlah tablet: {item.jumlahTablet}
                          </Text>
                        ) : null}
                        {item.catatan ? (
                          <Text style={styles.minumMeta}>{item.catatan}</Text>
                        ) : null}
                      </View>
                    ))
                  ) : (
                    <EmptyState compact title="Belum ada riwayat minum obat" />
                  )}
                </>
              ) : null}
            </ScrollView>
          </View>
        </View>
      </Modal>

      <ScreeningDetailModal
        visible={Boolean(selectedSkrining)}
        item={selectedSkrining}
        onClose={() => setSelectedSkrining(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.borderMid,
    borderRadius: 14,
    marginHorizontal: 20,
    marginTop: 16,
    paddingHorizontal: 14,
    height: 46,
  },
  searchInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: 14,
    color: COLORS.textDark,
  },
  listContent: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 40 },
  siswaCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.borderMid,
    padding: 14,
    marginBottom: 10,
  },
  siswaInfo: { flex: 1, paddingRight: 8 },
  siswaNama: { fontSize: 14, fontWeight: 'bold', color: COLORS.textDark },
  siswaNis: { fontSize: 11, color: COLORS.textLight, marginTop: 3 },
  metaRow: { flexDirection: 'row', alignItems: 'center', marginTop: 10 },
  metaText: { fontSize: 11, color: COLORS.textLight, marginLeft: 8 },
  minumRow: { flexDirection: 'row', alignItems: 'center', marginTop: 10 },
  minumLabel: { fontSize: 11, color: COLORS.textMid, marginLeft: 6, marginRight: 10 },
  minumTrack: {
    flex: 1,
    height: 6,
    borderRadius: 99,
    backgroundColor: COLORS.borderLight,
    overflow: 'hidden',
  },
  minumFill: { height: '100%', borderRadius: 99, backgroundColor: COLORS.primary },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.4)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    maxHeight: '88%',
    elevation: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  modalHeaderText: { flex: 1, paddingRight: 12 },
  modalTitle: { fontSize: 17, fontWeight: 'bold', color: COLORS.textDark },
  modalSubtitle: { fontSize: 12, color: COLORS.textLight, marginTop: 3 },
  closeBtn: { padding: 4 },
  modalScroll: { paddingHorizontal: 20, paddingTop: 18, paddingBottom: 36 },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.borderMid,
    paddingHorizontal: 16,
    paddingVertical: 4,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.textLight,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: 22,
    marginBottom: 10,
  },
  minumCard: {
    backgroundColor: COLORS.white,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.borderMid,
    padding: 14,
    marginBottom: 10,
  },
  minumHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  minumDate: { fontSize: 13, fontWeight: '700', color: COLORS.textDark },
  minumMeta: { fontSize: 11, color: COLORS.textLight, marginTop: 8 },
});
