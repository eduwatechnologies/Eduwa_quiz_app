import React from 'react';
import { Platform, Pressable, StyleSheet, Text, useColorScheme, View } from 'react-native';
import { useColors } from '@/hooks/useColors';
import { Feather } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { isLiquidGlassAvailable } from 'expo-glass-effect';
import { router, Tabs, usePathname } from 'expo-router';
import { NativeTabs } from 'expo-router/unstable-native-tabs';
import { SymbolView } from 'expo-symbols';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

// IMPORTANT: iOS 26 uses NativeTabs for native tabs with liquid glass support.
// NativeTabs intentionally does NOT use custom design tokens — liquid glass
// is a system-level appearance provided by iOS and cannot be overridden.
// Custom brand colors are applied only on the ClassicTabLayout path (older iOS / Android / web).
function NativeTabLayout() {
  return (
    <View style={styles.layout}>
      <NativeTabs>
        <NativeTabs.Trigger name="index">
          <NativeTabs.Trigger.Icon
            sf={{ default: 'house', selected: 'house.fill' }}
          />
          <NativeTabs.Trigger.Label>Home</NativeTabs.Trigger.Label>
        </NativeTabs.Trigger>
        <NativeTabs.Trigger name="practice">
          <NativeTabs.Trigger.Icon sf={{ default: 'book', selected: 'book.fill' }} />
          <NativeTabs.Trigger.Label>Practice</NativeTabs.Trigger.Label>
        </NativeTabs.Trigger>
        <NativeTabs.Trigger name="results">
          <NativeTabs.Trigger.Icon sf={{ default: 'chart.bar', selected: 'chart.bar.fill' }} />
          <NativeTabs.Trigger.Label>Results</NativeTabs.Trigger.Label>
        </NativeTabs.Trigger>
        <NativeTabs.Trigger name="profile">
          <NativeTabs.Trigger.Icon sf={{ default: 'person', selected: 'person.fill' }} />
          <NativeTabs.Trigger.Label>Profile</NativeTabs.Trigger.Label>
        </NativeTabs.Trigger>
      </NativeTabs>
      <CoachFloatingButton />
    </View>
  );
}

function CoachFloatingButton() {
  const colors = useColors();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.floatingLayer, { bottom: Math.max(insets.bottom, 8) }]}>
      <Pressable
        onPress={() => router.push('/coach')}
        style={({ pressed }) => [
          styles.floatingButton,
          {
            backgroundColor: colors.primary,
            borderColor: colors.background,
            opacity: pressed ? 0.86 : 1,
          },
        ]}
        accessibilityLabel="Open study coach"
        accessibilityRole="button"
      >
        <Feather name="mic" size={25} color={colors.primaryForeground} />
      </Pressable>
      <View style={[styles.floatingLabel, { backgroundColor: colors.background }]}>
        <Text style={[styles.floatingLabelText, { color: colors.primary }]}>Coach</Text>
      </View>
    </View>
  );
}

function CustomTabBar() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const pathname = usePathname();
  const items = [
    { label: 'Home', icon: 'home' as const, route: '/' },
    { label: 'Practice', icon: 'book-open' as const, route: '/practice' },
    { label: 'Results', icon: 'bar-chart-2' as const, route: '/results' },
    { label: 'Profile', icon: 'user' as const, route: '/profile' },
  ] as const;

  return (
    <View
      style={[
        styles.customTabBar,
        {
          backgroundColor: colors.background,
          borderTopColor: colors.border,
          paddingBottom: Math.max(insets.bottom, Platform.OS === 'web' ? 9 : 6),
        },
      ]}
    >
      <Pressable
        onPress={() => router.push('/')}
        style={styles.customTabItem}
        accessibilityLabel="Home"
      >
        <Feather name="home" size={21} color={pathname === '/' ? colors.primary : colors.mutedForeground} />
        <Text style={[styles.customTabLabel, { color: pathname === '/' ? colors.primary : colors.mutedForeground }]}>Home</Text>
      </Pressable>
      <Pressable
        onPress={() => router.push('/practice')}
        style={styles.customTabItem}
        accessibilityLabel="Practice"
      >
        <Feather name="book-open" size={21} color={pathname === '/practice' ? colors.primary : colors.mutedForeground} />
        <Text style={[styles.customTabLabel, { color: pathname === '/practice' ? colors.primary : colors.mutedForeground }]}>Practice</Text>
      </Pressable>
      <Pressable
        onPress={() => router.push('/coach')}
        style={styles.coachTabItem}
        accessibilityLabel="Open study coach"
        accessibilityRole="button"
      >
        <View style={[styles.coachTabButton, { backgroundColor: colors.primary, borderColor: colors.background }]}>
          <Feather name="mic" size={21} color={colors.primaryForeground} />
        </View>
        <Text style={[styles.customTabLabel, { color: colors.primary }]}>Coach</Text>
      </Pressable>
      {items.slice(2).map((item) => {
        const isActive = pathname === item.route;
        return (
          <Pressable
            key={item.route}
            onPress={() => router.push(item.route)}
            style={styles.customTabItem}
            accessibilityLabel={item.label}
          >
            <Feather name={item.icon} size={21} color={isActive ? colors.primary : colors.mutedForeground} />
            <Text style={[styles.customTabLabel, { color: isActive ? colors.primary : colors.mutedForeground }]}>{item.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function ClassicTabLayout() {
  const colors = useColors();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const isIOS = Platform.OS === 'ios';
  const isWeb = Platform.OS === 'web';

  return (
    <View style={styles.layout}>
      <Tabs
        screenOptions={{
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.mutedForeground,
          headerShown: false,
          tabBarStyle: {
            display: 'none',
          },
          tabBarBackground: () =>
            isIOS ? (
              <BlurView
                intensity={100}
                tint={isDark ? 'dark' : 'light'}
                style={StyleSheet.absoluteFill}
              />
            ) : isWeb ? (
              <View
                style={[
                  StyleSheet.absoluteFill,
                  { backgroundColor: colors.background },
                ]}
              />
            ) : null,
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: 'Home',
            tabBarIcon: ({ color }) =>
              isIOS ? (
                <SymbolView name="house" tintColor={color} size={24} />
              ) : (
                <Feather name="home" size={22} color={color} />
              ),
          }}
        />
        <Tabs.Screen
          name="practice"
          options={{
            title: 'Practice',
            tabBarIcon: ({ color }) => isIOS ? <SymbolView name="book" tintColor={color} size={24} /> : <Feather name="book-open" size={21} color={color} />,
          }}
        />
        <Tabs.Screen
          name="results"
          options={{
            title: 'Results',
            tabBarIcon: ({ color }) => isIOS ? <SymbolView name="chart.bar" tintColor={color} size={24} /> : <Feather name="bar-chart-2" size={21} color={color} />,
          }}
        />
        <Tabs.Screen
          name="profile"
          options={{
            title: 'Profile',
            tabBarIcon: ({ color }) => isIOS ? <SymbolView name="person" tintColor={color} size={24} /> : <Feather name="user" size={21} color={color} />,
          }}
        />
      </Tabs>
      <CustomTabBar />
    </View>
  );
}

export default function TabLayout() {
  if (isLiquidGlassAvailable()) {
    return <NativeTabLayout />;
  }
  return <ClassicTabLayout />;
}

const styles = StyleSheet.create({
  layout: { flex: 1 },
  customTabBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    minHeight: 72,
    borderTopWidth: 1,
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-around',
    paddingTop: 10,
  },
  customTabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-start',
    gap: 4,
  },
  coachTabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-start',
    gap: 2,
    marginTop: -3,
  },
  coachTabButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  customTabLabel: {
    fontFamily: 'Inter_500Medium',
    fontSize: 10,
  },
  floatingLayer: {
    position: 'absolute',
    left: '50%',
    marginLeft: -34,
    alignItems: 'center',
    zIndex: 10,
    elevation: 10,
  },
  floatingButton: {
    width: 68,
    height: 68,
    borderRadius: 34,
    borderWidth: 4,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000000',
    shadowOpacity: 0.18,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  floatingLabel: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 7,
    marginTop: 3,
  },
  floatingLabelText: {
    fontFamily: 'Inter_700Bold',
    fontSize: 9,
  },
});
