import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { COLORS } from '../../constants/colors';

export default function LoadingView({
  text,
  subtext,
  size = 'large',
  color = COLORS.primary,
  fullScreen = true,
  style,
  textStyle,
  subtextStyle,
}) {
  return (
    <View style={[fullScreen ? styles.fullScreen : styles.inline, style]}>
      <ActivityIndicator size={size} color={color} />
      {text ? (
        <Text style={[fullScreen ? styles.text : styles.inlineText, textStyle]}>{text}</Text>
      ) : null}
      {subtext ? <Text style={[styles.subtext, subtextStyle]}>{subtext}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  fullScreen: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
    backgroundColor: COLORS.bg,
  },
  inline: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
  },
  text: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.textDark,
    marginTop: 20,
  },
  inlineText: {
    fontSize: 14,
    color: COLORS.textLight,
    marginTop: 12,
  },
  subtext: {
    fontSize: 13,
    color: COLORS.textLight,
    marginTop: 6,
    textAlign: 'center',
  },
});
