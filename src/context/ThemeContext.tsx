import React, { createContext, useContext, useState, useEffect } from 'react';
import { ThemeId, THEMES, ThemeOption } from '../data/themes';

interface ThemeContextType {
  currentTheme: ThemeId;
  themeConfig: ThemeOption;
  setTheme: (theme: ThemeId) => void;
  availableThemes: ThemeOption[];
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentTheme, setCurrentThemeState] = useState<ThemeId>(() => {
    try {
      const stored = localStorage.getItem('skillswap_theme');
      if (stored && THEMES.some((t) => t.id === stored)) {
        return stored as ThemeId;
      }
    } catch (e) {
      console.error(e);
    }
    return 'rose';
  });

  const setTheme = (theme: ThemeId) => {
    setCurrentThemeState(theme);
    try {
      localStorage.setItem('skillswap_theme', theme);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', currentTheme);
    if (currentTheme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [currentTheme]);

  const themeConfig = THEMES.find((t) => t.id === currentTheme) || THEMES[0];

  return (
    <ThemeContext.Provider
      value={{
        currentTheme,
        themeConfig,
        setTheme,
        availableThemes: THEMES,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
