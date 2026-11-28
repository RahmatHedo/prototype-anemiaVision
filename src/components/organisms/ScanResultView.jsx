import { ScrollView, View, Text, StyleSheet } from 'react-native';
import { CheckCircle, ShieldAlert, HelpCircle, RefreshCw } from 'lucide-react-native';
import { COLORS } from '../../constants/colors';
import { getResultColor, getSeverityLabel } from '../../constants/anemia';
import Button from '../atoms/Button';

export default function ScanResultView({
  finalResult,
  cnnResult,
  age,
  onSave,
  onRetry,
  saveLabel = 'Simpan Skrining',
  ageLabel = 'Usia Anda',
  warningActionLabel,
  onWarningAction,
  style,
}) {
  if (!finalResult) return null;

  const isHealthy = finalResult.result === 'normal';
  const resultColor = getResultColor(finalResult.result);

  return (
    <ScrollView
      style={[styles.container, style]}
      contentContainerStyle={styles.content}
    >
      <Text style={styles.mainTitle}>Hasil Analisis Kesehatan</Text>

      <View style={styles.badgeCenter}>
        {isHealthy ? (
          <View style={[styles.badgeCircle, { backgroundColor: '#ECFDF5' }]}>
            <CheckCircle size={60} color={COLORS.healthy} />
          </View>
        ) : (
          <View style={[styles.badgeCircle, { backgroundColor: COLORS.dangerBg }]}>
            <ShieldAlert size={60} color={resultColor} />
          </View>
        )}

        <Text style={styles.stateLabel}>Diagnosis Akhir:</Text>
        <Text style={[styles.stateValue, { color: resultColor }]}>
          {getSeverityLabel(finalResult.result)}
        </Text>
        <Text style={styles.confidence}>
          Tingkat Keyakinan Model: {finalResult.confidence}%
        </Text>
      </View>

      <View style={styles.detailsCard}>
        <Text style={styles.detailsHeader}>Ringkasan Skrining</Text>
        <View style={styles.detailRow}>
          <Text style={styles.detailName}>Hasil Konjungtiva (CNN)</Text>
          <Text style={styles.detailValue}>
            {cnnResult?.isAnemic ? '🔴 Terindikasi Anemia' : '🟢 Sehat'}
          </Text>
        </View>
        {cnnResult?.isAnemic ? (
          <>
            <View style={styles.detailRow}>
              <Text style={styles.detailName}>{ageLabel}</Text>
              <Text style={styles.detailValue}>{age} Tahun</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailName}>Skor Risiko MLP</Text>
              <Text style={styles.detailValue}>{finalResult.riskScore} poin</Text>
            </View>
          </>
        ) : null}
      </View>

      <View style={[styles.recommendation, { borderColor: resultColor }]}>
        <View style={styles.recommendationHeader}>
          <HelpCircle size={18} color={COLORS.primary} style={{ marginRight: 6 }} />
          <Text style={styles.recommendationTitle}>Rekomendasi Tindakan</Text>
        </View>
        <Text style={styles.recommendationText}>{finalResult.recommendation}</Text>
      </View>

      <View style={styles.actions}>
        <Button title={saveLabel} onPress={onSave} fullWidth size="lg" />
        {warningActionLabel && onWarningAction ? (
          <Button
            title={warningActionLabel}
            onPress={onWarningAction}
            variant="danger"
            fullWidth
            size="lg"
            style={styles.warning}
          />
        ) : null}
        <Button
          title="Skrining Ulang"
          onPress={onRetry}
          variant="ghost"
          fullWidth
          style={styles.retry}
          icon={<RefreshCw size={16} color={COLORS.textLight} />}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  content: {
    padding: 24,
    paddingBottom: 50,
  },
  mainTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: COLORS.textDark,
    marginTop: 36,
    textAlign: 'center',
  },
  badgeCenter: {
    alignItems: 'center',
    marginVertical: 24,
  },
  badgeCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 4,
  },
  stateLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textLight,
    textTransform: 'uppercase',
  },
  stateValue: {
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 4,
  },
  confidence: {
    fontSize: 12,
    color: COLORS.textLight,
    marginTop: 6,
    fontWeight: '600',
  },
  detailsCard: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.borderMid,
    marginBottom: 16,
  },
  detailsHeader: {
    fontSize: 13,
    fontWeight: '700',
    color: '#334155',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  detailName: {
    fontSize: 13,
    color: COLORS.textLight,
  },
  detailValue: {
    fontSize: 13,
    fontWeight: 'bold',
    color: COLORS.textDark,
  },
  recommendation: {
    backgroundColor: COLORS.primaryLight,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1.5,
    marginBottom: 32,
  },
  recommendationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  recommendationTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F766E',
    textTransform: 'uppercase',
  },
  recommendationText: {
    fontSize: 13,
    color: '#115E59',
    lineHeight: 19,
  },
  actions: {
    alignItems: 'center',
  },
  rowButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -4,
  },
  halfButton: {
    flexGrow: 1,
    flexBasis: 140,
    minWidth: 140,
    marginHorizontal: 4,
    marginBottom: 8,
  },
  warning: {
    marginTop: 8,
  },
  retry: {
    marginTop: 8,
  },
});
