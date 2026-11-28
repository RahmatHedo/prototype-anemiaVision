import { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
} from 'react-native';
import {
  CalendarDays,
  Plus,
  Pencil,
  Trash2,
  KeyRound,
  RefreshCw,
  Power,
  User,
  Check,
  X,
} from 'lucide-react-native';
import {
  getSesi,
  createSesi,
  updateSesi,
  deleteSesi,
  getUsers,
  createUser,
  updateUser,
  resetUserPassword,
} from '../../utils/storage';
import { formatTanggal, formatTanggalInput } from '../../utils/format';
import { COLORS } from '../../constants/colors';
import PageHeader from '../../components/organisms/PageHeader';
import Button from '../../components/atoms/Button';
import Badge from '../../components/atoms/Badge';
import EmptyState from '../../components/atoms/EmptyState';
import LoadingView from '../../components/atoms/LoadingView';
import SegmentedControl from '../../components/molecules/SegmentedControl';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TAB_OPTIONS = [
  { label: 'Sesi Skrining', value: 'sesi' },
  { label: 'Akun Sekolah', value: 'sekolah' },
];
const NOMOR_OPTIONS = [1, 2, 3, 4].map((value) => ({
  label: `Sesi ${value}`,
  value: String(value),
}));
const STATUS_OPTIONS = [
  { label: 'Belum Mulai', value: 'belum_mulai' },
  { label: 'Aktif', value: 'aktif' },
  { label: 'Selesai', value: 'selesai' },
];
const STATUS_VALUES = STATUS_OPTIONS.map((option) => option.value);
const STATUS_LABELS = {
  belum_mulai: 'Belum Mulai',
  aktif: 'Aktif',
  selesai: 'Selesai',
};
const STATUS_VARIANTS = {
  belum_mulai: 'pending',
  aktif: 'synced',
  selesai: 'default',
};

const makeSesiForm = () => ({
  nomorSesi: '1',
  tahunAjaran: '',
  tanggalMulai: formatTanggalInput(),
  tanggalSelesai: formatTanggalInput(),
  status: 'belum_mulai',
});
const makeSekolahForm = () => ({ nama: '', email: '', password: '', isActive: true });
const isUserActive = (user) =>
  user?.isActive === undefined || user?.isActive === null ? true : Boolean(user.isActive);

export default function KelolaSesiScreen() {
  const [tab, setTab] = useState('sesi');
  const [sesiList, setSesiList] = useState([]);
  const [sekolahList, setSekolahList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [sesiModal, setSesiModal] = useState(false);
  const [editingSesi, setEditingSesi] = useState(null);
  const [sesiForm, setSesiForm] = useState(makeSesiForm());
  const [sekolahModal, setSekolahModal] = useState(false);
  const [editingSekolah, setEditingSekolah] = useState(null);
  const [sekolahForm, setSekolahForm] = useState(makeSekolahForm());
  const [resetUser, setResetUser] = useState(null);
  const [resetForm, setResetForm] = useState({ password: '', confirm: '' });

  const load = async () => {
    setLoading(true);
    try {
      const [sesi, sekolah] = await Promise.all([
        getSesi(),
        getUsers({ role: 'sekolah' }),
      ]);
      setSesiList(sesi || []);
      setSekolahList(sekolah || []);
    } catch (error) {
      Alert.alert('Error', error?.message || 'Gagal memuat data sesi.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const setSesiField = (key, value) =>
    setSesiForm((prev) => ({ ...prev, [key]: value }));
  const setSekolahField = (key, value) =>
    setSekolahForm((prev) => ({ ...prev, [key]: value }));

  const openCreateSesi = () => {
    setEditingSesi(null);
    setSesiForm(makeSesiForm());
    setSesiModal(true);
  };

  const openEditSesi = (item) => {
    setEditingSesi(item);
    setSesiForm({
      nomorSesi: String(item.nomorSesi ?? '1'),
      tahunAjaran: item.tahunAjaran || '',
      tanggalMulai: item.tanggalMulai || '',
      tanggalSelesai: item.tanggalSelesai || '',
      status: STATUS_VALUES.includes(item.status) ? item.status : 'belum_mulai',
    });
    setSesiModal(true);
  };

  const deactivateOthers = async (activeId) => {
    for (const item of sesiList) {
      if (String(item.id) !== String(activeId) && item.status === 'aktif') {
        await updateSesi(item.id, { status: 'belum_mulai' });
      }
    }
  };

  const handleSaveSesi = async () => {
    const nomorSesi = Number(sesiForm.nomorSesi);
    const tahunAjaran = String(sesiForm.tahunAjaran || '').trim();
    const tanggalMulai = String(sesiForm.tanggalMulai || '').trim();
    const tanggalSelesai = String(sesiForm.tanggalSelesai || '').trim();
    if (!Number.isInteger(nomorSesi) || nomorSesi < 1 || nomorSesi > 4) {
      Alert.alert('Validasi', 'Nomor sesi harus antara 1 sampai 4.');
      return;
    }
    if (!tahunAjaran) {
      Alert.alert('Validasi', 'Tahun ajaran wajib diisi, misalnya 2026/2027.');
      return;
    }
    if (!tanggalMulai || !tanggalSelesai) {
      Alert.alert('Validasi', 'Tanggal mulai dan tanggal selesai wajib diisi.');
      return;
    }
    if (tanggalMulai > tanggalSelesai) {
      Alert.alert('Validasi', 'Tanggal mulai tidak boleh setelah tanggal selesai.');
      return;
    }
    if (!STATUS_VALUES.includes(sesiForm.status)) {
      Alert.alert('Validasi', 'Status sesi tidak valid.');
      return;
    }
    const duplicate = sesiList.find(
      (item) =>
        String(item.id) !== String(editingSesi?.id) &&
        String(item.nomorSesi) === String(nomorSesi) &&
        item.tahunAjaran === tahunAjaran
    );
    if (duplicate) {
      Alert.alert('Validasi', 'Sesi dengan nomor dan tahun ajaran ini sudah ada.');
      return;
    }

    const payload = { nomorSesi, tahunAjaran, tanggalMulai, tanggalSelesai, status: sesiForm.status };
    setSaving(true);
    try {
      if (sesiForm.status === 'aktif') {
        await deactivateOthers(editingSesi?.id);
      }
      if (editingSesi) {
        await updateSesi(editingSesi.id, payload);
      } else {
        await createSesi(payload);
      }
      setSesiModal(false);
      setEditingSesi(null);
      await load();
      Alert.alert('Sukses', 'Data sesi berhasil disimpan.');
    } catch (error) {
      Alert.alert('Error', error?.message || 'Gagal menyimpan sesi.');
    } finally {
      setSaving(false);
    }
  };

  const handleActivateSesi = (item) => {
    Alert.alert(
      'Aktifkan Sesi',
      `Sesi ${item.nomorSesi} (${item.tahunAjaran}) akan menjadi sesi aktif. Sesi lain akan dinonaktifkan.`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Aktifkan',
          onPress: async () => {
            setSaving(true);
            try {
              await deactivateOthers(item.id);
              await updateSesi(item.id, { status: 'aktif' });
              await load();
              Alert.alert('Sukses', 'Sesi aktif berhasil diperbarui.');
            } catch (error) {
              Alert.alert('Error', error?.message || 'Gagal mengaktifkan sesi.');
            } finally {
              setSaving(false);
            }
          },
        },
      ]
    );
  };

  const handleDeleteSesi = (item) => {
    Alert.alert(
      'Hapus Sesi',
      `Hapus sesi ${item.nomorSesi} tahun ajaran ${item.tahunAjaran}?`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteSesi(item.id);
              await load();
            } catch (error) {
              Alert.alert('Error', error?.message || 'Gagal menghapus sesi.');
            }
          },
        },
      ]
    );
  };

  const openCreateSekolah = () => {
    setEditingSekolah(null);
    setSekolahForm(makeSekolahForm());
    setSekolahModal(true);
  };

  const openEditSekolah = (user) => {
    setEditingSekolah(user);
    setSekolahForm({
      nama: user.nama || '',
      email: user.email || '',
      password: '',
      isActive: isUserActive(user),
    });
    setSekolahModal(true);
  };

  const handleSaveSekolah = async () => {
    const nama = String(sekolahForm.nama || '').trim();
    const email = String(sekolahForm.email || '').trim().toLowerCase();
    if (!nama) {
      Alert.alert('Validasi', 'Nama akun sekolah wajib diisi.');
      return;
    }
    if (!EMAIL_PATTERN.test(email)) {
      Alert.alert('Validasi', 'Masukkan alamat email yang valid.');
      return;
    }
    if (!editingSekolah && String(sekolahForm.password || '').length < 6) {
      Alert.alert('Validasi', 'Kata sandi minimal 6 karakter.');
      return;
    }
    const payload = { nama, email };
    if (editingSekolah) {
      payload.isActive = Boolean(sekolahForm.isActive);
    } else {
      payload.password = String(sekolahForm.password);
      payload.role = 'sekolah';
    }
    setSaving(true);
    try {
      if (editingSekolah) {
        await updateUser(editingSekolah.id, payload);
      } else {
        await createUser(payload);
      }
      setSekolahModal(false);
      setEditingSekolah(null);
      await load();
      Alert.alert('Sukses', 'Akun sekolah berhasil disimpan.');
    } catch (error) {
      Alert.alert('Error', error?.message || 'Gagal menyimpan akun sekolah.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleSekolah = (user) => {
    const next = !isUserActive(user);
    Alert.alert(
      next ? 'Aktifkan Akun' : 'Nonaktifkan Akun',
      `Akun sekolah ${user.nama || user.email} akan ${next ? 'diaktifkan' : 'dinonaktifkan'}.`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: next ? 'Aktifkan' : 'Nonaktifkan',
          style: next ? 'default' : 'destructive',
          onPress: async () => {
            try {
              await updateUser(user.id, { isActive: next });
              await load();
            } catch (error) {
              Alert.alert('Error', error?.message || 'Gagal mengubah status akun.');
            }
          },
        },
      ]
    );
  };

  const openReset = (user) => {
    setResetUser(user);
    setResetForm({ password: '', confirm: '' });
  };

  const handleReset = async () => {
    if (String(resetForm.password || '').length < 6) {
      Alert.alert('Validasi', 'Kata sandi minimal 6 karakter.');
      return;
    }
    if (resetForm.password !== resetForm.confirm) {
      Alert.alert('Validasi', 'Konfirmasi kata sandi tidak cocok.');
      return;
    }
    setSaving(true);
    try {
      await resetUserPassword(resetUser.id, resetForm.password);
      setResetUser(null);
      Alert.alert('Sukses', 'Kata sandi akun sekolah berhasil direset.');
    } catch (error) {
      Alert.alert('Error', error?.message || 'Gagal mereset kata sandi.');
    } finally {
      setSaving(false);
    }
  };

  const renderSesiItem = (item) => (
    <View key={item.id} style={styles.card}>
      <View style={styles.cardTop}>
        <View style={styles.cardIcon}>
          <CalendarDays size={18} color={COLORS.primary} />
        </View>
        <View style={styles.cardInfo}>
          <Text style={styles.cardTitle}>
            Sesi {item.nomorSesi} • {item.tahunAjaran}
          </Text>
          <Text style={styles.cardSubtitle}>
            {formatTanggal(item.tanggalMulai)} - {formatTanggal(item.tanggalSelesai)}
          </Text>
        </View>
        <Badge
          label={STATUS_LABELS[item.status] || item.status || '-'}
          variant={STATUS_VARIANTS[item.status] || 'default'}
        />
      </View>
      <View style={styles.actions}>
        {item.status !== 'aktif' ? (
          <TouchableOpacity
            style={[styles.action, styles.actionPrimary]}
            onPress={() => handleActivateSesi(item)}
          >
            <Check size={14} color={COLORS.primary} />
            <Text style={[styles.actionText, styles.actionTextPrimary]}>Aktifkan</Text>
          </TouchableOpacity>
        ) : null}
        <TouchableOpacity style={styles.action} onPress={() => openEditSesi(item)}>
          <Pencil size={14} color={COLORS.textMid} />
          <Text style={styles.actionText}>Ubah</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.deleteAction} onPress={() => handleDeleteSesi(item)}>
          <Trash2 size={15} color={COLORS.danger} />
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderSekolahItem = (user) => {
    const active = isUserActive(user);
    return (
      <View key={user.id} style={styles.card}>
        <View style={styles.cardTop}>
          <View style={styles.cardIcon}>
            <User size={18} color={COLORS.primary} />
          </View>
          <View style={styles.cardInfo}>
            <Text style={styles.cardTitle}>{user.nama || '-'}</Text>
            <Text style={styles.cardSubtitle}>{user.email || '-'}</Text>
          </View>
          <Badge label={active ? 'Aktif' : 'Nonaktif'} variant={active ? 'synced' : 'danger'} />
        </View>
        <View style={styles.actions}>
          <TouchableOpacity style={styles.action} onPress={() => openEditSekolah(user)}>
            <Pencil size={14} color={COLORS.textMid} />
            <Text style={styles.actionText}>Ubah</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.action} onPress={() => openReset(user)}>
            <KeyRound size={14} color={COLORS.textMid} />
            <Text style={styles.actionText}>Reset</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.action} onPress={() => handleToggleSekolah(user)}>
            <Power size={14} color={active ? COLORS.danger : COLORS.healthy} />
            <Text style={styles.actionText}>{active ? 'Nonaktifkan' : 'Aktifkan'}</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <PageHeader
        icon={<CalendarDays size={24} color={COLORS.primary} />}
        eyebrow="Admin"
        title="Kelola Sesi"
        subtitle="Atur empat sesi per tahun ajaran dan kelola akun sekolah."
        right={
          <TouchableOpacity onPress={load} style={styles.refreshButton}>
            <RefreshCw size={20} color={COLORS.primary} />
          </TouchableOpacity>
        }
      />

      <SegmentedControl options={TAB_OPTIONS} value={tab} onChange={setTab} style={styles.tabs} />

      <Button
        title={tab === 'sesi' ? 'Tambah Sesi' : 'Tambah Akun Sekolah'}
        icon={<Plus size={18} color={COLORS.white} />}
        onPress={tab === 'sesi' ? openCreateSesi : openCreateSekolah}
        fullWidth
        style={styles.createButton}
      />

      {loading ? (
        <LoadingView fullScreen={false} text="Memuat data..." />
      ) : tab === 'sesi' ? (
        sesiList.length === 0 ? (
          <EmptyState title="Belum ada sesi" message="Tambah sesi 1 sampai 4 untuk tahun ajaran." />
        ) : (
          <View style={styles.list}>{sesiList.map(renderSesiItem)}</View>
        )
      ) : sekolahList.length === 0 ? (
        <EmptyState title="Belum ada akun sekolah" message="Tambah akun sekolah untuk mengelola data." />
      ) : (
        <View style={styles.list}>{sekolahList.map(renderSekolahItem)}</View>
      )}

      <Modal visible={sesiModal} animationType="slide" transparent onRequestClose={() => setSesiModal(false)}>
        <View style={styles.backdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{editingSesi ? 'Ubah Sesi' : 'Tambah Sesi'}</Text>
              <TouchableOpacity onPress={() => setSesiModal(false)}>
                <X size={20} color={COLORS.textLight} />
              </TouchableOpacity>
            </View>
            <ScrollView keyboardShouldPersistTaps="handled">
              <Text style={styles.label}>Nomor Sesi</Text>
              <SegmentedControl
                options={NOMOR_OPTIONS}
                value={String(sesiForm.nomorSesi)}
                onChange={(value) => setSesiField('nomorSesi', value)}
              />
              <Text style={styles.label}>Tahun Ajaran</Text>
              <TextInput
                style={styles.input}
                placeholder="2026/2027"
                placeholderTextColor={COLORS.textMuted}
                value={sesiForm.tahunAjaran}
                onChangeText={(value) => setSesiField('tahunAjaran', value)}
              />
              <Text style={styles.label}>Tanggal Mulai</Text>
              <TextInput
                style={styles.input}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={COLORS.textMuted}
                value={sesiForm.tanggalMulai}
                onChangeText={(value) => setSesiField('tanggalMulai', value)}
              />
              <Text style={styles.label}>Tanggal Selesai</Text>
              <TextInput
                style={styles.input}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={COLORS.textMuted}
                value={sesiForm.tanggalSelesai}
                onChangeText={(value) => setSesiField('tanggalSelesai', value)}
              />
              <Text style={styles.label}>Status</Text>
              <SegmentedControl
                options={STATUS_OPTIONS}
                value={sesiForm.status}
                onChange={(value) => setSesiField('status', value)}
              />
              <View style={styles.modalActions}>
                <Button
                  title="Batal"
                  variant="outline"
                  onPress={() => setSesiModal(false)}
                  style={styles.modalAction}
                />
                <Button
                  title="Simpan"
                  onPress={handleSaveSesi}
                  loading={saving}
                  style={styles.modalAction}
                />
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      <Modal
        visible={sekolahModal}
        animationType="slide"
        transparent
        onRequestClose={() => setSekolahModal(false)}
      >
        <View style={styles.backdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingSekolah ? 'Ubah Akun Sekolah' : 'Tambah Akun Sekolah'}
              </Text>
              <TouchableOpacity onPress={() => setSekolahModal(false)}>
                <X size={20} color={COLORS.textLight} />
              </TouchableOpacity>
            </View>
            <ScrollView keyboardShouldPersistTaps="handled">
              <Text style={styles.label}>Nama</Text>
              <TextInput
                style={styles.input}
                placeholder="Nama sekolah"
                placeholderTextColor={COLORS.textMuted}
                value={sekolahForm.nama}
                onChangeText={(value) => setSekolahField('nama', value)}
              />
              <Text style={styles.label}>Email</Text>
              <TextInput
                style={styles.input}
                placeholder="sekolah@email.com"
                placeholderTextColor={COLORS.textMuted}
                keyboardType="email-address"
                autoCapitalize="none"
                value={sekolahForm.email}
                onChangeText={(value) => setSekolahField('email', value)}
              />
              {!editingSekolah ? (
                <>
                  <Text style={styles.label}>Kata Sandi</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Minimal 6 karakter"
                    placeholderTextColor={COLORS.textMuted}
                    secureTextEntry
                    value={sekolahForm.password}
                    onChangeText={(value) => setSekolahField('password', value)}
                  />
                </>
              ) : (
                <>
                  <Text style={styles.label}>Status Akun</Text>
                  <SegmentedControl
                    options={[
                      { label: 'Aktif', value: 'aktif' },
                      { label: 'Nonaktif', value: 'nonaktif' },
                    ]}
                    value={sekolahForm.isActive ? 'aktif' : 'nonaktif'}
                    onChange={(value) => setSekolahField('isActive', value === 'aktif')}
                  />
                </>
              )}
              <View style={styles.modalActions}>
                <Button
                  title="Batal"
                  variant="outline"
                  onPress={() => setSekolahModal(false)}
                  style={styles.modalAction}
                />
                <Button
                  title="Simpan"
                  onPress={handleSaveSekolah}
                  loading={saving}
                  style={styles.modalAction}
                />
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      <Modal
        visible={resetUser !== null}
        animationType="fade"
        transparent
        onRequestClose={() => setResetUser(null)}
      >
        <View style={styles.backdropCentered}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Reset Kata Sandi</Text>
              <TouchableOpacity onPress={() => setResetUser(null)}>
                <X size={20} color={COLORS.textLight} />
              </TouchableOpacity>
            </View>
            <Text style={styles.modalHint}>Akun: {resetUser?.nama || resetUser?.email}</Text>
            <Text style={styles.label}>Kata Sandi Baru</Text>
            <TextInput
              style={styles.input}
              placeholder="Minimal 6 karakter"
              placeholderTextColor={COLORS.textMuted}
              secureTextEntry
              value={resetForm.password}
              onChangeText={(value) => setResetForm((prev) => ({ ...prev, password: value }))}
            />
            <Text style={styles.label}>Konfirmasi Kata Sandi</Text>
            <TextInput
              style={styles.input}
              placeholder="Ulangi kata sandi"
              placeholderTextColor={COLORS.textMuted}
              secureTextEntry
              value={resetForm.confirm}
              onChangeText={(value) => setResetForm((prev) => ({ ...prev, confirm: value }))}
            />
            <Button
              title="Reset Kata Sandi"
              icon={<Check size={16} color={COLORS.white} />}
              onPress={handleReset}
              loading={saving}
              fullWidth
              style={styles.modalButton}
            />
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  content: { paddingBottom: 40 },
  refreshButton: { padding: 6 },
  tabs: { marginHorizontal: 20, marginTop: 18 },
  createButton: { marginHorizontal: 20, marginTop: 18 },
  list: { marginTop: 8 },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.borderMid,
    marginHorizontal: 20,
    marginTop: 12,
    padding: 16,
  },
  cardTop: { flexDirection: 'row', alignItems: 'center' },
  cardIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: COLORS.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardInfo: { flex: 1, marginHorizontal: 12 },
  cardTitle: { fontSize: 12.5, fontWeight: 'bold', color: COLORS.textDark },
  cardSubtitle: { fontSize: 10.5, color: COLORS.textLight, marginTop: 4 },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
  },
  action: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.borderLight,
    borderRadius: 10,
    paddingVertical: 7,
    paddingHorizontal: 9,
    marginRight: 6,
    marginBottom: 6,
  },
  actionPrimary: { backgroundColor: COLORS.primaryLight },
  actionText: { fontSize: 10.5, fontWeight: '700', color: COLORS.textMid, marginLeft: 5 },
  actionTextPrimary: { color: COLORS.primary },
  deleteAction: { padding: 7, marginLeft: 'auto' },
  backdrop: { flex: 1, backgroundColor: 'rgba(15,23,42,0.5)', justifyContent: 'flex-end' },
  backdropCentered: {
    flex: 1,
    backgroundColor: 'rgba(15,23,42,0.5)',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    backgroundColor: COLORS.white,
    borderRadius: 24,
    padding: 20,
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  modalTitle: { fontSize: 17, fontWeight: 'bold', color: COLORS.textDark },
  modalHint: { fontSize: 12, color: COLORS.textLight, marginBottom: 12 },
  label: { fontSize: 11, fontWeight: '700', color: COLORS.textMid, marginTop: 10, marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderColor: COLORS.borderMid,
    borderRadius: 10,
    height: 44,
    paddingHorizontal: 12,
    backgroundColor: COLORS.white,
    color: COLORS.textDark,
    fontSize: 13,
  },
  modalActions: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 18, marginHorizontal: -4 },
  modalAction: { flexGrow: 1, flexBasis: 120, minWidth: 120, marginHorizontal: 4, marginBottom: 8 },
  modalButton: { marginTop: 18 },
});
