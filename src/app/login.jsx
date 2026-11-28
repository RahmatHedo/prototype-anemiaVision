import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from './_layout';
import { Shield, Eye, EyeOff, Lock, Mail } from 'lucide-react-native';
import { COLORS } from '../constants/colors';
import AppLogo from '../components/atoms/AppLogo';
import Button from '../components/atoms/Button';

export default function LoginScreen() {
  const router = useRouter();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const handleLogin = async () => {
    setError('');
    if (!email.trim() || !password) {
      setError('Email dan kata sandi wajib diisi.');
      return;
    }
    setIsLoggingIn(true);
    try {
      await login({ email: email.trim(), password });
    } catch (e) {
      setError(e.message || 'Login gagal. Silakan coba lagi.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer} keyboardShouldPersistTaps="handled">
        <View style={styles.brandContainer}>
          <AppLogo size={48} textSize={22} style={{ marginBottom: 8 }} />
          <Text style={styles.appTagline}>Sistem Skrining & Deteksi Dini Anemia Sekolah</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Selamat Datang</Text>
          <Text style={styles.cardSubtitle}>Masuk menggunakan akun AnemiaVision Anda</Text>

          {error ? <Text style={styles.errorText}>{error}</Text> : null}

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
              placeholder="Masukkan kata sandi..."
              placeholderTextColor={COLORS.textMuted}
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
            />
            <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeIcon}>
              {showPassword ? (
                <EyeOff size={18} color={COLORS.textLight} />
              ) : (
                <Eye size={18} color={COLORS.textLight} />
              )}
            </TouchableOpacity>
          </View>

          <Button
            title="Masuk Sekarang"
            onPress={handleLogin}
            size="md"
            fullWidth
            loading={isLoggingIn}
            icon={<Shield size={20} color={COLORS.white} />}
          />

          <TouchableOpacity onPress={() => router.push('/register')} style={styles.registerLink}>
            <Text style={styles.registerText}>Belum punya akun siswi? Daftar di sini</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Akses diberikan sesuai peran. Kredensial disimpan aman di perangkat.
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 40,
  },
  brandContainer: { alignItems: 'center', marginBottom: 30 },
  appTagline: {
    fontSize: 12.5,
    color: COLORS.textLight,
    marginTop: 6,
    textAlign: 'center',
    fontWeight: '500',
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 28,
    paddingVertical: 32,
    paddingHorizontal: 22,
    shadowColor: COLORS.textDark,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.05,
    shadowRadius: 20,
    elevation: 4,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  cardTitle: { fontSize: 22, fontWeight: 'bold', color: COLORS.textDark, textAlign: 'center' },
  cardSubtitle: {
    fontSize: 13,
    color: COLORS.textLight,
    marginTop: 6,
    marginBottom: 24,
    textAlign: 'center',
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
  eyeIcon: { padding: 8 },
  errorText: {
    color: COLORS.danger,
    fontSize: 13,
    textAlign: 'center',
    marginBottom: 14,
    fontWeight: '500',
  },
  registerLink: { alignItems: 'center', marginTop: 18 },
  registerText: { fontSize: 13, color: COLORS.primary, fontWeight: '600' },
  footer: { alignItems: 'center', marginTop: 28 },
  footerText: { fontSize: 11, color: COLORS.textMuted, textAlign: 'center' },
});
