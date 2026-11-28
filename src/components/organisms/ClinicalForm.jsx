import { View, Text, TextInput, StyleSheet } from 'react-native';
import { ChevronRight } from 'lucide-react-native';
import { COLORS } from '../../constants/colors';
import SegmentedControl from '../molecules/SegmentedControl';
import SymptomChip from '../molecules/SymptomChip';
import Button from '../atoms/Button';

const SYMPTOMS = [
  { id: 'lelah', label: 'Mudah Lelah' },
  { id: 'pusing', label: 'Pusing / Sakit Kepala' },
  { id: 'mata_berkunang', label: 'Mata Berkunang-kunang' },
  { id: 'pucat', label: 'Wajah / Kulit Pucat' },
  { id: 'sesak_napas', label: 'Sesak Napas' },
];

export default function ClinicalForm({
  value = {},
  onChange,
  onToggleSymptom,
  onSubmit,
  submitLabel = 'Kirim & Analisis Keparahan',
  intro,
  topContent,
  style,
}) {
  const set = (key) => (val) => onChange?.(key, val);
  const symptoms = value.symptoms || [];

  return (
    <View style={style}>
      {topContent}
      {intro ? <Text style={styles.intro}>{intro}</Text> : null}

      <Text style={styles.label}>1. Usia (Tahun)</Text>
      <TextInput
        style={styles.input}
        placeholder="Masukkan usia (contoh: 16)"
        placeholderTextColor={COLORS.textMuted}
        keyboardType="numeric"
        value={value.age}
        onChangeText={set('age')}
      />

      <Text style={styles.label}>2. Keteraturan Siklus Menstruasi</Text>
      <SegmentedControl
        options={['Teratur', 'Tidak Teratur']}
        value={value.menstrualRegularity}
        onChange={set('menstrualRegularity')}
        containerStyle={styles.segmented}
        backgroundColor="#E2E8F0"
      />

      <Text style={styles.label}>3. Durasi Menstruasi (Hari)</Text>
      <TextInput
        style={styles.input}
        placeholder="Masukkan durasi (contoh: 7)"
        placeholderTextColor={COLORS.textMuted}
        keyboardType="numeric"
        value={value.menstrualDuration}
        onChangeText={set('menstrualDuration')}
      />

      <Text style={styles.label}>4. Volume Menstruasi</Text>
      <Text style={styles.subLabel}>Frekuensi Ganti Pembalut per Hari:</Text>
      <TextInput
        style={styles.input}
        placeholder="Masukkan jumlah ganti pembalut (contoh: 3)"
        placeholderTextColor={COLORS.textMuted}
        keyboardType="numeric"
        value={value.padsPerDay}
        onChangeText={set('padsPerDay')}
      />
      <Text style={styles.subLabel}>Persepsi Subjektif Volume:</Text>
      <SegmentedControl
        options={['Sedikit', 'Normal', 'Banyak']}
        value={value.menstrualVolume}
        onChange={set('menstrualVolume')}
        containerStyle={styles.segmented}
        backgroundColor="#E2E8F0"
      />

      <Text style={styles.label}>5. Kepatuhan Konsumsi Tablet Tambah Darah (TTD)</Text>
      <SegmentedControl
        options={['Rutin', 'Kadang-kadang', 'Tidak Pernah']}
        value={value.ttdCompliance}
        onChange={set('ttdCompliance')}
        containerStyle={styles.segmented}
        backgroundColor="#E2E8F0"
      />

      <Text style={styles.label}>6. Konsumsi Makanan Kaya Zat Besi (Daging/Telur/Sayur)</Text>
      <SegmentedControl
        options={['Sering', 'Cukup', 'Jarang/Tidak Pernah']}
        value={value.foodFrequency}
        onChange={set('foodFrequency')}
        containerStyle={styles.segmented}
        backgroundColor="#E2E8F0"
      />

      <Text style={styles.label}>7. Gejala Subjektif (Bisa pilih lebih dari satu)</Text>
      <View style={styles.symptoms}>
        {SYMPTOMS.map((symptom) => (
          <SymptomChip
            key={symptom.id}
            label={symptom.label}
            selected={symptoms.includes(symptom.id)}
            onPress={() => onToggleSymptom?.(symptom.id)}
          />
        ))}
      </View>

      <Button
        title={submitLabel}
        onPress={onSubmit}
        size="md"
        fullWidth
        style={styles.submit}
        iconRight={<ChevronRight size={20} color={COLORS.white} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  intro: {
    fontSize: 13,
    color: COLORS.textMid,
    lineHeight: 18,
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.textDark,
    marginTop: 18,
    marginBottom: 8,
  },
  subLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textMid,
    marginTop: 8,
    marginBottom: 6,
  },
  input: {
    borderWidth: 1.5,
    borderColor: COLORS.borderMid,
    borderRadius: 12,
    height: 48,
    paddingHorizontal: 14,
    backgroundColor: COLORS.white,
    color: COLORS.textDark,
    fontSize: 14,
  },
  segmented: {
    marginBottom: 10,
    marginTop: 4,
  },
  symptoms: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 6,
  },
  submit: {
    marginTop: 32,
  },
});
