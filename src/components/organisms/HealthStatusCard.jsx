import { View, Text, StyleSheet } from 'react-native';
import { Activity } from 'lucide-react-native';
import { COLORS } from '../../constants/colors';
import {
  getRecommendation,
  getResultBannerColor,
  getResultTextColor,
} from '../../constants/anemia';
import SyncBadge from '../molecules/SyncBadge';
import Button from '../atoms/Button';

export default function HealthStatusCard({ latestCheck, onStartCheck, style }) {
  return (
    <View style={[styles.card, style]}>
      {latestCheck ? (
        <SyncBadge
          status={latestCheck.syncStatus}
          style={styles.syncBadge}
        />
      ) : null}

      <Text style={styles.title}>Status Kesehatan</Text>
      <Text style={styles.subtitle}>Skrining Siswi Terakhir</Text>

      {latestCheck ? (
        <View style={{ marginTop: 12 }}>
          <View
            style={[
              styles.banner,
              { backgroundColor: getResultBannerColor(latestCheck.result) },
            ]}
          >
            <Activity
              size={16}
              color={getResultTextColor(latestCheck.result)}
              style={{ marginRight: 8 }}
            />
            <Text
              style={[
                styles.bannerText,
                { color: getResultTextColor(latestCheck.result) },
              ]}
            >
              Diagnosis AI: Anemia{' '}
              {latestCheck.result === 'No Anemia' ? 'Negatif (Sehat)' : latestCheck.result}
            </Text>
          </View>

          <View style={styles.meta}>
            <Text style={styles.metaText}>
              ID Siswi: <Text style={styles.bold}>{latestCheck.studentId || latestCheck.id}</Text>
            </Text>
            <Text style={styles.metaText}>
              Waktu Periksa:{' '}
              <Text style={styles.bold}>
                {latestCheck.date} | {latestCheck.time}
              </Text>
            </Text>
            <Text style={styles.metaText}>
              Tingkat Keyakinan: <Text style={styles.bold}>{latestCheck.confidence}%</Text>
            </Text>
          </View>

          <View style={styles.recommendation}>
            <Text style={styles.recommendationText}>
              {getRecommendation(latestCheck.result)}
            </Text>
          </View>
        </View>
      ) : (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>Belum ada skrining siswi.</Text>
          <Button title="Mulai Cek Sekarang" onPress={onStartCheck} size="sm" />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 24,
    marginHorizontal: 24,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
    position: 'relative',
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  syncBadge: {
    position: 'absolute',
    top: 16,
    right: 16,
    zIndex: 2,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: COLORS.textDark,
    width: '60%',
    lineHeight: 28,
  },
  subtitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.textDark,
    lineHeight: 26,
    marginBottom: 16,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
    marginBottom: 16,
  },
  bannerText: {
    fontSize: 13.5,
    fontWeight: '700',
    flex: 1,
  },
  meta: {
    marginBottom: 14,
  },
  metaText: {
    fontSize: 13,
    color: COLORS.textMid,
    marginBottom: 4,
  },
  bold: {
    fontWeight: 'bold',
  },
  recommendation: {
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.borderMid,
  },
  recommendationText: {
    fontSize: 12,
    color: COLORS.textMid,
    lineHeight: 18,
  },
  empty: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  emptyText: {
    fontSize: 13.5,
    color: COLORS.textLight,
    marginBottom: 12,
  },
});
