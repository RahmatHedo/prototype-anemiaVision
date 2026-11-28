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
import { Plus, Pencil, Trash2, KeyRound, RefreshCw, Power, X, User, Check } from 'lucide-react-native';
import {
  getUsers,
  createUser,
  updateUser,
  resetUserPassword,
  deleteUser,
} from '../../../utils/storage';
import { COLORS } from '../../../constants/colors';
import PageHeader from '../../../components/organisms/PageHeader';
import Button from '../../../components/atoms/Button';
import Badge from '../../../components/atoms/Badge';
import EmptyState from '../../../components/atoms/EmptyState';
import LoadingView from '../../../components/atoms/LoadingView';
import SegmentedControl from '../../../components/molecules/SegmentedControl';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const STATUS_FILTERS = [
  { label: 'Semua', value: 'semua' },
  { label: 'Aktif', value: 'aktif' },
  { label: 'Nonaktif', value: 'nonaktif' },
];

const isUserActive = (user) =>
  user?.isActive === undefined || user?.isActive === null ? true : Boolean(user.isActive);

const buildForm = (fields, user, profile) => {
  const form = { nama: '', email: '', password: '', isActive: true };
  fields.forEach((field) => {
    form[field.key] = (profile && profile[field.key]) ?? (user && user[field.key]) ?? '';
  });
  if (user) {
    form.nama = user.nama || '';
    form.email = user.email || '';
    form.isActive = isUserActive(user);
  }
  return form;
};

const buildDetailMap = (details) => {
  const map = {};
  (details || []).forEach((item) => {
    if (item.userId !== undefined && item.userId !== null) map[String(item.userId)] = item;
    if (item.email) map[`email:${String(item.email).toLowerCase()}`] = item;
  });
  return map;
};

export default function UserManager({
  role,
  eyebrow,
  title,
  subtitle,
  icon,
  fields = [],
  loadDetails,
  detailText,
  detailBadges,
}) {
  const [users, setUsers] = useState([]);
  const [detailMap, setDetailMap] = useState({});
  const [filter, setFilter] = useState('semua');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formVisible, setFormVisible] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(buildForm(fields));
  const [resetUser, setResetUser] = useState(null);
  const [resetForm, setResetForm] = useState({ password: '', confirm: '' });

  const load = async () => {
    setLoading(true);
    try {
      const [data, details] = await Promise.all([
        getUsers({ role }),
        loadDetails ? loadDetails() : Promise.resolve([]),
      ]);
      setUsers(data || []);
      setDetailMap(buildDetailMap(details));
    } catch (error) {
      Alert.alert('Error', error?.message || `Gagal memuat data ${role}.`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [role]);

  const getProfile = (user) =>
    detailMap[String(user.id)] || detailMap[`email:${String(user.email || '').toLowerCase()}`] || {};

  const visibleUsers = users.filter((user) => {
    if (filter === 'aktif') return isUserActive(user);
    if (filter === 'nonaktif') return !isUserActive(user);
    return true;
  });

  const setField = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const openCreate = () => {
    setEditing(null);
    setForm(buildForm(fields));
    setFormVisible(true);
  };

  const openEdit = (user) => {
    setEditing(user);
    setForm(buildForm(fields, user, getProfile(user)));
    setFormVisible(true);
  };

  const handleSave = async () => {
    const nama = String(form.nama || '').trim();
    const email = String(form.email || '').trim().toLowerCase();
    if (!nama) {
      Alert.alert('Belum Lengkap', 'Nama wajib diisi.');
      return;
    }
    if (!EMAIL_PATTERN.test(email)) {
      Alert.alert('Email Tidak Valid', 'Masukkan alamat email yang valid.');
      return;
    }
    if (!editing && String(form.password || '').length < 6) {
      Alert.alert('Kata Sandi', 'Kata sandi minimal 6 karakter.');
      return;
    }
    const missing = fields.find(
      (field) => field.required && !String(form[field.key] ?? '').trim()
    );
    if (missing) {
      Alert.alert('Belum Lengkap', `${missing.label} wajib diisi.`);
      return;
    }

    const payload = { nama, email, isActive: Boolean(form.isActive) };
    fields.forEach((field) => {
      const value = form[field.key];
      payload[field.key] = typeof value === 'string' ? value.trim() || null : value ?? null;
    });
    if (!editing) payload.password = String(form.password);

    setSaving(true);
    try {
      if (editing) {
        await updateUser(editing.id, payload);
      } else {
        await createUser({ ...payload, role });
      }
      setFormVisible(false);
      setEditing(null);
      await load();
      Alert.alert('Sukses', `Akun ${role} berhasil ${editing ? 'diperbarui' : 'ditambahkan'}.`);
    } catch (error) {
      Alert.alert('Error', error?.message || 'Gagal menyimpan akun.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = (user) => {
    const next = !isUserActive(user);
    Alert.alert(
      next ? 'Aktifkan Akun' : 'Nonaktifkan Akun',
      `Akun ${user.nama || user.email} akan ${next ? 'diaktifkan' : 'dinonaktifkan'}.`,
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

  const handleDelete = (user) => {
    Alert.alert(
      'Hapus Akun',
      `Hapus akun ${user.nama || user.email}? Tindakan ini tidak dapat dibatalkan.`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteUser(user.id);
              await load();
            } catch (error) {
              Alert.alert('Error', error?.message || 'Gagal menghapus akun.');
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
      Alert.alert('Kata Sandi', 'Kata sandi minimal 6 karakter.');
      return;
    }
    if (resetForm.password !== resetForm.confirm) {
      Alert.alert('Kata Sandi', 'Konfirmasi kata sandi tidak cocok.');
      return;
    }
    setSaving(true);
    try {
      await resetUserPassword(resetUser.id, resetForm.password);
      setResetUser(null);
      Alert.alert('Sukses', 'Kata sandi akun berhasil direset.');
    } catch (error) {
      Alert.alert('Error', error?.message || 'Gagal mereset kata sandi.');
    } finally {
      setSaving(false);
    }
  };

  const renderUser = (user) => {
    const active = isUserActive(user);
    const profile = getProfile(user);
    const text = detailText ? detailText(profile, user) : '';
    const badges = detailBadges ? detailBadges(profile, user) : [];
    return (
      <View key={user.id} style={styles.card}>
        <View style={styles.cardTop}>
          <View style={styles.avatar}>
            <User size={19} color={COLORS.primary} />
          </View>
          <View style={styles.cardInfo}>
            <Text style={styles.cardTitle}>{user.nama || '-'}</Text>
            <Text style={styles.cardSubtitle}>{user.email || '-'}</Text>
          </View>
          <Badge label={active ? 'Aktif' : 'Nonaktif'} variant={active ? 'synced' : 'danger'} />
        </View>
        {text ? <Text style={styles.detailText}>{text}</Text> : null}
        {badges.length ? (
          <View style={styles.badgeRow}>
            {badges.map((badge, index) => (
              <Badge key={`${badge.label}-${index}`} label={badge.label} variant={badge.variant || 'primary'} />
            ))}
          </View>
        ) : null}
        <View style={styles.actions}>
          <TouchableOpacity style={[styles.action, styles.actionPrimary]} onPress={() => openEdit(user)}>
            <Pencil size={14} color={COLORS.primary} />
            <Text style={[styles.actionText, styles.actionTextPrimary]}>Ubah</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.action} onPress={() => openReset(user)}>
            <KeyRound size={14} color={COLORS.textMid} />
            <Text style={styles.actionText}>Reset</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.action} onPress={() => handleToggle(user)}>
            <Power size={14} color={active ? COLORS.danger : COLORS.healthy} />
            <Text style={[styles.actionText, active ? styles.actionTextDanger : styles.actionTextSuccess]}>
              {active ? 'Nonaktifkan' : 'Aktifkan'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.deleteAction} onPress={() => handleDelete(user)}>
            <Trash2 size={15} color={COLORS.danger} />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <PageHeader
        icon={icon}
        eyebrow={eyebrow}
        title={title}
        subtitle={subtitle}
        right={
          <TouchableOpacity onPress={load} style={styles.refreshButton}>
            <RefreshCw size={20} color={COLORS.primary} />
          </TouchableOpacity>
        }
      />

      <Button
        title={`Tambah Akun ${role === 'siswi' ? 'Siswi' : 'Kader'}`}
        icon={<Plus size={18} color={COLORS.white} />}
        onPress={openCreate}
        fullWidth
        style={styles.createButton}
      />

      <SegmentedControl
        options={STATUS_FILTERS}
        value={filter}
        onChange={setFilter}
        style={styles.filter}
      />
      <Text style={styles.countText}>{visibleUsers.length} akun ditampilkan</Text>

      {loading && users.length === 0 ? (
        <LoadingView fullScreen={false} text="Memuat data akun..." />
      ) : visibleUsers.length === 0 ? (
        <EmptyState
          title="Belum ada akun"
          message="Tambah akun baru atau ubah filter status."
          actionLabel="Tambah Akun"
          onAction={openCreate}
        />
      ) : (
        <View style={styles.list}>{visibleUsers.map(renderUser)}</View>
      )}

      <Modal
        visible={formVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setFormVisible(false)}
      >
        <View style={styles.backdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editing ? 'Ubah Akun' : `Tambah Akun ${role === 'siswi' ? 'Siswi' : 'Kader'}`}
              </Text>
              <TouchableOpacity onPress={() => setFormVisible(false)}>
                <X size={20} color={COLORS.textLight} />
              </TouchableOpacity>
            </View>
            <ScrollView keyboardShouldPersistTaps="handled">
              <Text style={styles.label}>Nama</Text>
              <TextInput
                style={styles.input}
                placeholder="Nama lengkap"
                placeholderTextColor={COLORS.textMuted}
                value={form.nama || ''}
                onChangeText={(value) => setField('nama', value)}
              />
              <Text style={styles.label}>Email</Text>
              <TextInput
                style={styles.input}
                placeholder="nama@email.com"
                placeholderTextColor={COLORS.textMuted}
                keyboardType="email-address"
                autoCapitalize="none"
                value={form.email || ''}
                onChangeText={(value) => setField('email', value)}
              />
              {!editing ? (
                <>
                  <Text style={styles.label}>Kata Sandi</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Minimal 6 karakter"
                    placeholderTextColor={COLORS.textMuted}
                    secureTextEntry
                    value={form.password || ''}
                    onChangeText={(value) => setField('password', value)}
                  />
                </>
              ) : null}
              {fields.map((field) => (
                <View key={field.key}>
                  <Text style={styles.label}>{field.label}</Text>
                  <TextInput
                    style={styles.input}
                    placeholder={field.placeholder}
                    placeholderTextColor={COLORS.textMuted}
                    keyboardType={field.keyboardType || 'default'}
                    autoCapitalize={field.autoCapitalize || 'sentences'}
                    value={form[field.key] ?? ''}
                    onChangeText={(value) => setField(field.key, value)}
                  />
                </View>
              ))}
              {editing ? (
                <>
                  <Text style={styles.label}>Status Akun</Text>
                  <SegmentedControl
                    options={[
                      { label: 'Aktif', value: 'aktif' },
                      { label: 'Nonaktif', value: 'nonaktif' },
                    ]}
                    value={form.isActive ? 'aktif' : 'nonaktif'}
                    onChange={(value) => setField('isActive', value === 'aktif')}
                    style={styles.statusSwitch}
                  />
                </>
              ) : null}
              <View style={styles.modalActions}>
                <Button
                  title="Batal"
                  variant="outline"
                  onPress={() => setFormVisible(false)}
                  style={styles.modalAction}
                />
                <Button
                  title="Simpan"
                  onPress={handleSave}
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
  createButton: { marginHorizontal: 20, marginTop: 18 },
  filter: { marginHorizontal: 20, marginTop: 18 },
  countText: { fontSize: 11, color: COLORS.textMuted, marginHorizontal: 22, marginTop: 10 },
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
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: COLORS.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardInfo: { flex: 1, marginHorizontal: 12 },
  cardTitle: { fontSize: 14, fontWeight: 'bold', color: COLORS.textDark },
  cardSubtitle: { fontSize: 11, color: COLORS.textLight, marginTop: 3 },
  detailText: { fontSize: 11, color: COLORS.textMid, marginTop: 12, lineHeight: 16 },
  badgeRow: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 10 },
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
  actionTextDanger: { color: COLORS.danger },
  actionTextSuccess: { color: COLORS.healthy },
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
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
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
  statusSwitch: { marginBottom: 8 },
  modalActions: { flexDirection: 'row', marginTop: 18 },
  modalAction: { flex: 1, marginHorizontal: 4 },
  modalButton: { marginTop: 18 },
});
