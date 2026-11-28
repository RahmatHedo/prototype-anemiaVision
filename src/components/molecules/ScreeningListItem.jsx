import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Eye, ChevronRight } from 'lucide-react-native';
import { COLORS } from '../../constants/colors';
import { getKategoriLabel, getKategoriColor } from '../../constants/anemia';
import { formatWaktuLengkap } from '../../utils/format';
import ResultDot from '../atoms/ResultDot';

export default function ScreeningListItem({ item, onPress, style }) {
  const kategori = item.kategori || item.result;
  return (
    <TouchableOpacity style={[styles.card, style]} onPress={onPress} activeOpacity={0.85}>
      <View style={styles.info}>
        <Text style={styles.header}>
          {item.jenis === 'kader' ? 'Skrining Kader' : 'Skrining Mandiri'}
          {item.nomorSesi ? ` · Sesi ${item.nomorSesi}` : ''}
        </Text>
        <Text style={styles.date}>{formatWaktuLengkap(item.tanggalSkrining)}</Text>
        <View style={styles.metaRow}>
          <ResultDot result={kategori} size={8} style={{ marginRight: 6 }} />
          <Text style={[styles.resultText, { color: getKategoriColor(kategori) }]}>
            {getKategoriLabel(kategori)}
          </Text>
        </View>
      </View>
      <View style={styles.actions}>
        <View style={styles.eyeBtn}>
          <Eye size={18} color={COLORS.primary} />
        </View>
        <ChevronRight size={18} color={COLORS.textMuted} />
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.borderMid,
  },
  info: { flex: 1, paddingRight: 10 },
  header: { fontSize: 13, fontWeight: '700', color: COLORS.textDark },
  date: { fontSize: 11, color: COLORS.textLight, marginTop: 3 },
  metaRow: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
  resultText: { fontSize: 11, fontWeight: '700' },
  actions: { flexDirection: 'row', alignItems: 'center' },
  eyeBtn: {
    backgroundColor: COLORS.primaryLight,
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
});
