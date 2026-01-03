import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, TYPOGRAPHY } from '../constants/theme';

interface TabBarProps {
  state: any;
  descriptors: any;
  navigation: any;
}

const TABS = [
  {
    name: 'index',
    label: 'Home',
    icon: 'home',
    activeIcon: 'home',
  },
  {
    name: 'checkin',
    label: 'Check-In',
    icon: 'add-circle-outline',
    activeIcon: 'add-circle',
  },
  {
    name: 'community',
    label: 'Community',
    icon: 'people-outline',
    activeIcon: 'people',
  },
  {
    name: 'profile',
    label: 'Profile',
    icon: 'person-outline',
    activeIcon: 'person',
  },
];

export default function TabBar({ state, descriptors, navigation }: TabBarProps) {
  return (
    <View style={styles.container}>
      <View style={styles.tabBar}>
        {state.routes.map((route: any, index: number) => {
          const isFocused = state.index === index;
          const tab = TABS.find((t) => t.name === route.name);

          if (!tab) return null;

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });

            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          return (
            <Pressable
              key={route.key}
              style={styles.tab}
              onPress={onPress}
            >
              <View style={[styles.iconContainer, isFocused && styles.iconContainerActive]}>
                <Ionicons
                  name={isFocused ? (tab.activeIcon as any) : (tab.icon as any)}
                  size={24}
                  color={isFocused ? COLORS.white : COLORS.text.secondary}
                />
              </View>
              <Text style={[styles.label, isFocused && styles.labelActive]}>
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'transparent',
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.lg,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderRadius: 28,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.xs,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 12,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: SPACING.sm,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  iconContainerActive: {
    backgroundColor: COLORS.teal,
  },
  label: {
    ...TYPOGRAPHY.tiny,
    color: COLORS.text.secondary,
    fontWeight: '500',
  },
  labelActive: {
    color: COLORS.teal,
    fontWeight: '600',
  },
});
