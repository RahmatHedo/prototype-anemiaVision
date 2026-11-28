import { TouchableOpacity, View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { COLORS } from '../../constants/colors';

const VARIANTS = {
  primary: { background: COLORS.primary, text: COLORS.white, border: COLORS.primary },
  secondary: {
    background: COLORS.primaryLight,
    text: COLORS.primary,
    border: COLORS.primaryBorder,
  },
  danger: { background: COLORS.severe, text: COLORS.white, border: COLORS.severe },
  dangerOutline: {
    background: COLORS.dangerBg,
    text: COLORS.danger,
    border: COLORS.dangerBorder,
  },
  success: { background: COLORS.healthy, text: COLORS.white, border: COLORS.healthy },
  ghost: { background: 'transparent', text: COLORS.textMid, border: 'transparent' },
  outline: { background: COLORS.white, text: COLORS.textMid, border: COLORS.borderMid },
};

const SIZES = {
  sm: { height: 38, radius: 10, fontSize: 12, padding: 12 },
  md: { height: 48, radius: 14, fontSize: 14, padding: 16 },
  lg: { height: 56, radius: 16, fontSize: 16, padding: 20 },
};

export default function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  icon,
  iconRight,
  disabled = false,
  loading = false,
  fullWidth = false,
  style,
  textStyle,
  activeOpacity = 0.85,
}) {
  const colors = VARIANTS[variant] || VARIANTS.primary;
  const dims = SIZES[size] || SIZES.md;
  const isDisabled = disabled || loading;

  return (
    <TouchableOpacity
      onPress={isDisabled ? undefined : onPress}
      activeOpacity={activeOpacity}
      disabled={isDisabled}
      style={[
        styles.base,
        {
          backgroundColor: colors.background,
          borderColor: colors.border,
          borderWidth: variant === 'ghost' ? 0 : 1,
          minHeight: dims.height,
          borderRadius: dims.radius,
          paddingHorizontal: dims.padding,
          paddingVertical: 8,
          opacity: isDisabled ? 0.55 : 1,
        },
        fullWidth && styles.fullWidth,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={colors.text} />
      ) : (
        <>
          {icon ? <View style={styles.icon}>{icon}</View> : null}
          <Text
            numberOfLines={2}
            adjustsFontSizeToFit
            minimumFontScale={0.85}
            style={[
              styles.text,
              { color: colors.text, fontSize: dims.fontSize },
              icon ? { marginLeft: 8 } : null,
              iconRight ? { marginRight: 8 } : null,
              textStyle,
            ]}
          >
            {title}
          </Text>
          {iconRight ? <View style={styles.icon}>{iconRight}</View> : null}
        </>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    maxWidth: '100%',
  },
  fullWidth: {
    alignSelf: 'stretch',
  },
  icon: {
    flexShrink: 0,
  },
  text: {
    fontWeight: '700',
    flexShrink: 1,
    minWidth: 0,
    textAlign: 'center',
  },
});
