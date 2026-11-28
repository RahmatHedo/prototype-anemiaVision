import { useMemo } from 'react';
import { Tabs } from 'expo-router';
import { View, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS } from '../../constants/colors';
import { getTabBarMetrics } from '../../constants/tabBar';
import { ROLE_TABS } from '../../constants/roleTabs';

const THEMES = {
  dark: {
    activeTint: '#38BDF8',
    barBackground: COLORS.navy,
    borderWidth: 0,
    borderColor: 'transparent',
    floatingBackground: COLORS.navy,
    floatingBorder: COLORS.bg,
    floatingIcon: COLORS.white,
  },
  light: {
    activeTint: COLORS.primary,
    barBackground: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.borderMid,
    floatingBackground: COLORS.primary,
    floatingBorder: COLORS.bg,
    floatingIcon: COLORS.white,
  },
};

export default function RoleTabs({ group }) {
  const config = ROLE_TABS[group] || ROLE_TABS.siswi;
  const theme = THEMES[config.theme] || THEMES.light;
  const insets = useSafeAreaInsets();
  const metrics = getTabBarMetrics(insets);
  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: theme.activeTint,
        tabBarInactiveTintColor: COLORS.textMuted,
        tabBarStyle: [styles.tabBar, metrics],
        tabBarLabelStyle: styles.tabBarLabel,
        headerShown: false,
      }}
    >
      {config.tabs.map((tab) => {
        const Icon = tab.icon;
        return (
          <Tabs.Screen
            key={tab.name}
            name={tab.name}
            options={{
              title: tab.title,
              tabBarIcon: tab.floating
                ? ({ focused }) => (
                    <View style={[styles.floating, focused && styles.floatingFocused]}>
                      <Icon
                        size={tab.iconSize || 26}
                        color={theme.floatingIcon}
                        strokeWidth={2.2}
                      />
                    </View>
                  )
                : ({ color, focused }) => (
                    <Icon size={focused ? 23 : 21} color={color} strokeWidth={focused ? 2.4 : 2} />
                  ),
            }}
          />
        );
      })}
    </Tabs>
  );
}

function createStyles(theme) {
  return StyleSheet.create({
    tabBar: {
      paddingTop: 8,
      backgroundColor: theme.barBackground,
      borderTopWidth: theme.borderWidth,
      borderColor: theme.borderColor,
      shadowColor: theme.borderWidth === 0 ? '#000000' : COLORS.textDark,
      shadowOffset: { width: 0, height: -4 },
      shadowOpacity: theme.borderWidth === 0 ? 0.15 : 0.05,
      shadowRadius: 10,
      elevation: 10,
    },
    tabBarLabel: {
      fontSize: 10,
      fontWeight: '600',
      marginTop: 4,
    },
    floating: {
      position: 'absolute',
      top: -24,
      width: 64,
      height: 64,
      borderRadius: 32,
      backgroundColor: theme.floatingBackground,
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 4,
      borderColor: theme.floatingBorder,
      shadowColor: theme.floatingBackground,
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.25,
      shadowRadius: 8,
      elevation: 8,
    },
    floatingFocused: {
      transform: [{ scale: 1.06 }],
    },
  });
}
