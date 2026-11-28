import { Modal, View, Text, ScrollView, TouchableOpacity, StyleSheet, Dimensions, Image } from 'react-native';
import { X, Info } from 'lucide-react-native';
import { COLORS } from '../../constants/colors';
import { getKategoriColor, getKategoriLabel, getRekomendasiMedis } from '../../constants/anemia';
import { formatWaktuLengkap } from '../../utils/format';
import ResultDot from '../atoms/ResultDot';

const { height } = Dimensions.get('window');

export default function ScreeningDetailModal({ visible, item, onClose }) {
  if (!item) return null;

  const kategori = item.kategori || item.result;
  const resultColor = getKategoriColor(kategori);

  return (
    <Modal animationType="slide" transparent visible={visible} onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.content}>
          <View style={styles.header}>
            <Text style={styles.title}>Detail Skrining #{item.id}</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <X size={20} color={COLORS.textLight} />
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={styles.scroll}>
            {item.fotoUrl ? (
              <Image source={{ uri: item.fotoUrl }} style={styles.photo} resizeMode="cover" />
            ) : null}

            <View style={styles.section}>
              <Text style={styles.sectionLabel}>Informasi Skrining</Text>
              <Text style={styles.sectionValue}>
                Jenis: {item.jenis === 'kader' ? 'Skrining Kader' : 'Skrining Mandiri'}
              </Text>
              {item.nomorSesi ? (
                <Text style={styles.sectionValue}>
                  Sesi: {item.nomorSesi} · {item.tahunAjaran}
                </Text>
              ) : null}
              <Text style={styles.sectionValue}>
                Tanggal: {formatWaktuLengkap(item.tanggalSkrining)}
              </Text>
              {item.namaKader ? (
                <Text style={styles.sectionValue}>Kader: {item.namaKader}</Text>
              ) : null}
            </View>

            <View style={[styles.resultCard, { borderColor: resultColor }]}>
              <Text style={styles.resultCardTitle}>Hasil Analisis</Text>
              <View style={styles.badgeRow}>
                <View style={styles.resultRow}>
                  <ResultDot result={kategori} size={10} style={{ marginRight: 8 }} />
                  <Text style={[styles.badgeText, { color: resultColor }]}>
                    {getKategoriLabel(kategori)}
                  </Text>
                </View>
                {item.confidence !== null && item.confidence !== undefined ? (
                  <Text style={styles.confidenceText}>Keyakinan: {item.confidence}%</Text>
                ) : null}
              </View>
            </View>

            {item.kadarHb !== null && item.kadarHb !== undefined ? (
              <View style={styles.section}>
                <Text style={styles.sectionLabel}>Kadar Hb</Text>
                <Text style={[styles.sectionValue, styles.hb]}>{item.kadarHb} g/dL</Text>
              </View>
            ) : null}

            {item.catatan ? (
              <View style={styles.section}>
                <Text style={styles.sectionLabel}>Catatan</Text>
                <Text style={styles.sectionValue}>{item.catatan}</Text>
              </View>
            ) : null}

            <View style={styles.recommendation}>
              <View style={styles.recommendationHeader}>
                <Info size={16} color={COLORS.primary} style={{ marginRight: 6 }} />
                <Text style={styles.recommendationLabel}>Rekomendasi:</Text>
              </View>
              <Text style={styles.recommendationText}>{getRekomendasiMedis(kategori)}</Text>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.4)',
    justifyContent: 'flex-end',
  },
  content: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    maxHeight: height * 0.82,
    paddingTop: 20,
    elevation: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderColor: COLORS.borderLight,
  },
  title: { fontSize: 16, fontWeight: 'bold', color: COLORS.textDark },
  closeBtn: { padding: 4 },
  scroll: { padding: 24, paddingBottom: 40 },
  photo: { width: '100%', height: 200, borderRadius: 16, marginBottom: 18, backgroundColor: COLORS.borderLight },
  section: { marginBottom: 20 },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textLight,
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  sectionValue: { fontSize: 14, color: COLORS.textMid, marginBottom: 6 },
  hb: { fontWeight: 'bold', color: COLORS.primary },
  resultCard: {
    borderWidth: 1.5,
    borderRadius: 16,
    padding: 16,
    backgroundColor: '#F8FAFC',
    marginBottom: 20,
  },
  resultCardTitle: { fontSize: 13, fontWeight: '600', color: COLORS.textLight, marginBottom: 8 },
  badgeRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  resultRow: { flexDirection: 'row', alignItems: 'center' },
  badgeText: { fontSize: 18, fontWeight: 'bold' },
  confidenceText: { fontSize: 12, color: COLORS.textLight, fontWeight: '600' },
  recommendation: {
    backgroundColor: COLORS.primaryLight,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
  },
  recommendationHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  recommendationLabel: { fontSize: 13, fontWeight: 'bold', color: '#0F766E' },
  recommendationText: { fontSize: 13, color: '#115E59', lineHeight: 18 },
});
