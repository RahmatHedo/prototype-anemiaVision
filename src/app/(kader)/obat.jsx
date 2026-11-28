import { useCallback, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal, TextInput, Alert, FlatList, KeyboardAvoidingView, Platform } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Pill, Plus, X, CalendarDays, UserRound, ChevronDown } from 'lucide-react-native';
import { COLORS } from '../../constants/colors';
import { formatTanggal, formatTanggalInput } from '../../utils/format';
import { getPemberian, getSesi, getSiswa, savePemberian } from '../../utils/storage';
import PageHeader from '../../components/organisms/PageHeader';
import LoadingView from '../../components/atoms/LoadingView';
import EmptyState from '../../components/atoms/EmptyState';
import Button from '../../components/atoms/Button';

export default function KaderObatScreen() {
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState([]);
  const [siswaList, setSiswaList] = useState([]);
  const [sesiList, setSesiList] = useState([]);
  const [detail, setDetail] = useState(null);
  const [formVisible, setFormVisible] = useState(false);
  const [picker, setPicker] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ siswiId: '', sesiId: '', jumlahTablet: '', tanggalDiberikan: formatTanggalInput(new Date()) });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [pemberian, siswa, sesi] = await Promise.all([getPemberian(), getSiswa(), getSesi()]);
      setItems(Array.isArray(pemberian) ? pemberian : []);
      setSiswaList(Array.isArray(siswa) ? siswa : []);
      setSesiList(Array.isArray(sesi) ? sesi : []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const selectedSiswi = siswaList.find((s) => String(s.id) === String(form.siswiId));
  const selectedSesi = sesiList.find((s) => String(s.id) === String(form.sesiId));

  const openForm = () => {
    const aktif = sesiList.find((s) => s.status === 'aktif');
    setForm({ siswiId: '', sesiId: aktif ? String(aktif.id) : '', jumlahTablet: '', tanggalDiberikan: formatTanggalInput(new Date()) });
    setFormVisible(true);
  };

  const submit = async () => {
    if (!form.siswiId || !form.sesiId || !form.jumlahTablet.trim() || !form.tanggalDiberikan.trim()) {
      Alert.alert('Belum Lengkap', 'Pilih siswi, sesi, jumlah tablet, dan tanggal pemberian.');
      return;
    }
    const jumlah = parseInt(form.jumlahTablet, 10);
    if (!Number.isFinite(jumlah) || jumlah <= 0) {
      Alert.alert('Jumlah Tidak Valid', 'Jumlah tablet harus angka lebih dari 0.');
      return;
    }
    setSaving(true);
    try {
      await savePemberian({
        siswiId: form.siswiId,
        sesiId: form.sesiId,
        jumlahTablet: jumlah,
        tanggalDiberikan: form.tanggalDiberikan.trim(),
      });
      setFormVisible(false);
      await load();
    } catch (e) {
      Alert.alert('Gagal', e?.message || 'Gagal menyimpan pemberian obat.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.container}>
      <PageHeader
        icon={<Pill size={24} color={COLORS.primary} strokeWidth={2.5} />}
        eyebrow="AnemiaVision"
        title="Data Pemberian Obat"
        subtitle="Catatan pemberian TTD kepada siswi"
        right={
          <TouchableOpacity style={styles.addBtn} onPress={openForm}>
            <Plus size={18} color={COLORS.white} />
          </TouchableOpacity>
        }
      />

      {loading ? (
        <LoadingView fullScreen={false} text="Memuat data..." style={{ paddingVertical: 40 }} />
      ) : (
        <ScrollView contentContainerStyle={styles.content}>
          {items.length === 0 ? (
            <EmptyState compact title="Belum ada data pemberian obat." actionLabel="Catat Pemberian" onAction={openForm} />
          ) : items.map((item) => (
            <TouchableOpacity key={item.id} style={styles.card} onPress={() => setDetail(item)} activeOpacity={0.85}>
              <View style={{ flex: 1 }}>
                <Text style={styles.name}>{item.namaSiswi || '-'}</Text>
                <Text style={styles.meta}>Sesi {item.nomorSesi ?? '-'}{item.tahunAjaran ? ` • ${item.tahunAjaran}` : ''}</Text>
                <Text style={styles.meta}>Jumlah: {item.jumlahTablet ?? '-'} tablet</Text>
              </View>
              <View style={styles.dateBox}>
                <CalendarDays size={14} color={COLORS.primary} />
                <Text style={styles.dateText}>{formatTanggal(item.tanggalDiberikan)}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}

      <Modal transparent visible={!!detail} animationType="slide" onRequestClose={() => setDetail(null)}>
        <View style={styles.backdrop}>
          <View style={styles.sheet}>
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>Detail Pemberian Obat</Text>
              <TouchableOpacity onPress={() => setDetail(null)}><X size={20} color={COLORS.textLight} /></TouchableOpacity>
            </View>
            {detail ? (
              <View style={styles.sheetBody}>
                <Text style={styles.detailRow}><Text style={styles.detailLabel}>Nama Siswi: </Text>{detail.namaSiswi || '-'}</Text>
                <Text style={styles.detailRow}><Text style={styles.detailLabel}>Sesi: </Text>Sesi {detail.nomorSesi ?? '-'}{detail.tahunAjaran ? ` • ${detail.tahunAjaran}` : ''}</Text>
                <Text style={styles.detailRow}><Text style={styles.detailLabel}>Jumlah Tablet: </Text>{detail.jumlahTablet ?? '-'} tablet</Text>
                <Text style={styles.detailRow}><Text style={styles.detailLabel}>Tanggal: </Text>{formatTanggal(detail.tanggalDiberikan)}</Text>
                {detail.namaKader ? <Text style={styles.detailRow}><Text style={styles.detailLabel}>Kader: </Text>{detail.namaKader}</Text> : null}
              </View>
            ) : null}
          </View>
        </View>
      </Modal>

      <Modal transparent visible={formVisible} animationType="slide" onRequestClose={() => setFormVisible(false)}>
        <View style={styles.backdrop}>
          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ width: '100%' }}>
            <View style={styles.sheet}>
              <View style={styles.sheetHeader}>
                <Text style={styles.sheetTitle}>Catat Pemberian Obat</Text>
                <TouchableOpacity onPress={() => setFormVisible(false)}><X size={20} color={COLORS.textLight} /></TouchableOpacity>
              </View>
              <ScrollView contentContainerStyle={styles.sheetBody}>
                <Text style={styles.label}>Siswi</Text>
                <TouchableOpacity style={styles.selectBtn} onPress={() => setPicker('siswi')}>
                  <UserRound size={16} color={COLORS.primary} />
                  <Text style={styles.selectText}>{selectedSiswi ? selectedSiswi.nama : 'Pilih siswi'}</Text>
                  <ChevronDown size={16} color={COLORS.textLight} />
                </TouchableOpacity>

                <Text style={styles.label}>Sesi</Text>
                <TouchableOpacity style={styles.selectBtn} onPress={() => setPicker('sesi')}>
                  <CalendarDays size={16} color={COLORS.primary} />
                  <Text style={styles.selectText}>{selectedSesi ? `Sesi ${selectedSesi.nomorSesi} - ${selectedSesi.tahunAjaran}` : 'Pilih sesi'}</Text>
                  <ChevronDown size={16} color={COLORS.textLight} />
                </TouchableOpacity>

                <Text style={styles.label}>Jumlah Tablet</Text>
                <TextInput style={styles.input} value={form.jumlahTablet} onChangeText={(v) => setForm((p) => ({ ...p, jumlahTablet: v }))} placeholder="Contoh: 4" placeholderTextColor={COLORS.textMuted} keyboardType="numeric" />

                <Text style={styles.label}>Tanggal Diberikan (YYYY-MM-DD)</Text>
                <TextInput style={styles.input} value={form.tanggalDiberikan} onChangeText={(v) => setForm((p) => ({ ...p, tanggalDiberikan: v }))} placeholder="2026-11-27" placeholderTextColor={COLORS.textMuted} autoCapitalize="none" />

                <Button title="Simpan" onPress={submit} loading={saving} fullWidth style={{ marginTop: 20 }} />
              </ScrollView>
            </View>
          </KeyboardAvoidingView>
        </View>
      </Modal>

      <Modal transparent visible={!!picker} animationType="fade" onRequestClose={() => setPicker(null)}>
        <View style={styles.backdrop}>
          <View style={styles.sheet}>
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>{picker === 'siswi' ? 'Pilih Siswi' : 'Pilih Sesi'}</Text>
              <TouchableOpacity onPress={() => setPicker(null)}><X size={20} color={COLORS.textLight} /></TouchableOpacity>
            </View>
            <FlatList
              data={picker === 'siswi' ? siswaList : sesiList}
              keyExtractor={(item) => String(item.id)}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.pickerItem}
                  onPress={() => {
                    if (picker === 'siswi') setForm((p) => ({ ...p, siswiId: String(item.id) }));
                    else setForm((p) => ({ ...p, sesiId: String(item.id) }));
                    setPicker(null);
                  }}
                >
                  <Text style={styles.pickerName}>{picker === 'siswi' ? item.nama : `Sesi ${item.nomorSesi} - ${item.tahunAjaran}`}</Text>
                  {picker === 'siswi' && item.kelas ? <Text style={styles.pickerSub}>{item.kelas}</Text> : null}
                  {picker === 'sesi' ? <Text style={styles.pickerSub}>{item.status}</Text> : null}
                </TouchableOpacity>
              )}
              ListEmptyComponent={<Text style={styles.emptyPicker}>Tidak ada data.</Text>}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  addBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' },
  content: { padding: 20, paddingBottom: 32 },
  card: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.white, borderRadius: 14, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: COLORS.borderMid },
  name: { fontSize: 14, fontWeight: '700', color: COLORS.textDark },
  meta: { fontSize: 12, color: COLORS.textLight, marginTop: 2 },
  dateBox: { alignItems: 'flex-end' },
  dateText: { fontSize: 11, color: COLORS.primary, fontWeight: '700', marginTop: 4 },
  backdrop: { flex: 1, backgroundColor: 'rgba(15,23,42,0.4)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: COLORS.white, borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: '85%' },
  sheetHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, borderBottomWidth: 1, borderColor: COLORS.borderLight },
  sheetTitle: { fontSize: 16, fontWeight: 'bold', color: COLORS.textDark },
  sheetBody: { padding: 20, paddingBottom: 30 },
  detailRow: { fontSize: 14, color: COLORS.textDark, marginBottom: 10, lineHeight: 20 },
  detailLabel: { fontWeight: '700', color: COLORS.textMid },
  label: { fontSize: 12, fontWeight: '700', color: COLORS.textDark, marginTop: 14, marginBottom: 8 },
  selectBtn: { flexDirection: 'row', alignItems: 'center', borderWidth: 1.5, borderColor: COLORS.borderMid, borderRadius: 12, paddingHorizontal: 12, height: 48, backgroundColor: COLORS.white },
  selectText: { flex: 1, marginLeft: 8, fontSize: 14, color: COLORS.textDark },
  input: { minHeight: 48, borderWidth: 1.5, borderColor: COLORS.borderMid, borderRadius: 12, paddingHorizontal: 14, backgroundColor: COLORS.white, color: COLORS.textDark, fontSize: 14 },
  pickerItem: { paddingHorizontal: 20, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: COLORS.borderLight },
  pickerName: { fontSize: 14, fontWeight: '600', color: COLORS.textDark },
  pickerSub: { fontSize: 12, color: COLORS.textLight, marginTop: 2 },
  emptyPicker: { padding: 20, textAlign: 'center', color: COLORS.textLight },
});
