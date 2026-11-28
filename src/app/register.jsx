import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from './_layout';
import { User, Mail, Lock, Hash, Phone } from 'lucide-react-native';
import { COLORS } from '../constants/colors';
import AppLogo from '../components/atoms/AppLogo';
import Button from '../components/atoms/Button';

export default function RegisterScreen() {
  const router = useRouter();
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [nis, setNis] = useState('');
  const [noHp, setNoHp] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const handleRegister = async () => {
    setError('');
    if (!name.trim() || !email.trim() || password.length < 6) {
      setError('Nama, email, dan kata sandi minimal 6 karakter wajib diisi.');
      return;
    }
    setIsSaving(true);
    try {
      await register({
        nama: name.trim(),
        nis: nis.trim(),
        noHp: noHp.trim() || undefined,
        email: email.trim(),
        password,
      });
    } catch (e) {
      setError(e.message || 'Pendaftaran gagal.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer} keyboardShouldPersistTaps="handled">
        <View style={styles.brandContainer}>
          <AppLogo size={44} textSize={20} style={{ marginBottom: 8 }} />
          <Text style={styles.subtitle}>Pendaftaran Akun Siswi</Text>
        </View>

        <View style={styles.card}>
          {error ? <Text style={styles.errorText}>{error}</Text> : null}

          <Text style={styles.fieldLabel}>Nama Lengkap</Text>
          <View style={styles.inputContainer}>
            <User size={18} color={COLORS.textMuted} style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="Nama siswi..."
              placeholderTextColor={COLORS.textMuted}
              value={name}
              onChangeText={setName}
            />
          </View>

          <Text style={styles.fieldLabel}>NIS</Text>
          <View style={styles.inputContainer}>
            <Hash size={18} color={COLORS.textMuted} style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="Nomor induk siswa..."
              placeholderTextColor={COLORS.textMuted}
              value={nis}
              onChangeText={setNis}
              keyboardType="numeric"
            />
          </View>

          <Text style={styles.fieldLabel}>No. HP (opsional)</Text>
          <View style={styles.inputContainer}>
            <Phone size={18} color={COLORS.textMuted} style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="08xxxxxxxxxx"
              placeholderTextColor={COLORS.textMuted}
              value={noHp}
              onChangeText={setNoHp}
              keyboardType="phone-pad"
            />
          </View>

          <Text style={styles.fieldLabel}>Email</Text>
          <View style={styles.inputContainer}>
            <Mail size={18} color={COLORS.textMuted} style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="nama@email.com"
              placeholderTextColor={COLORS.textMuted}
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
            />
          </View>

          <Text style={styles.fieldLabel}>Kata Sandi</Text>
          <View style={styles.inputContainer}>
            <Lock size={18} color={COLORS.textMuted} style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="Minimal 6 karakter"
              placeholderTextColor={COLORS.textMuted}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoCapitalize="none"
            />
          </View>

          <Button title="Daftar & Masuk" onPress={handleRegister} fullWidth loading={isSaving} />

          <View style={styles.loginLink}>
            <Button title="Sudah punya akun? Masuk" onPress={() => router.push('/login')} variant="ghost" size="sm" />
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  scrollContainer: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 24, paddingVertical: 40 },
  brandContainer: { alignItems: 'center', marginBottom: 26 },
  subtitle: { fontSize: 13, color: COLORS.textLight, marginTop: 6, textAlign: 'center' },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 28,
    paddingVertical: 28,
    paddingHorizontal: 22,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    elevation: 4,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textMid,
    textTransform: 'uppercase',
    marginBottom: 6,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: COLORS.borderMid,
    borderRadius: 14,
    marginBottom: 16,
    paddingHorizontal: 14,
    backgroundColor: '#F8FAFC',
  },
  inputIcon: { marginRight: 10 },
  input: { flex: 1, height: 48, fontSize: 14, color: COLORS.textDark },
  errorText: { color: COLORS.danger, fontSize: 13, textAlign: 'center', marginBottom: 14 },
  loginLink: { alignItems: 'center', marginTop: 12 },
});
