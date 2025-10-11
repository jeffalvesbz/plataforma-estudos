import { useEffect, useState } from 'react';

import { useAuthStore } from '../store/useAuthStore';

const THEME_KEY = 'estudodev-theme';

export const useTheme = () => {
  const profile = useAuthStore((state) => state.profile);
  const [theme, setTheme] = useState<'light' | 'dark' | 'system'>(() => {
    const stored = localStorage.getItem(THEME_KEY) as 'light' | 'dark' | 'system' | null;
    return stored ?? 'system';
  });

  useEffect(() => {
    if (profile?.theme) {
      setTheme(profile.theme);
    }
  }, [profile?.theme]);

  useEffect(() => {
    const root = document.documentElement;
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const shouldUseDark = theme === 'dark' || (theme === 'system' && prefersDark);
    root.classList.toggle('dark', shouldUseDark);
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  return {
    theme,
    setTheme
  };
};
