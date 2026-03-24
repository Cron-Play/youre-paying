import { useColorScheme } from 'react-native';

export const LIGHT_COLORS = {
  background: '#FFF8F0',
  surface: '#FFFFFF',
  surfaceSecondary: '#F5EDE0',
  text: '#1A1208',
  textSecondary: '#7A6652',
  textTertiary: '#B8A898',
  primary: '#F97316',
  primaryMuted: 'rgba(249,115,22,0.10)',
  accent: '#22C55E',
  accentMuted: 'rgba(34,197,94,0.12)',
  warning: '#F59E0B',
  danger: '#EF4444',
  border: 'rgba(249,115,22,0.10)',
  divider: 'rgba(0,0,0,0.05)',
  wheelColors: [
    '#F97316', '#FB923C', '#FDBA74', '#FED7AA',
    '#FEF3C7', '#FDE68A', '#FCD34D', '#FBBF24',
  ] as string[],
};

export const DARK_COLORS = {
  background: '#1A1208',
  surface: '#261C10',
  surfaceSecondary: '#332416',
  text: '#F5EDE0',
  textSecondary: '#B8A898',
  textTertiary: '#7A6652',
  primary: '#F97316',
  primaryMuted: 'rgba(249,115,22,0.15)',
  accent: '#22C55E',
  accentMuted: 'rgba(34,197,94,0.15)',
  warning: '#F59E0B',
  danger: '#EF4444',
  border: 'rgba(249,115,22,0.15)',
  divider: 'rgba(255,255,255,0.06)',
  wheelColors: [
    '#F97316', '#FB923C', '#FDBA74', '#FED7AA',
    '#FEF3C7', '#FDE68A', '#FCD34D', '#FBBF24',
  ] as string[],
};

export type DinnerColors = typeof LIGHT_COLORS;

export function useDinnerColors(): DinnerColors {
  const scheme = useColorScheme();
  return scheme === 'dark' ? DARK_COLORS : LIGHT_COLORS;
}
