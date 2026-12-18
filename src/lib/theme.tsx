import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createContext,
  use,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { Palettes, type Palette, type ThemeName } from '@/constants/theme';

const THEME_KEY = 'fitness.theme.v1';

type Theme = { name: ThemeName; colors: Palette; setTheme: (name: ThemeName) => void };

const ThemeContext = createContext<Theme>({
  name: 'donker',
  colors: Palettes.donker,
  setTheme: () => {},
});

/** Houdt het gekozen thema bij en bewaart de keuze op het toestel. */
export function AppThemeProvider({ children }: { children: ReactNode }) {
  const [name, setName] = useState<ThemeName>('donker');

  useEffect(() => {
    let cancelled = false;
    AsyncStorage.getItem(THEME_KEY)
      .then((stored) => {
        if (!cancelled && (stored === 'licht' || stored === 'donker')) setName(stored);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const setTheme = useCallback((next: ThemeName) => {
    setName(next);
    AsyncStorage.setItem(THEME_KEY, next).catch(() => {});
  }, []);

  const value = useMemo(() => ({ name, colors: Palettes[name], setTheme }), [name, setTheme]);
  return <ThemeContext value={value}>{children}</ThemeContext>;
}

export const useTheme = () => use(ThemeContext);
export const useColors = () => use(ThemeContext).colors;

/** Stijlen die van het thema afhangen: geef een functie die ze uit de kleuren maakt. */
export function useThemed<T>(make: (colors: Palette) => T): T {
  const colors = useColors();
  return useMemo(() => make(colors), [make, colors]);
}
