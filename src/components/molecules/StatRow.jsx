import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '../../constants/colors';

export default function StatRow({
  icon,
  label,
  value,
  valueColor,
  iconBg,
  iconColor,
  style,
  showBorder = true,
  right,
  labelStyle,
}) {
  return (
    <View style={[styles.row, showBorder && styles.border, style]}>
      <View style={styles.left}>
        {icon ? (
          <View style={[styles.iconBg, { backgroundColor: iconBg || COLORS.borderLight }]}>
            {icon}
          </View>
        ) : null}
        <Text style={[styles.label, icon ? { marginLeft: 12 } : null, labelStyle]}>{label}</Text>
      </View>
      {right || (
        <Text style={[styles.value, valueColor ? { color: valueColor } : null]}>{value}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  border: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconBg: {
    width: 34,
    height: 34,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  label: {
    flex: 1,
    fontSize: 13.5,
    color: COLORS.textMid,
    fontWeight: '600',
  },
  value: {
    fontSize: 13.5,
    fontWeight: 'bold',
    color: COLORS.textDark,
  },
});
