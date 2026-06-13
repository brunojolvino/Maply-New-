import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';
import { fonts } from '../constants/theme';

export type ThemeColors = typeof lightColors;

const lightColors = {
  primary: '#041627',
  // Brand primary — definitive royal blue
  secondary: '#0086ff',
  secondaryContainer: '#0086ff',
  onSecondaryContainer: '#FFFFFF',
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
  // Status (semantic) — pill backgrounds + on-text
  successContainer: '#D1FAE5',
  onSuccessContainer: '#065F46',
  warningContainer: '#FEF3C7',
  onWarningContainer: '#92400E',
  // dark-mode helpers
  cardBg: '#ffffff',
  headerBg: '#f7f9fb',
  inputBg: '#ffffff',
  inputBorder: '#E5E7EB',
  shimmer: 'rgba(0,0,0,0.03)',
};

const darkColors: ThemeColors = {
  primary: '#e0e4ea',
  // Brand primary — definitive royal blue (same hex on dark mode too)
  secondary: '#0086ff',
  secondaryContainer: '#0086ff',
  onSecondaryContainer: '#FFFFFF',
  secondaryFixedDim: '#0086ff',
  surface: '#121212',
  background: '#121212',
  onSurface: '#dde0e4',
  onSurfaceVariant: '#a0a4ab',
  surfaceContainerLowest: '#1a1a1a',
  surfaceContainer: '#252525',
  outlineVariant: '#3d3d3d',
  tertiaryFixed: '#3d1410',
  onTertiaryFixed: '#ff8a80',
  onTertiaryContainer: '#ff7b6f',
  error: '#ff6b6b',
  white: '#1e1e1e',
  // Status (semantic) — adjusted for dark surfaces
  successContainer: '#0F3D24',
  onSuccessContainer: '#86EFAC',
  warningContainer: '#3D2F00',
  onWarningContainer: '#FDE68A',
  cardBg: '#1e1e1e',
  headerBg: '#121212',
  inputBg: '#252525',
  inputBorder: '#3d3d3d',
  shimmer: 'rgba(255,255,255,0.03)',
};

type ThemeCtx = {
  isDark: boolean;
  toggleTheme: () => void;
  colors: ThemeColors;
};

const Ctx = createContext<ThemeCtx>({
  isDark: false,
  toggleTheme: () => {},
  colors: lightColors,
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [isDark, setIsDark] = useState(false);
  const toggleTheme = useCallback(() => setIsDark((d) => !d), []);
  const colors = useMemo(() => (isDark ? darkColors : lightColors), [isDark]);
  return <Ctx.Provider value={{ isDark, toggleTheme, colors }}>{children}</Ctx.Provider>;
}

export function useThemeColors(): ThemeColors {
  return useContext(Ctx).colors;
}

export function useTheme() {
  return useContext(Ctx);
}
