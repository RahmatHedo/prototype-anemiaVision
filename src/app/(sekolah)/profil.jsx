import { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Modal,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import {
  User,
  LogOut,
  Mail,
  ShieldCheck,
  LockKeyhole,
  Eye,
  EyeOff,
  X,
} from 'lucide-react-native';
import { useAuth } from '../_layout';
import { getCurrentUser, updateProfile } from '../../utils/storage';
import { COLORS } from '../../constants/colors';
import PageHeader from '../../components/organisms/PageHeader';
import Badge from '../../components/atoms/Badge';
import StatRow from '../../components/molecules/StatRow';
import Button from '../../components/atoms/Button';

export default function SekolahProfilScreen() {
  const { user, logout } = useAuth();
  const [akun, setAkun] = useState(user || null);
  const [passwordModal, setPasswordModal] = useState(false);
  const [passwordBaru, setPasswordBaru] = useState('');
  const [konfirmasi, setKonfirmasi] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const data = await getCurrentUser();
        if (active && data) setAkun(data);
      } catch {
        if (active) setAkun(user || null);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const nama = akun?.nama || user?.nama || 'Sekolah';
  const email = akun?.email || user?.email || '-';
  const roleLabel = akun?.role === 'admin' ? 'Administrator' : 'Pihak Sekolah';

  const openPasswordModal = () => {
    setPasswordBaru('');
    setKonfirmasi('');
    setFormError('');
    setShowPassword(false);
    setPasswordModal(true);
  };

  const handleUbahPassword = async () => {
    if (passwordBaru.length < 6) {
      setFormError('Kata sandi baru minimal 6 karakter.');
      return;
    }
    if (passwordBaru !== konfirmasi) {
      setFormError('Konfirmasi kata sandi tidak cocok.');
      return;
    }

    setSaving(true);
    setFormError('');
    try {
      await updateProfile({ password: passwordBaru });
      setPasswordModal(false);
      setPasswordBaru('');
      setKonfirmasi('');
      Alert.alert('Berhasil', 'Kata sandi akun berhasil diperbarui.');
    } catch (e) {
      setFormError(e.message || 'Gagal memperbarui kata sandi.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      <PageHeader
        icon={<User size={24} color={COLORS.primary} />}
        eyebrow="Akun Sekolah"
        title="Profil"
        subtitle="Kelola informasi akun sekolah dan kata sandi."
      />

      <View style={styles.profileCard}>
        <View style={styles.avatar}>
          <User size={40} color={COLORS.primary} />
        </View>
        <Text style={styles.profileName}>{nama}</Text>
        <Badge label={roleLabel} variant="primary" style={styles.roleBadge} />
        <Text style={styles.profileEmail}>{email}</Text>
      </View>

      <Text style={styles.sectionTitle}>Informasi Akun</Text>
      <View style={styles.card}>
        <StatRow
          icon={<Mail size={18} color={COLORS.primary} />}
          iconBg={COLORS.primaryLight}
          label="Email"
          value={email}
        />
        <StatRow
          icon={<ShieldCheck size={18} color={COLORS.textLight} />}
          iconBg={COLORS.borderLight}
          label="Role"
          value={roleLabel}
          showBorder={false}
        />
      </View>

      <Button
        title="Ubah Kata Sandi"
        onPress={openPasswordModal}
        variant="secondary"
        icon={<LockKeyhole size={18} color={COLORS.primary} />}
        style={styles.action}
      />
      <Button
        title="Keluar dari Akun"
        onPress={logout}
        variant="dangerOutline"
        icon={<LogOut size={18} color={COLORS.severe} />}
        style={styles.action}
      />

      <Modal
        animationType="slide"
        transparent
        visible={passwordModal}
        onRequestClose={() => setPasswordModal(false)}
      >
        <View style={styles.backdrop}>
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.modalWrap}
          >
            <View style={styles.modalCard}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Ubah Kata Sandi</Text>
                <TouchableOpacity
                  onPress={() => setPasswordModal(false)}
                  style={styles.closeBtn}
                >
                  <X size={20} color={COLORS.textLight} />
                </TouchableOpacity>
              </View>

              <View style={styles.field}>
                <Text style={styles.fieldLabel}>Kata Sandi Baru</Text>
                <View style={styles.inputWrap}>
                  <TextInput
                    style={styles.input}
                    value={passwordBaru}
                    onChangeText={setPasswordBaru}
                    secureTextEntry={!showPassword}
                    placeholder="Minimal 6 karakter"
                    placeholderTextColor={COLORS.textMuted}
                    autoCapitalize="none"
                  />
                  <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                    {showPassword ? (
                      <EyeOff size={18} color={COLORS.textLight} />
                    ) : (
                      <Eye size={18} color={COLORS.textLight} />
                    )}
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.field}>
                <Text style={styles.fieldLabel}>Konfirmasi Kata Sandi</Text>
                <View style={styles.inputWrap}>
                  <TextInput
                    style={styles.input}
                    value={konfirmasi}
                    onChangeText={setKonfirmasi}
                    secureTextEntry={!showPassword}
                    placeholder="Ulangi kata sandi baru"
                    placeholderTextColor={COLORS.textMuted}
                    autoCapitalize="none"
                  />
                </View>
              </View>

              {formError ? <Text style={styles.errorText}>{formError}</Text> : null}

              <View style={styles.modalActions}>
                <Button
                  title="Batal"
                  onPress={() => setPasswordModal(false)}
                  variant="ghost"
                  style={styles.modalButton}
                />
                <Button
                  title="Simpan"
                  onPress={handleUbahPassword}
                  loading={saving}
                  style={styles.modalButton}
                />
              </View>
            </View>
          </KeyboardAvoidingView>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  scrollContent: { paddingBottom: 40 },
  profileCard: {
    backgroundColor: COLORS.white,
    borderRadius: 24,
    marginHorizontal: 20,
    marginTop: 24,
    paddingVertical: 30,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.borderMid,
  },
  avatar: {
    width: 82,
    height: 82,
    borderRadius: 41,
    backgroundColor: COLORS.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
    marginBottom: 14,
  },
  profileName: { fontSize: 20, fontWeight: 'bold', color: COLORS.textDark },
  roleBadge: { marginTop: 10 },
  profileEmail: { fontSize: 12, color: COLORS.textLight, marginTop: 10 },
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
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    marginHorizontal: 20,
    paddingHorizontal: 18,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: COLORS.borderMid,
  },
  action: { marginHorizontal: 20, marginTop: 16 },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.4)',
    justifyContent: 'flex-end',
  },
  modalWrap: { width: '100%' },
  modalCard: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 28,
    elevation: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  modalTitle: { fontSize: 17, fontWeight: 'bold', color: COLORS.textDark },
  closeBtn: { padding: 4 },
  field: { marginBottom: 14 },
  fieldLabel: { fontSize: 12, fontWeight: '700', color: COLORS.textLight, marginBottom: 8 },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: COLORS.borderMid,
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 48,
  },
  input: { flex: 1, fontSize: 14, color: COLORS.textDark, marginRight: 8 },
  errorText: { fontSize: 12, color: COLORS.severe, marginBottom: 10 },
  modalActions: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 6, marginHorizontal: -4 },
  modalButton: { flexGrow: 1, flexBasis: 120, minWidth: 120, marginHorizontal: 4, marginBottom: 8 },
});
