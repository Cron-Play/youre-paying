import React from 'react';
import { Stack } from 'expo-router';
import FloatingTabBar from '@/components/FloatingTabBar';
import { View } from 'react-native';
import { useDinnerColors } from '@/constants/dinnerColors';

const TABS = [
  { name: '(home)', route: '/(tabs)/(home)' as const, icon: 'refresh' as const, label: 'Spin' },
  { name: 'history', route: '/(tabs)/history' as const, icon: 'history' as const, label: 'History' },
] as const;

export default function TabLayout() {
  const COLORS = useDinnerColors();

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.background }}>
      <Stack
        screenOptions={{
          headerShown: false,
          animation: 'none',
        }}
      >
        <Stack.Screen name="(home)" />
        <Stack.Screen name="history" />
      </Stack>
      <FloatingTabBar tabs={TABS} containerWidth={220} />
    </View>
  );
}
