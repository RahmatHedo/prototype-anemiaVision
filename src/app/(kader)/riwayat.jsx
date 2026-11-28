import { useCallback, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Activity, ChevronDown, ChevronRight } from 'lucide-react-native';
import { COLORS } from '../../constants/colors';
import { getKategoriColor, getKategoriLabel } from '../../constants/anemia';
import { formatTanggal } from '../../utils/format';
import { getSkrining } from '../../utils/storage';
import PageHeader from '../../components/organisms/PageHeader';
import LoadingView from '../../components/atoms/LoadingView';
import EmptyState from '../../components/atoms/EmptyState';
import ScreeningDetailModal from '../../components/organisms/ScreeningDetailModal';
import ResultDot from '../../components/atoms/ResultDot';

export default function KaderRiwayatScreen() {
  const [loading, setLoading] = useState(true);
  const [groups, setGroups] = useState([]);
  const [expandedKey, setExpandedKey] = useState(null);
  const [selected, setSelected] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getSkrining({ jenis: 'kader' });
      const map = new Map();
      (data || []).forEach((item) => {
        const key = item.sesiId || `sesi-${item.nomorSesi || 'x'}`;
        if (!map.has(key)) {
          map.set(key, {
            key,
            nomorSesi: item.nomorSesi,
            tahunAjaran: item.tahunAjaran,
            items: [],
          });
        }
        map.get(key).items.push(item);
      });
      const arr = Array.from(map.values()).sort((a, b) => (Number(a.nomorSesi) || 0) - (Number(b.nomorSesi) || 0));
      setGroups(arr);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const openDetail = (item) => {
    setSelected(item);
    setModalVisible(true);
  };

  const toggleGroup = (key) => {
    setExpandedKey((current) => (current === key ? null : key));
  };

  return (
    <View style={styles.container}>
      <PageHeader
        icon={<Activity size={24} color={COLORS.primary} strokeWidth={2.5} />}
        eyebrow="AnemiaVision"
        title="Riwayat Skrining"
        subtitle="Pilih sesi untuk melihat data siswi"
      />
      {loading ? (
        <LoadingView fullScreen={false} text="Memuat riwayat..." style={{ paddingVertical: 40 }} />
      ) : (
        <ScrollView contentContainerStyle={styles.content}>
          {groups.length === 0 ? (
            <EmptyState compact title="Belum ada riwayat skrining." />
          ) : groups.map((group) => {
            const expanded = expandedKey === group.key;
            return (
              <View key={group.key} style={styles.groupCard}>
                <TouchableOpacity style={styles.groupHeader} onPress={() => toggleGroup(group.key)} activeOpacity={0.8}>
                  <View style={styles.groupHeaderLeft}>
                    <Text style={styles.groupTitle}>
                      Sesi {group.nomorSesi ?? '-'}{group.tahunAjaran ? ` • ${group.tahunAjaran}` : ''}
                    </Text>
                    <Text style={styles.groupMeta}>{group.items.length} siswi</Text>
                  </View>
                  {expanded ? <ChevronDown size={18} color={COLORS.textLight} /> : <ChevronRight size={18} color={COLORS.textLight} />}
                </TouchableOpacity>
                {expanded ? (
                  <View style={styles.groupBody}>
                    <View style={styles.tableHeader}>
                      <Text style={[styles.th, styles.colName]}>Nama Siswi</Text>
                      <Text style={[styles.th, styles.colDate]}>Tanggal</Text>
                      <Text style={[styles.th, styles.colCat]}>Kategori</Text>
                    </View>
                    {group.items.map((item) => (
                      <TouchableOpacity key={item.id} style={styles.row} onPress={() => openDetail(item)} activeOpacity={0.8}>
                        <Text style={[styles.td, styles.colName]} numberOfLines={1}>{item.namaSiswi || '-'}</Text>
                        <Text style={[styles.td, styles.colDate]}>{formatTanggal(item.tanggalSkrining)}</Text>
                        <View style={[styles.colCat, styles.catCell]}>
                          <ResultDot result={item.kategori} size={8} style={{ marginRight: 6 }} />
                          <Text style={[styles.catText, { color: getKategoriColor(item.kategori) }]} numberOfLines={1}>
                            {getKategoriLabel(item.kategori)}
                          </Text>
                        </View>
                      </TouchableOpacity>
                    ))}
                  </View>
                ) : null}
              </View>
            );
          })}
        </ScrollView>
      )}
      <ScreeningDetailModal visible={modalVisible} item={selected} onClose={() => setModalVisible(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  content: { padding: 20, paddingBottom: 32 },
  groupCard: {
    backgroundColor: COLORS.white, borderRadius: 16, marginBottom: 14,
    borderWidth: 1, borderColor: COLORS.borderMid, overflow: 'hidden',
  },
  groupHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 14 },
  groupHeaderLeft: { flex: 1, paddingRight: 12 },
  groupTitle: { fontSize: 14, fontWeight: 'bold', color: COLORS.textDark },
  groupMeta: { fontSize: 12, color: COLORS.textLight, marginTop: 2 },
  groupBody: { paddingHorizontal: 14, paddingBottom: 14, borderTopWidth: 1, borderTopColor: COLORS.borderLight },
  tableHeader: { flexDirection: 'row', paddingVertical: 8, borderBottomWidth: 1, borderColor: COLORS.borderMid },
  th: { fontSize: 11, fontWeight: '700', color: COLORS.textLight, textTransform: 'uppercase' },
  row: {
    flexDirection: 'row', alignItems: 'center', paddingVertical: 12,
    borderBottomWidth: 1, borderBottomColor: COLORS.borderLight,
  },
  td: { fontSize: 12, color: COLORS.textDark },
  colName: { flex: 1.3, paddingRight: 8 },
  colDate: { flex: 1, paddingRight: 8 },
  colCat: { flex: 1.1 },
  catCell: { flexDirection: 'row', alignItems: 'center' },
  catText: { fontSize: 11, fontWeight: '700', flex: 1 },
});
