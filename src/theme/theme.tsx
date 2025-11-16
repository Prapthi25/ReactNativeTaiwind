import React, { createContext, useContext, useMemo } from 'react';
import { ColorSchemeName, useColorScheme } from 'react-native';
import { Theme, lightColors, darkColors } from './colors';

type ThemeProviderProps = {
  children: React.ReactNode;
  /**
   * Optional override for color scheme, falls back to system scheme
   */
  colorScheme?: ColorSchemeName;
};

const ThemeContext = createContext<Theme>({
  isDark: false,
  colors: lightColors,
});

export const ThemeProvider = ({ children, colorScheme }: ThemeProviderProps) => {
  const systemScheme = useColorScheme();
  const effectiveScheme = colorScheme ?? systemScheme;
  const theme = useMemo<Theme>(() => {
    const isDark = effectiveScheme === 'dark';
    return {
      isDark,
      colors: isDark ? darkColors : lightColors,
    };
  }, [effectiveScheme]);

  return <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>;
};

export const useTheme = () => useContext(ThemeContext);


