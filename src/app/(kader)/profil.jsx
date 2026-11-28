import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Modal, TouchableOpacity, TextInput, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { User, LogOut, Mail, Phone, LockKeyhole, Pencil, Eye, EyeOff, X } from 'lucide-react-native';
import { useAuth } from '../_layout';
import { getCurrentUser, updateProfile } from '../../utils/storage';
import { COLORS } from '../../constants/colors';
import PageHeader from '../../components/organisms/PageHeader';
import Badge from '../../components/atoms/Badge';
import StatRow from '../../components/molecules/StatRow';
import Button from '../../components/atoms/Button';
import LoadingView from '../../components/atoms/LoadingView';

export default function KaderProfilScreen() {
  const { user, logout } = useAuth();
  const [akun, setAkun] = useState(user || null);
  const [loading, setLoading] = useState(true);
  const [editVisible, setEditVisible] = useState(false);
  const [passVisible, setPassVisible] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ nama: '', email: '', noHp: '' });
  const [passForm, setPassForm] = useState({ password: '', confirm: '' });
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const data = await getCurrentUser();
        if (active) setAkun(data || user || null);
      } catch {
        if (active) setAkun(user || null);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, [user]);

  const nama = akun?.nama || user?.nama || 'Kader';
  const email = akun?.email || user?.email || '-';
  const noHp = akun?.noHp || akun?.nomorHp || user?.noHp || '-';

  const openEdit = () => {
    setForm({ nama: nama === '-' ? '' : nama, email: email === '-' ? '' : email, noHp: noHp === '-' ? '' : noHp });
    setError('');
    setEditVisible(true);
  };

  const saveEdit = async () => {
    if (!form.nama.trim() || !form.email.trim()) {
      setError('Nama dan email wajib diisi.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const updated = await updateProfile({
        nama: form.nama.trim(),
        email: form.email.trim(),
        noHp: form.noHp.trim(),
      });
      setAkun((prev) => ({ ...(prev || {}), ...(updated || {}), nama: form.nama.trim(), email: form.email.trim(), noHp: form.noHp.trim() }));
      setEditVisible(false);
      Alert.alert('Berhasil', 'Data profil diperbarui.');
    } catch (e) {
      setError(e?.message || 'Gagal memperbarui profil.');
    } finally {
      setSaving(false);
    }
  };

  const openPass = () => {
    setPassForm({ password: '', confirm: '' });
    setShowPass(false);
    setError('');
    setPassVisible(true);
  };

  const savePass = async () => {
    if (passForm.password.length < 6) {
      setError('Kata sandi baru minimal 6 karakter.');
      return;
    }
    if (passForm.password !== passForm.confirm) {
      setError('Konfirmasi kata sandi tidak cocok.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await updateProfile({ password: passForm.password });
      setPassVisible(false);
      Alert.alert('Berhasil', 'Kata sandi berhasil diperbarui.');
    } catch (e) {
      setError(e?.message || 'Gagal memperbarui kata sandi.');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    Alert.alert('Keluar Akun', 'Yakin ingin keluar?', [
      { text: 'Batal', style: 'cancel' },
      { text: 'Keluar', style: 'destructive', onPress: async () => { await logout(); } },
    ]);
  };

  if (loading) return <LoadingView text="Memuat profil..." />;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <PageHeader
        icon={<User size={24} color={COLORS.primary} />}
        eyebrow="Akun Kader"
        title="Profil"
        subtitle="Kelola data diri dan kata sandi."
      />

      <View style={styles.profileCard}>
        <View style={styles.avatar}><User size={40} color={COLORS.primary} /></View>
        <Text style={styles.name}>{nama}</Text>
        <Badge label="Kader" variant="primary" style={{ marginTop: 8 }} />
        <Text style={styles.email}>{email}</Text>
      </View>

      <Text style={styles.sectionTitle}>Data Kader</Text>
      <View style={styles.card}>
        <StatRow icon={<User size={18} color={COLORS.primary} />} iconBg={COLORS.primaryLight} label="Nama" value={nama} />
        <StatRow icon={<Mail size={18} color={COLORS.textLight} />} iconBg={COLORS.borderLight} label="Email" value={email} />
        <StatRow icon={<Phone size={18} color={COLORS.textLight} />} iconBg={COLORS.borderLight} label="No. HP" value={noHp} showBorder={false} />
      </View>

      <Button title="Ubah Data Diri" onPress={openEdit} variant="secondary" icon={<Pencil size={17} color={COLORS.primary} />} fullWidth style={styles.action} />
      <Button title="Ubah Kata Sandi" onPress={openPass} variant="outline" icon={<LockKeyhole size={17} color={COLORS.textMid} />} fullWidth style={styles.action} />
      <Button title="Keluar dari Akun" onPress={handleLogout} variant="dangerOutline" icon={<LogOut size={18} color={COLORS.severe} />} fullWidth style={styles.logout} />

      <Modal animationType="slide" transparent visible={editVisible} onRequestClose={() => setEditVisible(false)}>
        <View style={styles.backdrop}>
          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ width: '100%' }}>
            <View style={styles.modalCard}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Ubah Data Diri</Text>
                <TouchableOpacity onPress={() => setEditVisible(false)}><X size={20} color={COLORS.textLight} /></TouchableOpacity>
              </View>
              <View style={styles.modalBody}>
                <Text style={styles.label}>Nama</Text>
                <TextInput style={styles.input} value={form.nama} onChangeText={(v) => setForm((p) => ({ ...p, nama: v }))} placeholder="Nama lengkap" placeholderTextColor={COLORS.textMuted} />
                <Text style={styles.label}>Email</Text>
                <TextInput style={styles.input} value={form.email} onChangeText={(v) => setForm((p) => ({ ...p, email: v }))} placeholder="Email" placeholderTextColor={COLORS.textMuted} keyboardType="email-address" autoCapitalize="none" />
                <Text style={styles.label}>No. HP</Text>
                <TextInput style={styles.input} value={form.noHp} onChangeText={(v) => setForm((p) => ({ ...p, noHp: v }))} placeholder="08xxxxxxxxxx" placeholderTextColor={COLORS.textMuted} keyboardType="phone-pad" />
                {error ? <Text style={styles.error}>{error}</Text> : null}
                <Button title="Simpan" onPress={saveEdit} loading={saving} fullWidth style={{ marginTop: 18 }} />
              </View>
            </View>
          </KeyboardAvoidingView>
        </View>
      </Modal>

      <Modal animationType="fade" transparent visible={passVisible} onRequestClose={() => setPassVisible(false)}>
        <View style={styles.backdropCenter}>
          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ width: '100%' }}>
            <View style={styles.modalCardSmall}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Ubah Kata Sandi</Text>
                <TouchableOpacity onPress={() => setPassVisible(false)}><X size={20} color={COLORS.textLight} /></TouchableOpacity>
              </View>
              <View style={styles.modalBody}>
                <Text style={styles.label}>Kata Sandi Baru</Text>
                <View style={styles.inputWrap}>
                  <TextInput style={styles.inputInner} value={passForm.password} onChangeText={(v) => setPassForm((p) => ({ ...p, password: v }))} secureTextEntry={!showPass} placeholder="Minimal 6 karakter" placeholderTextColor={COLORS.textMuted} autoCapitalize="none" />
                  <TouchableOpacity onPress={() => setShowPass(!showPass)}>{showPass ? <EyeOff size={18} color={COLORS.textLight} /> : <Eye size={18} color={COLORS.textLight} />}</TouchableOpacity>
                </View>
                <Text style={styles.label}>Konfirmasi Kata Sandi</Text>
                <View style={styles.inputWrap}>
                  <TextInput style={styles.inputInner} value={passForm.confirm} onChangeText={(v) => setPassForm((p) => ({ ...p, confirm: v }))} secureTextEntry={!showPass} placeholder="Ulangi kata sandi" placeholderTextColor={COLORS.textMuted} autoCapitalize="none" />
                </View>
                {error ? <Text style={styles.error}>{error}</Text> : null}
                <Button title="Simpan" onPress={savePass} loading={saving} fullWidth style={{ marginTop: 18 }} />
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
  content: { paddingBottom: 40 },
  profileCard: { backgroundColor: COLORS.white, borderRadius: 24, marginHorizontal: 20, marginTop: 24, paddingVertical: 30, alignItems: 'center', borderWidth: 1, borderColor: COLORS.borderMid },
  avatar: { width: 82, height: 82, borderRadius: 41, backgroundColor: COLORS.primaryLight, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: COLORS.primaryBorder, marginBottom: 14 },
  name: { fontSize: 20, fontWeight: 'bold', color: COLORS.textDark },
  email: { fontSize: 12, color: COLORS.textLight, marginTop: 10 },
  sectionTitle: { fontSize: 13, fontWeight: '700', color: COLORS.textLight, textTransform: 'uppercase', letterSpacing: 0.5, marginLeft: 24, marginTop: 24, marginBottom: 10 },
  card: { backgroundColor: COLORS.white, borderRadius: 20, marginHorizontal: 20, paddingHorizontal: 18, paddingVertical: 4, borderWidth: 1, borderColor: COLORS.borderMid },
  action: { marginHorizontal: 20, marginTop: 14 },
  logout: { marginHorizontal: 20, marginTop: 20 },
  backdrop: { flex: 1, backgroundColor: 'rgba(15,23,42,0.4)', justifyContent: 'flex-end' },
  backdropCenter: { flex: 1, backgroundColor: 'rgba(15,23,42,0.4)', justifyContent: 'center', padding: 20 },
  modalCard: { backgroundColor: COLORS.white, borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingBottom: 28 },
  modalCardSmall: { backgroundColor: COLORS.white, borderRadius: 24, paddingBottom: 24 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 18, borderBottomWidth: 1, borderColor: COLORS.borderLight },
  modalTitle: { fontSize: 16, fontWeight: 'bold', color: COLORS.textDark },
  modalBody: { paddingHorizontal: 20, paddingTop: 8 },
  label: { fontSize: 12, fontWeight: '700', color: COLORS.textDark, marginTop: 14, marginBottom: 8 },
  input: { minHeight: 46, borderWidth: 1.5, borderColor: COLORS.borderMid, borderRadius: 12, paddingHorizontal: 14, backgroundColor: COLORS.white, color: COLORS.textDark, fontSize: 14 },
  inputWrap: { flexDirection: 'row', alignItems: 'center', borderWidth: 1.5, borderColor: COLORS.borderMid, borderRadius: 12, paddingHorizontal: 14, height: 48, backgroundColor: COLORS.white },
  inputInner: { flex: 1, fontSize: 14, color: COLORS.textDark, marginRight: 8 },
  error: { fontSize: 12, color: COLORS.severe, marginTop: 10 },
});
