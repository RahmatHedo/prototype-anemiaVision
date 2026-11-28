import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { COLORS } from '../../constants/colors';

export default function FilterButton({ label, active = false, icon, onPress, style }) {
  return (
    <TouchableOpacity
      style={[styles.button, active && styles.buttonActive, style]}
      onPress={onPress}
      activeOpacity={0.85}
    >
      <Text style={[styles.text, active && styles.textActive]}>{label}</Text>
      {icon ? <>{icon}</> : null}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.borderLight,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginRight: 8,
    borderWidth: 1,
    borderColor: COLORS.borderMid,
  },
  buttonActive: {
    backgroundColor: COLORS.primaryLight,
    borderColor: COLORS.primaryBorder,
  },
  text: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textMid,
  },
  textActive: {
    color: COLORS.primary,
  },
});
