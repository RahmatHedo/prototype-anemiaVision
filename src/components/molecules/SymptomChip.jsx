import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { COLORS } from '../../constants/colors';

export default function SymptomChip({ label, selected = false, onPress, style, textStyle }) {
  return (
    <TouchableOpacity
      style={[
        styles.chip,
        selected && styles.chipActive,
        style,
      ]}
      onPress={onPress}
      activeOpacity={0.85}
    >
      <Text style={[styles.text, selected && styles.textActive, textStyle]}>
        {selected ? '✓ ' : ''}
        {label}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  chip: {
    borderWidth: 1.5,
    borderColor: COLORS.borderMid,
    backgroundColor: COLORS.white,
    borderRadius: 99,
    paddingVertical: 8,
    paddingHorizontal: 14,
    marginRight: 8,
    marginBottom: 8,
  },
  chipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  text: {
    fontSize: 12.5,
    fontWeight: '600',
    color: COLORS.textMid,
  },
  textActive: {
    color: COLORS.white,
  },
});
