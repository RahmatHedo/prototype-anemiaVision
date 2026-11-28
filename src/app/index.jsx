import { View, Text, StyleSheet, SafeAreaView, StatusBar, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { ChevronRight } from 'lucide-react-native';
import { COLORS } from '../constants/colors';
import AppLogo from '../components/atoms/AppLogo';
import Button from '../components/atoms/Button';

export default function WelcomeScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.bg} />

      <View style={styles.bgBlobLeft} />
      <View style={styles.bgBlobRight} />

      <View style={styles.content}>
        <View style={styles.heroSection}>
          <AppLogo size={80} layout="column" inlineText textSize={32} />
        </View>

        <View style={styles.textCard}>
          <Text style={styles.smallHeading}>SISTEM SKRINING KESEHATAN SEKOLAH</Text>
          <Text style={styles.largeHeading}>
            Lindungi Generasi Penerus dari Risiko Anemia
          </Text>
          <Text style={styles.description}>
            Lakukan skrining berkala menggunakan teknologi deteksi dini berbasis AI
            non-invasif untuk memantau kesehatan siswi dengan cepat, akurat, dan aman.
          </Text>
        </View>

        <View style={styles.actionContainer}>
          <Button
            title="Setuju dan Lanjutkan"
            onPress={() => router.push('/login')}
            size="lg"
            style={styles.ctaButton}
            iconRight={
              <View style={styles.ctaIconBadge}>
                <ChevronRight size={18} color={COLORS.primary} strokeWidth={3} />
              </View>
            }
          />

          <Text style={styles.legalNotice}>
            Dengan melanjutkan, Anda menyetujui kebijakan privasi dan pemrosesan data
            skrining di lingkungan sekolah.
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
    justifyContent: 'space-between',
  },
  bgBlobLeft: {
    position: 'absolute',
    top: -100,
    left: -100,
    width: 250,
    height: 250,
    borderRadius: 125,
    backgroundColor: '#E0F2FE',
    opacity: 0.5,
    zIndex: -1,
  },
  bgBlobRight: {
    position: 'absolute',
    bottom: -50,
    right: -50,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: COLORS.primaryBorder,
    opacity: 0.5,
    zIndex: -1,
  },
  content: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: 28,
    paddingVertical: Platform.OS === 'ios' ? 20 : 36,
  },
  heroSection: {
    flex: 1.2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  textCard: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 6,
  },
  smallHeading: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.primary,
    letterSpacing: 2.5,
    textAlign: 'center',
    marginBottom: 16,
    textTransform: 'uppercase',
  },
  largeHeading: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.textDark,
    textAlign: 'center',
    lineHeight: 34,
    marginBottom: 16,
  },
  description: {
    fontSize: 13.5,
    color: COLORS.textLight,
    textAlign: 'center',
    lineHeight: 22,
    fontWeight: '400',
  },
  actionContainer: {
    justifyContent: 'flex-end',
    width: '100%',
    paddingBottom: Platform.OS === 'ios' ? 10 : 20,
  },
  ctaButton: {
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 4,
    marginBottom: 18,
  },
  ctaIconBadge: {
    backgroundColor: COLORS.white,
    width: 26,
    height: 26,
    borderRadius: 13,
    justifyContent: 'center',
    alignItems: 'center',
  },
  legalNotice: {
    fontSize: 10.5,
    color: COLORS.textMuted,
    textAlign: 'center',
    lineHeight: 16,
    paddingHorizontal: 12,
  },
});
