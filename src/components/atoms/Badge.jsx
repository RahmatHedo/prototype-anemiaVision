import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '../../constants/colors';

const VARIANTS = {
  default: { bg: COLORS.borderLight, text: COLORS.textMid },
  primary: { bg: COLORS.primaryLight, text: COLORS.primary },
  synced: { bg: '#DCFCE7', text: '#15803D' },
  pending: { bg: '#FEF3C7', text: '#D97706' },
  critical: { bg: COLORS.dangerBg, text: COLORS.danger },
  danger: { bg: COLORS.dangerBg, text: COLORS.danger },
  healthy: { bg: '#ECFDF5', text: COLORS.healthy },
  mild: { bg: '#FEF3C7', text: '#D97706' },
  moderate: { bg: '#FFEDD5', text: '#EA580C' },
  severe: { bg: COLORS.dangerBg, text: COLORS.severe },
};

export default function Badge({
  label,
  variant = 'default',
  icon,
  style,
  textStyle,
  backgroundColor,
  color,
}) {
  const preset = VARIANTS[variant] || VARIANTS.default;

  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: backgroundColor || preset.bg },
        style,
      ]}
    >
      {icon ? <View style={styles.icon}>{icon}</View> : null}
      <Text style={[styles.text, { color: color || preset.text }, textStyle]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  icon: {
    marginRight: 4,
  },
  text: {
    fontSize: 10,
    fontWeight: '700',
  },
});
