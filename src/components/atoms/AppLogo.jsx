import { View, Text, StyleSheet } from 'react-native';
import { Eye, Droplet, Search } from 'lucide-react-native';
import { COLORS } from '../../constants/colors';

export default function AppLogo({
  size = 44,
  layout = 'row',
  showText = true,
  inlineText = false,
  textSize,
  textColor = COLORS.textDark,
  style,
  textStyle,
}) {
  const eye = Math.round(size * 0.9);
  const drop = Math.round(size * 0.425);
  const search = Math.round(size * 0.325);
  const edge = Math.round(size * 0.05);
  const dropOffset = Math.round(size * 0.275);
  const fontSize = textSize || Math.round(size * 0.42);

  const graphic = (
    <View style={{ width: size, height: size, position: 'relative' }}>
      <Eye size={eye} color={COLORS.sky} style={{ position: 'absolute', top: edge, left: edge }} />
      <Droplet
        size={drop}
        color={COLORS.severe}
        fill={COLORS.severe}
        style={{ position: 'absolute', top: dropOffset, left: dropOffset }}
      />
      <Search
        size={search}
        color={COLORS.navy}
        strokeWidth={2.5}
        style={{ position: 'absolute', bottom: edge, right: edge }}
      />
    </View>
  );

  if (!showText) {
    return <View style={style}>{graphic}</View>;
  }

  const text = (
    <View style={inlineText ? styles.textInline : styles.textStack}>
      <Text
        style={[
          styles.logoText,
          { fontSize, lineHeight: Math.round(fontSize * 1.05), color: textColor },
          textStyle,
        ]}
      >
        Anemia
      </Text>
      <Text
        style={[
          styles.logoText,
          { fontSize, lineHeight: Math.round(fontSize * 1.05), color: textColor },
          textStyle,
        ]}
      >
        Vision
      </Text>
    </View>
  );

  if (layout === 'column') {
    return (
      <View style={[{ alignItems: 'center' }, style]}>
        {graphic}
        <View style={{ marginTop: 8 }}>{text}</View>
      </View>
    );
  }

  return (
    <View style={[{ flexDirection: 'row', alignItems: 'center' }, style]}>
      {graphic}
      <View style={{ marginLeft: 8 }}>{text}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  logoText: {
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  textStack: {
    justifyContent: 'center',
  },
  textInline: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
