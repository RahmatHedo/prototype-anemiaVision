import { Platform } from 'react-native';

export function getTabBarMetrics(insets = {}) {
  const bottom = insets.bottom || 0;

  return {
    height:
      Platform.OS === 'ios'
        ? bottom > 0
          ? 64 + bottom
          : 76
        : bottom > 0
          ? 64 + bottom
          : 72,
    paddingBottom:
      Platform.OS === 'ios'
        ? bottom > 0
          ? bottom - 4
          : 12
        : bottom > 0
          ? bottom
          : 12,
  };
}
