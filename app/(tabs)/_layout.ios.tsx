import React from 'react';
// @ts-expect-error - unstable API
import { NativeTabs, Icon, Label } from 'expo-router/unstable-native-tabs';
import { useDinnerColors } from '@/constants/dinnerColors';

export default function TabLayout() {
  const COLORS = useDinnerColors();

  return (
    <NativeTabs
      screenOptions={{
        tabBarActiveTintColor: COLORS.primary,
      }}
    >
      <NativeTabs.Trigger name="(home)">
        <Icon sf="arrow.clockwise" />
        <Label>Spin</Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="history">
        <Icon sf="clock" />
        <Label>History</Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
