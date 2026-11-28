import { View, Text, StyleSheet, Platform, StatusBar } from 'react-native';
import { COLORS } from '../../constants/colors';
import AppLogo from '../atoms/AppLogo';

export default function PageHeader({
  brand = false,
  logoSize = 44,
  icon,
  eyebrow,
  title,
  subtitle,
  right,
  accentColor = COLORS.primary,
  backgroundColor = COLORS.white,
  style,
  compact = false,
}) {
  const paddingTop =
    Platform.OS === 'ios' ? 54 : (StatusBar.currentHeight || 24) + 12;

  if (brand) {
    return (
      <View style={[styles.brandRow, { paddingTop, backgroundColor }, style]}>
        <AppLogo size={logoSize} />
        {right}
      </View>
    );
  }

  return (
    <View
      style={[
        styles.header,
        { paddingTop, backgroundColor, borderBottomWidth: compact ? 0 : 1 },
        style,
      ]}
    >
      {icon || eyebrow || right ? (
        <View style={styles.logoRow}>
          {icon}
          {eyebrow ? (
            <Text style={[styles.eyebrow, { color: accentColor }, icon ? styles.eyebrowSpaced : null]}>
              {eyebrow}
            </Text>
          ) : null}
          {right ? <View style={styles.right}>{right}</View> : null}
        </View>
      ) : null}
      {title ? <Text style={styles.title}>{title}</Text> : null}
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingBottom: 20,
    paddingHorizontal: 20,
    borderBottomColor: COLORS.borderMid,
  },
  brandRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 10,
    paddingHorizontal: 24,
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  eyebrow: {
    fontSize: 14,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  eyebrowSpaced: {
    marginLeft: 6,
  },
  right: {
    flex: 1,
    alignItems: 'flex-end',
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: COLORS.textDark,
  },
  subtitle: {
    fontSize: 13,
    color: COLORS.textLight,
    marginTop: 4,
    lineHeight: 18,
  },
});
