export const colors = {
  primary: '#041627',
  secondary: '#1E40AF',
  secondaryContainer: '#0086ff',
  secondaryFixedDim: '#0086ff',
  surface: '#f7f9fb',
  background: '#f7f9fb',
  onSurface: '#191c1e',
  onSurfaceVariant: '#44474c',
  surfaceContainerLowest: '#ffffff',
  surfaceContainer: '#eceef0',
  outlineVariant: '#c4c6cd',
  tertiaryFixed: '#ffdad5',
  onTertiaryFixed: '#410001',
  onTertiaryContainer: '#f06457',
  error: '#ba1a1a',
  white: '#ffffff',
};

import { Platform } from 'react-native';

export const fonts = {
  headline: Platform.select({ ios: 'Montserrat_700Bold', android: 'Montserrat_700Bold', default: 'Montserrat_700Bold' }) as string,
  body: Platform.select({ ios: 'Inter_400Regular', android: 'Inter_400Regular', default: 'Inter_400Regular' }) as string,
  bodyBold: Platform.select({ ios: 'Inter_600SemiBold', android: 'Inter_600SemiBold', default: 'Inter_600SemiBold' }) as string,
  fallback: Platform.select({ ios: 'System', android: 'Roboto', default: 'Arial' }) as string,
};
