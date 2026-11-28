import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';
import { ClipboardList, RefreshCw, Plus } from 'lucide-react-native';
import {
  getSkrining,
  getSkriningById,
} from '../../utils/storage';
import { COLORS } from '../../constants/colors';
import PageHeader from '../../components/organisms/PageHeader';
import ScreeningListItem from '../../components/molecules/ScreeningListItem';
import ScreeningDetailModal from '../../components/organisms/ScreeningDetailModal';
import SegmentedControl from '../../components/molecules/SegmentedControl';
import Button from '../../components/atoms/Button';
import EmptyState from '../../components/atoms/EmptyState';
import LoadingView from '../../components/atoms/LoadingView';
import Badge from '../../components/atoms/Badge';

const FILTERS = [
  { value: 'semua', label: 'Semua' },
  { value: 'mandiri', label: 'Mandiri' },
  { value: 'kader', label: 'Kader' },
];

const sortByDate = (items) =>
  [...items].sort((a, b) =>
    String(b.tanggalSkrining || '').localeCompare(String(a.tanggalSkrining || ''))
  );

export default function SiswiRiwayatScreen() {
  const router = useRouter();
  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState('semua');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [selected, setSelected] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);

  const load = useCallback(async (refresh = false) => {
    if (refresh) setRefreshing(true);
    else setLoading(true);
    try {
      const data = await getSkrining();
      setItems(sortByDate(data || []));
      setError(null);
    } catch (e) {
      setError(e?.message || 'Gagal memuat riwayat skrining.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(
    () => (filter === 'semua' ? items : items.filter((item) => item.jenis === filter)),
    [items, filter]
  );

  const openDetail = async (item) => {
    setSelected(item);
    setModalVisible(true);
    try {
      const fresh = await getSkriningById(item.id);
      if (fresh) setSelected(fresh);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <View style={styles.container}>
      <PageHeader
        icon={<ClipboardList size={24} color={COLORS.primary} />}
        eyebrow="Portal Siswi"
        title="Riwayat Skrining"
        subtitle="Skrining mandiri dan skrining yang dicatat kader tersimpan di sini."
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
        <Badge label={`${filtered.length} data`} variant="primary" />
      </View>

      <Button
        title="Mulai Skrining Mandiri"
        onPress={() => router.push('/(siswi)/camera')}
        icon={<Plus size={18} color={COLORS.white} />}
        fullWidth
        style={styles.createButton}
      />

      {loading ? (
        <LoadingView text="Memuat riwayat skrining..." />
      ) : error ? (
        <View style={styles.errorCard}>
          <Text style={styles.errorText}>{error}</Text>
          <Button title="Coba Lagi" onPress={() => load(true)} variant="secondary" size="sm" />
        </View>
      ) : (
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
            <ScreeningListItem item={item} onPress={() => openDetail(item)} />
          )}
          ListEmptyComponent={
            <EmptyState
              icon={<ClipboardList size={40} color={COLORS.textMuted} />}
              title="Belum ada skrining"
              message={
                filter === 'semua'
                  ? 'Mulai skrining mandiri atau tunggu pencatatan dari kader.'
                  : `Belum ada skrining kategori ${filter}.`
              }
              actionLabel="Mulai Skrining"
              onAction={() => router.push('/(siswi)/camera')}
            />
          }
        />
      )}

      <ScreeningDetailModal
        visible={modalVisible}
        item={selected}
        onClose={() => setModalVisible(false)}
      />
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
    justifyContent: 'center',
    alignItems: 'center',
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
  listContent: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 36 },
  errorCard: {
    backgroundColor: COLORS.dangerBg,
    borderColor: COLORS.dangerBorder,
    borderWidth: 1,
    borderRadius: 16,
    margin: 20,
    padding: 16,
  },
  errorText: { color: COLORS.danger, fontSize: 13, lineHeight: 18, marginBottom: 12 },
});
