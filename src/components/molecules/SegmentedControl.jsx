import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { COLORS } from '../../constants/colors';

function normalize(options) {
  return (options || []).map((option) =>
    typeof option === 'string'
      ? { value: option, label: option }
      : { value: option.value ?? option.id, label: option.label ?? option.value }
  );
}

export default function SegmentedControl({
  options = [],
  value,
  onChange,
  style,
  containerStyle,
  buttonStyle,
  textStyle,
  activeColor = COLORS.primary,
  inactiveColor = COLORS.textLight,
  backgroundColor = COLORS.borderLight,
  activeTextColor = COLORS.white,
}) {
  const items = normalize(options);

  return (
    <View style={[styles.container, { backgroundColor }, containerStyle, style]}>
      {items.map((item) => {
        const isActive = value === item.value;
        return (
          <TouchableOpacity
            key={item.value}
            style={[
              styles.button,
              isActive && { backgroundColor: activeColor },
              buttonStyle,
            ]}
            onPress={() => onChange?.(item.value)}
            activeOpacity={0.9}
          >
            <Text
              style={[
                styles.text,
                { color: isActive ? activeTextColor : inactiveColor },
                isActive && styles.textActive,
                textStyle,
              ]}
            >
              {item.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    borderRadius: 12,
    padding: 3,
  },
  button: {
    flex: 1,
    paddingVertical: 9,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 9,
  },
  text: {
    fontSize: 12,
    fontWeight: '600',
  },
  textActive: {
    fontWeight: '700',
  },
});
