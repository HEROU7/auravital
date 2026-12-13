import React, { createContext, useContext, useMemo } from 'react';
import { useColorScheme } from 'react-native';
import { DARK_THEMES, LIGHT_THEME, ThemeColors } from './tokens';
import { DarkVariant, ThemeMode } from '../types/models';

interface ThemeContextValue {
  colors: ThemeColors;
  mode: ThemeMode;
  darkVariant: DarkVariant;
  resolvedDark: boolean;
}

const ThemeContext = createContext<ThemeContextValue>({
  colors: LIGHT_THEME,
  mode: 'system',
  darkVariant: 'midnight',
  resolvedDark: false,
});

export function ThemeProvider({
  mode,
  darkVariant = 'midnight',
  children,
}: {
  mode: ThemeMode;
  darkVariant?: DarkVariant;
  children: React.ReactNode;
}) {
  const systemScheme = useColorScheme();
  const resolvedDark =
    mode === 'dark' || (mode === 'system' && systemScheme === 'dark');

  const value = useMemo<ThemeContextValue>(
    () => ({
      colors: resolvedDark
        ? DARK_THEMES[darkVariant] ?? DARK_THEMES.midnight
        : LIGHT_THEME,
      mode,
      darkVariant,
      resolvedDark,
    }),
    [mode, darkVariant, resolvedDark]
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
