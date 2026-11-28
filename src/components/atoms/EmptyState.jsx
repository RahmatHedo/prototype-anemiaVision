import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '../../constants/colors';
import Button from './Button';

export default function EmptyState({
  icon,
  title,
  message,
  actionLabel,
  onAction,
  style,
  compact = false,
}) {
  return (
    <View style={[styles.container, compact && styles.compact, style]}>
      {icon ? <View style={styles.icon}>{icon}</View> : null}
      {title ? <Text style={styles.title}>{title}</Text> : null}
      {message ? <Text style={styles.message}>{message}</Text> : null}
      {actionLabel && onAction ? (
        <Button
          title={actionLabel}
          onPress={onAction}
          size="sm"
          style={styles.action}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: 32,
  },
  compact: {
    paddingVertical: 24,
  },
  icon: {
    marginBottom: 12,
  },
  title: {
    fontSize: 15,
    fontWeight: 'bold',
    color: COLORS.textDark,
    textAlign: 'center',
  },
  message: {
    fontSize: 12,
    color: COLORS.textLight,
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 18,
  },
  action: {
    marginTop: 16,
  },
});
