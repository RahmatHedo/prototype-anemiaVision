import { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Modal,
  Alert,
  Dimensions,
} from 'react-native';
import { Pill, RefreshCw, Plus, Check, CalendarDays, X } from 'lucide-react-native';
import {
  getMinum,
  getMinumById,
  getPemberian,
  saveMinum,
  updateMinum,
} from '../../utils/storage';
import { formatTanggal, formatWaktuLengkap, formatTanggalInput } from '../../utils/format';
import { COLORS } from '../../constants/colors';
import PageHeader from '../../components/organisms/PageHeader';
import SegmentedControl from '../../components/molecules/SegmentedControl';
import Button from '../../components/atoms/Button';
import EmptyState from '../../components/atoms/EmptyState';
import LoadingView from '../../components/atoms/LoadingView';
import Badge from '../../components/atoms/Badge';
import StatRow from '../../components/molecules/StatRow';

const FILTERS = [
  { value: 'semua', label: 'Semua' },
  { value: 'diminum', label: 'Diminum' },
  { value: 'terlewat', label: 'Terlewat' },
];

const STATUS_OPTIONS = [
  { value: 'diminum', label: 'Diminum' },
  { value: 'terlewat', label: 'Terlewat' },
];

const sortByDate = (items, key) =>
  [...items].sort((a, b) => String(b[key] || '').localeCompare(String(a[key] || '')));

const statusLabel = (status) => (status === 'diminum' ? 'Diminum' : 'Terlewat');
const { height } = Dimensions.get('window');

export default function SiswiObatScreen() {
  const [items, setItems] = useState([]);
  const [pemberian, setPemberian] = useState([]);
  const [filter, setFilter] = useState('semua');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [createVisible, setCreateVisible] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    tanggalMinum: formatTanggalInput(),
    status: 'diminum',
    catatan: '',
    pemberianId: null,
  });
  const [detailVisible, setDetailVisible] = useState(false);
  const [selected, setSelected] = useState(null);
  const [detailStatus, setDetailStatus] = useState('diminum');
  const [detailCatatan, setDetailCatatan] = useState('');
  const [updating, setUpdating] = useState(false);

  const load = useCallback(async (refresh = false) => {
    if (refresh) setRefreshing(true);
    else setLoading(true);
    try {
      const [minumData, pemberianData] = await Promise.all([getMinum(), getPemberian()]);
      setItems(sortByDate(minumData || [], 'tanggalMinum'));
      setPemberian(sortByDate(pemberianData || [], 'tanggalDiberikan'));
      setError(null);
    } catch (e) {
      setError(e?.message || 'Gagal memuat riwayat minum obat.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = filter === 'semua' ? items : items.filter((item) => item.status === filter);
  const diminumCount = items.filter((item) => item.status === 'diminum').length;
  const terlewatCount = items.filter((item) => item.status === 'terlewat').length;
  const pemberianOf = (item) =>
    pemberian.find((entry) => String(entry.id) === String(item?.pemberianId)) || null;

  const openCreate = () => {
    setForm({
      tanggalMinum: formatTanggalInput(),
      status: 'diminum',
      catatan: '',
      pemberianId: null,
    });
    setCreateVisible(true);
  };

  const handleSave = async () => {
    if (!form.tanggalMinum.trim()) {
      Alert.alert('Tanggal Wajib', 'Pilih tanggal minum obat terlebih dahulu.');
      return;
    }
    setSaving(true);
    try {
      await saveMinum({
        tanggalMinum: form.tanggalMinum.trim(),
        status: form.status,
        catatan: form.catatan.trim(),
        pemberianId: form.pemberianId,
      });
      setCreateVisible(false);
      await load(true);
      Alert.alert('Tersimpan', 'Catatan minum obat berhasil ditambahkan.');
    } catch (e) {
      Alert.alert('Gagal Menyimpan', e?.message || 'Catatan minum obat gagal disimpan.');
    } finally {
      setSaving(false);
    }
  };

  const openDetail = async (item) => {
    setSelected(item);
    setDetailStatus(item.status || 'diminum');
    setDetailCatatan(item.catatan || '');
    setDetailVisible(true);
    try {
      const fresh = await getMinumById(item.id);
      if (fresh) {
        setSelected(fresh);
        setDetailStatus(fresh.status || 'diminum');
        setDetailCatatan(fresh.catatan || '');
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleUpdate = async () => {
    if (!selected) return;
    setUpdating(true);
    try {
      const updated = await updateMinum(selected.id, {
        status: detailStatus,
        catatan: detailCatatan.trim(),
      });
      if (updated) setSelected(updated);
      await load(true);
      Alert.alert('Tersimpan', 'Catatan minum obat berhasil diperbarui.');
    } catch (e) {
      Alert.alert('Gagal Menyimpan', e?.message || 'Perubahan gagal disimpan.');
    } finally {
      setUpdating(false);
    }
  };

  const asalText = (() => {
    const asal = pemberianOf(selected);
    if (!asal) return 'Dicatat sendiri oleh siswi';
    const sesi = asal.nomorSesi ? ` · Sesi ${asal.nomorSesi}` : '';
    return `${asal.namaKader || 'Kader sekolah'}${sesi} · ${formatTanggal(asal.tanggalDiberikan)}`;
  })();

  return (
    <View style={styles.container}>
      <PageHeader
        icon={<Pill size={24} color={COLORS.primary} />}
        eyebrow="Portal Siswi"
        title="Riwayat Minum Obat"
        subtitle="Catat konsumsi Tablet Tambah Darah (TTD) dan lihat asal pemberian dari kader."
        right={
          <TouchableOpacity style={styles.refreshButton} onPress={() => load(true)}>
            <RefreshCw size={18} color={COLORS.primary} />
          </TouchableOpacity>
        }
      />

      <View style={styles.filterRow}>
        <SegmentedControl
          options={FILTERS}
          value={filter}
          onChange={setFilter}
          containerStyle={styles.segmented}
        />
        <Badge label={`${diminumCount} diminum`} variant="healthy" />
      </View>

      <Button
        title="Catat Minum Hari Ini"
        onPress={openCreate}
        icon={<Plus size={18} color={COLORS.white} />}
        fullWidth
        style={styles.createButton}
      />

      {loading ? (
        <LoadingView text="Memuat riwayat minum obat..." />
      ) : error ? (
        <View style={styles.errorCard}>
          <Text style={styles.errorText}>{error}</Text>
          <Button title="Coba Lagi" onPress={() => load(true)} variant="secondary" size="sm" />
        </View>
      ) : (
        <>
          <View style={styles.summaryRow}>
            <View style={styles.summaryBox}>
              <Text style={styles.summaryLabel}>Sudah diminum</Text>
              <Text style={[styles.summaryValue, { color: COLORS.healthy }]}>{diminumCount}</Text>
            </View>
            <View style={styles.summaryBox}>
              <Text style={styles.summaryLabel}>Terlewat</Text>
              <Text style={[styles.summaryValue, { color: COLORS.severe }]}>{terlewatCount}</Text>
            </View>
          </View>
          <FlatList
            data={filtered}
            keyExtractor={(item) => String(item.id)}
            contentContainerStyle={styles.listContent}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={() => load(true)}
                colors={[COLORS.primary]}
                tintColor={COLORS.primary}
              />
            }
            renderItem={({ item }) => (
              <TouchableOpacity style={styles.itemCard} onPress={() => openDetail(item)}>
                <View style={styles.itemIcon}>
                  <Pill size={18} color={item.status === 'diminum' ? COLORS.healthy : COLORS.severe} />
                </View>
                <View style={styles.itemInfo}>
                  <Text style={styles.itemTitle}>{formatTanggal(item.tanggalMinum)}</Text>
                  <Text style={styles.itemSubtitle}>
                    {formatWaktuLengkap(item.tanggalMinum)} · {statusLabel(item.status)}
                  </Text>
                  <Text style={styles.itemCatatan} numberOfLines={1}>
                    {item.catatan || 'Tanpa catatan'}
                  </Text>
                </View>
                <Badge
                  label={statusLabel(item.status)}
                  variant={item.status === 'diminum' ? 'healthy' : 'critical'}
                />
              </TouchableOpacity>
            )}
            ListEmptyComponent={
              <EmptyState
                icon={<CalendarDays size={40} color={COLORS.textMuted} />}
                title="Belum ada catatan minum obat"
                message={
                  filter === 'semua'
                    ? 'Mulai catat konsumsi TTD harian Anda.'
                    : `Belum ada catatan dengan status ${filter}.`
                }
                actionLabel="Catat Minum"
                onAction={openCreate}
              />
            }
          />
        </>
      )}

      <Modal
        animationType="slide"
        transparent
        visible={createVisible}
        onRequestClose={() => setCreateVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Catat Minum Obat</Text>
              <TouchableOpacity onPress={() => setCreateVisible(false)} style={styles.closeButton}>
                <X size={20} color={COLORS.textLight} />
              </TouchableOpacity>
            </View>
            <ScrollView contentContainerStyle={styles.modalScroll}>
              <Text style={styles.label}>Tanggal Minum</Text>
              <TextInput
                style={styles.input}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={COLORS.textMuted}
                value={form.tanggalMinum}
                onChangeText={(text) => setForm((prev) => ({ ...prev, tanggalMinum: text }))}
              />
              <Text style={styles.label}>Status</Text>
              <SegmentedControl
                options={STATUS_OPTIONS}
                value={form.status}
                onChange={(status) => setForm((prev) => ({ ...prev, status }))}
                containerStyle={styles.segmentedModal}
              />
              <Text style={styles.label}>Catatan (opsional)</Text>
              <TextInput
                style={[styles.input, styles.multiline]}
                placeholder="Contoh: diminum setelah makan pagi"
                placeholderTextColor={COLORS.textMuted}
                multiline
                value={form.catatan}
                onChangeText={(text) => setForm((prev) => ({ ...prev, catatan: text }))}
              />
              <Text style={styles.label}>Asal pemberian kader (opsional)</Text>
              {pemberian.length === 0 ? (
                <Text style={styles.hint}>Belum ada data pemberian obat dari kader.</Text>
              ) : (
                <View style={styles.sourceList}>
                  <TouchableOpacity
                    style={[
                      styles.sourceItem,
                      form.pemberianId === null && styles.sourceItemActive,
                    ]}
                    onPress={() => setForm((prev) => ({ ...prev, pemberianId: null }))}
                  >
                    <Text style={styles.sourceText}>Tanpa pemberian kader</Text>
                  </TouchableOpacity>
                  {pemberian.map((item) => {
                    const active = String(form.pemberianId) === String(item.id);
                    const sesi = item.nomorSesi ? ` · Sesi ${item.nomorSesi}` : '';
                    return (
                      <TouchableOpacity
                        key={item.id}
                        style={[styles.sourceItem, active && styles.sourceItemActive]}
                        onPress={() => setForm((prev) => ({ ...prev, pemberianId: item.id }))}
                      >
                        <Text style={[styles.sourceText, active && styles.sourceTextActive]}>
                          {item.namaKader || 'Kader sekolah'}{sesi} · {formatTanggal(item.tanggalDiberikan)}
                        </Text>
                        {active ? <Check size={16} color={COLORS.primary} /> : null}
                      </TouchableOpacity>
                    );
                  })}
                </View>
              )}
              <Button
                title="Simpan Catatan"
                onPress={handleSave}
                loading={saving}
                fullWidth
                style={styles.modalButton}
              />
            </ScrollView>
          </View>
        </View>
      </Modal>

      <Modal
        animationType="fade"
        transparent
        visible={detailVisible}
        onRequestClose={() => setDetailVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Detail Minum Obat</Text>
              <TouchableOpacity onPress={() => setDetailVisible(false)} style={styles.closeButton}>
                <X size={20} color={COLORS.textLight} />
              </TouchableOpacity>
            </View>
            <ScrollView contentContainerStyle={styles.modalScroll}>
              <StatRow label="Tanggal" value={formatWaktuLengkap(selected?.tanggalMinum)} showBorder />
              <StatRow
                label="Jumlah tablet"
                value={selected?.jumlahTablet ? `${selected.jumlahTablet} tablet` : '-'}
                showBorder
              />
              <Text style={styles.label}>Status</Text>
              <SegmentedControl
                options={STATUS_OPTIONS}
                value={detailStatus}
                onChange={setDetailStatus}
                containerStyle={styles.segmentedModal}
              />
              <Text style={styles.label}>Catatan</Text>
              <TextInput
                style={[styles.input, styles.multiline]}
                placeholder="Tambahkan catatan"
                placeholderTextColor={COLORS.textMuted}
                multiline
                value={detailCatatan}
                onChangeText={setDetailCatatan}
              />
              <Text style={styles.label}>Asal pemberian dari kader</Text>
              <View style={styles.asalBox}>
                <Text style={styles.asalText}>{asalText}</Text>
                {pemberianOf(selected)?.jumlahTablet ? (
                  <Text style={styles.asalSub}>
                    Jumlah diberikan: {pemberianOf(selected).jumlahTablet} tablet
                  </Text>
                ) : null}
              </View>
              <Button
                title="Simpan Perubahan"
                onPress={handleUpdate}
                loading={updating}
                fullWidth
                style={styles.modalButton}
              />
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  refreshButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderColor: COLORS.borderMid,
  },
  segmented: { flex: 1, marginRight: 12 },
  createButton: { marginHorizontal: 20, marginTop: 16 },
  summaryRow: { flexDirection: 'row', paddingHorizontal: 20, paddingTop: 16 },
  summaryBox: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.borderMid,
    borderRadius: 14,
    padding: 14,
    marginRight: 8,
  },
  summaryLabel: { fontSize: 11, color: COLORS.textLight, fontWeight: '600' },
  summaryValue: { fontSize: 22, fontWeight: 'bold', marginTop: 4 },
  listContent: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 36 },
  itemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.borderMid,
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
  },
  itemIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  itemInfo: { flex: 1, paddingRight: 8 },
  itemTitle: { fontSize: 13, fontWeight: '700', color: COLORS.textDark },
  itemSubtitle: { fontSize: 11, color: COLORS.textLight, marginTop: 3 },
  itemCatatan: { fontSize: 11, color: COLORS.textMid, marginTop: 6 },
  errorCard: {
    backgroundColor: COLORS.dangerBg,
    borderColor: COLORS.dangerBorder,
    borderWidth: 1,
    borderRadius: 16,
    margin: 20,
    padding: 16,
  },
  errorText: { color: COLORS.danger, fontSize: 13, lineHeight: 18, marginBottom: 12 },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15,23,42,0.45)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    maxHeight: height * 0.88,
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 22,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderColor: COLORS.borderLight,
  },
  modalTitle: { fontSize: 16, fontWeight: 'bold', color: COLORS.textDark },
  closeButton: { padding: 4 },
  modalScroll: { padding: 22, paddingBottom: 32 },
  label: { fontSize: 12, fontWeight: '700', color: COLORS.textDark, marginTop: 16, marginBottom: 8 },
  input: {
    minHeight: 46,
    borderWidth: 1.5,
    borderColor: COLORS.borderMid,
    borderRadius: 12,
    paddingHorizontal: 14,
    backgroundColor: COLORS.white,
    color: COLORS.textDark,
    fontSize: 14,
  },
  multiline: { minHeight: 74, textAlignVertical: 'top', paddingTop: 12 },
  segmentedModal: { marginBottom: 6 },
  hint: { fontSize: 12, color: COLORS.textLight, lineHeight: 18 },
  sourceList: { marginTop: 4 },
  sourceItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: COLORS.borderMid,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginBottom: 8,
  },
  sourceItemActive: { borderColor: COLORS.primary, backgroundColor: COLORS.primaryLight },
  sourceText: { fontSize: 12, color: COLORS.textMid, flex: 1 },
  sourceTextActive: { color: COLORS.primary, fontWeight: '700' },
  asalBox: {
    backgroundColor: COLORS.primaryLight,
    borderColor: COLORS.primaryBorder,
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
  },
  asalText: { fontSize: 13, color: '#0F766E', lineHeight: 18 },
  asalSub: { fontSize: 11, color: COLORS.textMid, marginTop: 6 },
  modalButton: { marginTop: 20 },
});
