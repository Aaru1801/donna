import React, { createContext, useContext, useEffect, useState } from 'react';

// Same behaviour as the app's Shell: dark by default, the choice kept in localStorage under donna.theme.

type Theme = 'light' | 'dark';

function initialTheme(): Theme {
  try {
    return localStorage.getItem('donna.theme') === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

const ThemeCtx = createContext<{ theme: Theme; toggle: () => void }>({ theme: 'dark', toggle: () => {} });

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>(initialTheme);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem('donna.theme', theme);
    } catch {
      // private mode: the choice just doesn't persist
    }
  }, [theme]);
  return (
    <ThemeCtx.Provider value={{ theme, toggle: () => setTheme((t) => (t === 'light' ? 'dark' : 'light')) }}>
      {children}
    </ThemeCtx.Provider>
  );
}

export const useTheme = () => useContext(ThemeCtx);
