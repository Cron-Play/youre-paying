import { Stack } from 'expo-router';
import { useDinnerColors } from '@/constants/dinnerColors';

export default function HomeLayout() {
  const COLORS = useDinnerColors();

  return (
    <Stack
      screenOptions={{
        headerTransparent: true,
        headerShadowVisible: false,
        headerLargeTitleShadowVisible: false,
        headerLargeStyle: { backgroundColor: 'transparent' },
        headerBlurEffect: 'none',
        headerLargeTitle: true,
        headerBackButtonDisplayMode: 'minimal',
        headerTintColor: COLORS.primary,
        headerLargeTitleStyle: {
          fontFamily: 'Nunito_800ExtraBold',
          color: COLORS.text,
        },
        headerTitleStyle: {
          fontFamily: 'Nunito_700Bold',
          color: COLORS.text,
        },
      }}
    >
      <Stack.Screen
        name="index"
        options={{
          title: 'Who Pays?',
        }}
      />
    </Stack>
  );
}
