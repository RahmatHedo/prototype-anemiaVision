import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '../../constants/colors';
import StatRow from '../molecules/StatRow';
import Button from '../atoms/Button';

export default function StorageStatsCard({
  title,
  stats = [],
  actionLabel,
  onAction,
  actionLoading = false,
  actionDisabled = false,
  children,
  style,
}) {
  return (
    <View style={[styles.card, style]}>
      {title ? <Text style={styles.title}>{title}</Text> : null}
      {stats.map((stat, index) => (
        <StatRow
          key={stat.key || `${stat.label}-${index}`}
          icon={stat.icon}
          label={stat.label}
          value={stat.value}
          valueColor={stat.valueColor}
          iconBg={stat.iconBg}
          showBorder={index !== stats.length - 1 || !!children || !!actionLabel}
          style={stat.style}
        />
      ))}
      {children}
      {actionLabel ? (
        <Button
          title={actionLabel}
          onPress={onAction}
          loading={actionLoading}
          disabled={actionDisabled}
          size="md"
          style={styles.action}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 24,
    marginHorizontal: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.01,
    shadowRadius: 5,
    elevation: 1,
  },
  title: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.textDark,
    marginBottom: 4,
  },
  action: {
    marginTop: 18,
  },
});
