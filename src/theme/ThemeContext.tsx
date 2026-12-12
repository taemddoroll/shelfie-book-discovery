import React, {createContext, useCallback, useContext, useEffect, useMemo, useState} from 'react';
import {useColorScheme} from 'react-native';
import {darkColors, lightColors, ColorPalette} from './colors';
import {getItem, setItem, StorageKeys} from '../services/storage';

export type ThemeMode = 'light' | 'dark';

type ThemeContextValue = {
  colors: ColorPalette;
  mode: ThemeMode;
  toggleMode: () => void;
};

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

function isThemeMode(value: unknown): value is ThemeMode {
  return value === 'light' || value === 'dark';
}

export function ThemeProvider({children}: {children: React.ReactNode}) {
  const systemScheme = useColorScheme();
  const [mode, setMode] = useState<ThemeMode>(systemScheme === 'dark' ? 'dark' : 'light');

  // A saved choice always wins; only fall back to the system scheme the
  // very first time the app runs, before anything has been saved.
  useEffect(() => {
    let isMounted = true;
    getItem(StorageKeys.themeMode).then(saved => {
      if (isMounted && isThemeMode(saved)) {
        setMode(saved);
      }
    });
    return () => {
      isMounted = false;
    };
  }, []);

  const toggleMode = useCallback(() => {
    setMode(current => {
      const next: ThemeMode = current === 'dark' ? 'light' : 'dark';
      setItem(StorageKeys.themeMode, next);
      return next;
    });
  }, []);

  const value = useMemo<ThemeContextValue>(
    () => ({
      colors: mode === 'dark' ? darkColors : lightColors,
      mode,
      toggleMode,
    }),
    [mode, toggleMode],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
