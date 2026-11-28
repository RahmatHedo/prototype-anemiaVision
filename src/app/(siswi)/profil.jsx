import { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
  Dimensions,
} from 'react-native';
import { User, LogOut, IdCard, Mail, CalendarDays, Phone, Pencil, LockKeyhole, X, RefreshCw } from 'lucide-react-native';
import { useAuth } from '../_layout';
import { getSiswa, getCurrentUser, updateProfile } from '../../utils/storage';
import { formatTanggal } from '../../utils/format';
import { COLORS } from '../../constants/colors';
import PageHeader from '../../components/organisms/PageHeader';
import Button from '../../components/atoms/Button';
import EmptyState from '../../components/atoms/EmptyState';
import LoadingView from '../../components/atoms/LoadingView';
import Badge from '../../components/atoms/Badge';
import StatRow from '../../components/molecules/StatRow';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const { height } = Dimensions.get('window');

const emptyForm = (profil) => ({
  nama: profil?.nama || '',
  email: profil?.email || '',
  nis: profil?.nis || '',
  tanggalLahir: profil?.tanggalLahir || '',
  noHp: profil?.noHp || '',
});

export default function SiswiProfilScreen() {
  const { user, logout } = useAuth();
  const [profil, setProfil] = useState(null);
  const [akun, setAkun] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [editVisible, setEditVisible] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [form, setForm] = useState(emptyForm(null));
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [saving, setSaving] = useState(false);

  const load = useCallback(async (refresh = false) => {
    if (refresh) setRefreshing(true);
    else setLoading(true);
    try {
      const [siswaData, akunData] = await Promise.all([getSiswa(), getCurrentUser()]);
      setProfil(siswaData?.[0] || null);
      setAkun(akunData || null);
      setError(null);
    } catch (e) {
      setError(e?.message || 'Gagal memuat profil siswi.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openEdit = () => {
    setForm(emptyForm(profil));
    setEditVisible(true);
  };

  const handleSaveData = async () => {
    if (!form.nama.trim() || !EMAIL_PATTERN.test(form.email.trim())) {
      Alert.alert('Data Tidak Lengkap', 'Nama dan email yang valid wajib diisi.');
      return;
    }
    setSaving(true);
    try {
      const updated = await updateProfile({
        nama: form.nama.trim(),
        email: form.email.trim().toLowerCase(),
        nis: form.nis.trim(),
        tanggalLahir: form.tanggalLahir.trim(),
        noHp: form.noHp.trim(),
      });
      setProfil((prev) => ({ ...(prev || {}), ...updated }));
      setAkun((prev) => (prev ? { ...prev, ...updated } : prev));
      setEditVisible(false);
      Alert.alert('Berhasil', 'Data profil diperbarui.');
    } catch (e) {
      Alert.alert('Gagal', e?.message || 'Gagal memperbarui data profil.');
    } finally {
      setSaving(false);
    }
  };

  const handleSavePassword = async () => {
    if (password.length < 6) {
      Alert.alert('Kata Sandi Pendek', 'Kata sandi baru minimal 6 karakter.');
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert('Tidak Cocok', 'Konfirmasi kata sandi harus sama dengan kata sandi baru.');
      return;
    }
    setSaving(true);
    try {
      await updateProfile({ password });
      setPassword('');
      setConfirmPassword('');
      setPasswordVisible(false);
      Alert.alert('Berhasil', 'Kata sandi berhasil diperbarui.');
    } catch (e) {
      Alert.alert('Gagal', e?.message || 'Gagal memperbarui kata sandi.');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    Alert.alert('Keluar Akun', 'Yakin ingin keluar dari akun siswi ini?', [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Keluar',
        style: 'destructive',
        onPress: async () => {
          await logout();
        },
      },
    ]);
  };

  const nama = profil?.nama || akun?.nama || user?.nama || 'Siswi';
  const email = profil?.email || akun?.email || user?.email || '-';

  if (loading) return <LoadingView text="Memuat profil..." />;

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
          icon={<User size={24} color={COLORS.primary} />}
          eyebrow="Portal Siswi"
          title="Profil Siswi"
          subtitle="Kelola data diri dan kata sandi akun Anda."
          right={
            <TouchableOpacity style={styles.refreshButton} onPress={() => load(true)}>
              <RefreshCw size={18} color={COLORS.primary} />
            </TouchableOpacity>
          }
        />

        {error ? (
          <View style={styles.errorCard}>
            <Text style={styles.errorText}>{error}</Text>
            <Button title="Coba Lagi" onPress={() => load(true)} variant="secondary" size="sm" />
          </View>
        ) : null}

        {profil ? (
          <>
            <View style={styles.headerCard}>
              <View style={styles.avatar}>
                <User size={40} color={COLORS.primary} />
              </View>
              <Text style={styles.name}>{nama}</Text>
              <Badge label="Siswi" variant="primary" style={styles.roleTag} />
              <Text style={styles.email}>{email}</Text>
            </View>

            <View style={styles.sectionHead}>
              <Text style={styles.sectionTitle}>Data Diri</Text>
              <Badge label={`NIS ${profil.nis || '-'}`} variant="default" />
            </View>
            <View style={styles.card}>
              <StatRow
                icon={<User size={18} color={COLORS.primary} />}
                iconBg={COLORS.primaryLight}
                label="Nama"
                value={profil.nama || '-'}
                showBorder
              />
              <StatRow
                icon={<Mail size={18} color={COLORS.textLight} />}
                iconBg={COLORS.borderLight}
                label="Email"
                value={profil.email || '-'}
                showBorder
              />
              <StatRow
                icon={<IdCard size={18} color={COLORS.textLight} />}
                iconBg={COLORS.borderLight}
                label="NIS"
                value={profil.nis || '-'}
                showBorder
              />
              <StatRow
                icon={<CalendarDays size={18} color={COLORS.textLight} />}
                iconBg={COLORS.borderLight}
                label="Tanggal lahir"
                value={formatTanggal(profil.tanggalLahir)}
                showBorder
              />
              <StatRow
                icon={<Phone size={18} color={COLORS.textLight} />}
                iconBg={COLORS.borderLight}
                label="No. HP"
                value={profil.noHp || '-'}
              />
            </View>

            <Button
              title="Ubah Data Diri"
              onPress={openEdit}
              variant="secondary"
              icon={<Pencil size={17} color={COLORS.primary} />}
              fullWidth
              style={styles.actionButton}
            />
            <Button
              title="Ubah Kata Sandi"
              onPress={() => setPasswordVisible(true)}
              variant="outline"
              icon={<LockKeyhole size={17} color={COLORS.textMid} />}
              fullWidth
              style={styles.actionButton}
            />
            <Button
              title="Keluar dari Akun"
              onPress={handleLogout}
              variant="dangerOutline"
              icon={<LogOut size={18} color={COLORS.severe} />}
              fullWidth
              style={styles.logoutButton}
            />
          </>
        ) : (
          <EmptyState
            icon={<User size={40} color={COLORS.textMuted} />}
            title="Profil siswi tidak ditemukan"
            message="Tarik layar untuk memuat ulang data profil Anda."
            actionLabel="Muat Ulang"
            onAction={() => load(true)}
          />
        )}
      </ScrollView>

      <Modal
        animationType="slide"
        transparent
        visible={editVisible}
        onRequestClose={() => setEditVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Ubah Data Diri</Text>
              <TouchableOpacity onPress={() => setEditVisible(false)} style={styles.closeButton}>
                <X size={20} color={COLORS.textLight} />
              </TouchableOpacity>
            </View>
            <ScrollView contentContainerStyle={styles.modalScroll}>
              {[
                { key: 'nama', label: 'Nama', placeholder: 'Nama lengkap' },
                { key: 'email', label: 'Email', placeholder: 'nama@sekolah.sch.id', keyboardType: 'email-address' },
                { key: 'nis', label: 'NIS', placeholder: 'Nomor induk siswa' },
                { key: 'tanggalLahir', label: 'Tanggal lahir', placeholder: 'YYYY-MM-DD' },
                { key: 'noHp', label: 'No. HP', placeholder: '08xxxxxxxxxx', keyboardType: 'phone-pad' },
              ].map((field) => (
                <View key={field.key}>
                  <Text style={styles.label}>{field.label}</Text>
                  <TextInput
                    style={styles.input}
                    placeholder={field.placeholder}
                    placeholderTextColor={COLORS.textMuted}
                    keyboardType={field.keyboardType || 'default'}
                    value={form[field.key]}
                    onChangeText={(text) => setForm((prev) => ({ ...prev, [field.key]: text }))}
                  />
                </View>
              ))}
              <Button
                title="Simpan Perubahan"
                onPress={handleSaveData}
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
        visible={passwordVisible}
        onRequestClose={() => setPasswordVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCardSmall}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Ubah Kata Sandi</Text>
              <TouchableOpacity onPress={() => setPasswordVisible(false)} style={styles.closeButton}>
                <X size={20} color={COLORS.textLight} />
              </TouchableOpacity>
            </View>
            <View style={styles.modalScroll}>
              <Text style={styles.hint}>Kata sandi baru minimal 6 karakter dan wajib dikonfirmasi.</Text>
              <Text style={styles.label}>Kata Sandi Baru</Text>
              <TextInput
                style={styles.input}
                placeholder="Minimal 6 karakter"
                placeholderTextColor={COLORS.textMuted}
                secureTextEntry
                value={password}
                onChangeText={setPassword}
              />
              <Text style={styles.label}>Konfirmasi Kata Sandi</Text>
              <TextInput
                style={styles.input}
                placeholder="Ulangi kata sandi baru"
                placeholderTextColor={COLORS.textMuted}
                secureTextEntry
                value={confirmPassword}
                onChangeText={setConfirmPassword}
              />
              <Button
                title="Kirim Permintaan"
                onPress={handleSavePassword}
                fullWidth
                style={styles.modalButton}
              />
            </View>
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
    alignItems: 'center',
    justifyContent: 'center',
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
  errorText: { color: COLORS.danger, fontSize: 12, lineHeight: 18, marginBottom: 10 },
  headerCard: {
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.borderMid,
    borderRadius: 24,
    marginHorizontal: 20,
    marginTop: 24,
    paddingVertical: 28,
  },
  avatar: {
    width: 82,
    height: 82,
    borderRadius: 41,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  name: { fontSize: 20, fontWeight: 'bold', color: COLORS.textDark },
  roleTag: { marginTop: 8 },
  email: { fontSize: 12, color: COLORS.textLight, marginTop: 8 },
  sectionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: 20,
    marginTop: 24,
    marginBottom: 10,
  },
  sectionTitle: { fontSize: 13, fontWeight: '800', color: COLORS.textDark },
  card: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.borderMid,
    borderRadius: 20,
    marginHorizontal: 20,
    paddingHorizontal: 18,
    paddingVertical: 6,
  },
  actionButton: { marginHorizontal: 20, marginTop: 14 },
  logoutButton: { marginHorizontal: 20, marginTop: 20 },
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
  modalCardSmall: {
    backgroundColor: COLORS.white,
    borderRadius: 24,
    margin: 24,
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
  label: { fontSize: 12, fontWeight: '700', color: COLORS.textDark, marginTop: 14, marginBottom: 8 },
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
  hint: { fontSize: 12, color: COLORS.textLight, lineHeight: 18 },
  modalButton: { marginTop: 20 },
});
