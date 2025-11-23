import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';

type Theme = 'neutral' | 'warm' | 'cold';

interface ThemeContextType {
  theme: Theme;
  setTheme: (theme: Theme) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

// FIX: Add explicit type to ensure theme values are treated as strings.
const themes: Record<Theme, Record<string, string>> = {
  neutral: {
    // Light mode
    '--color-primary': '#6366f1', // indigo-500
    '--color-primary-hover': '#4f46e5', // indigo-600
    '--color-primary-focus': '#818cf8', // indigo-400
    '--color-primary-bg': '#eef2ff', // indigo-50
    '--color-primary-text-on-bg': '#3730a3', // indigo-800

    '--color-background': '#f9fafb', // gray-50
    '--color-surface': '#ffffff', // white
    '--color-surface-secondary': '#f3f4f6', // gray-100

    '--color-text-primary': '#111827', // gray-900
    '--color-text-secondary': '#6b7280', // gray-500
    '--color-text-on-primary': '#ffffff',

    '--color-border': '#e5e7eb', // gray-200
    
    // Dark mode
    '--dark-color-primary': '#818cf8', // indigo-400
    '--dark-color-primary-hover': '#a5b4fc', // indigo-300
    '--dark-color-primary-focus': '#6366f1', // indigo-500
    '--dark-color-primary-bg': 'rgba(67, 56, 202, 0.2)', // indigo-900/50
    '--dark-color-primary-text-on-bg': '#c7d2fe', // indigo-200
    
    '--dark-color-background': '#111827', // gray-900
    '--dark-color-surface': '#1f2937', // gray-800
    '--dark-color-surface-secondary': '#374151', // gray-700

    '--dark-color-text-primary': '#f9fafb', // gray-50
    '--dark-color-text-secondary': '#9ca3af', // gray-400
    '--dark-color-text-on-primary': '#ffffff',
    
    '--dark-color-border': '#374151', // gray-700
  },
  warm: {
    // Light mode
    '--color-primary': '#f97316', // orange-500
    '--color-primary-hover': '#ea580c', // orange-600
    '--color-primary-focus': '#fb923c', // orange-400
    '--color-primary-bg': '#fff7ed', // orange-50
    '--color-primary-text-on-bg': '#9a3412', // orange-800
    
    '--color-background': '#fffbeb', // amber-50
    '--color-surface': '#ffffff',
    '--color-surface-secondary': '#fef3c7', // amber-100

    '--color-text-primary': '#1c1917', // stone-900
    '--color-text-secondary': '#78716c', // stone-500
    '--color-text-on-primary': '#ffffff',
    
    '--color-border': '#f5f5f4', // stone-100
    
    // Dark mode
    '--dark-color-primary': '#fb923c', // orange-400
    '--dark-color-primary-hover': '#fdba74', // orange-300
    '--dark-color-primary-focus': '#f97316', // orange-500
    '--dark-color-primary-bg': 'rgba(120, 53, 15, 0.2)', // orange-900/50
    '--dark-color-primary-text-on-bg': '#ffedd5', // orange-100

    '--dark-color-background': '#1c1917', // stone-900
    '--dark-color-surface': '#292524', // stone-800
    '--dark-color-surface-secondary': '#44403c', // stone-700
    
    '--dark-color-text-primary': '#f5f5f4', // stone-100
    '--dark-color-text-secondary': '#a8a29e', // stone-400
    '--dark-color-text-on-primary': '#ffffff',

    '--dark-color-border': '#44403c', // stone-700
  },
  cold: {
    // Light mode
    '--color-primary': '#0ea5e9', // sky-500
    '--color-primary-hover': '#0284c7', // sky-600
    '--color-primary-focus': '#38bdf8', // sky-400
    '--color-primary-bg': '#f0f9ff', // sky-50
    '--color-primary-text-on-bg': '#075985', // sky-800

    '--color-background': '#f8fafc', // slate-50
    '--color-surface': '#ffffff',
    '--color-surface-secondary': '#f1f5f9', // slate-100

    '--color-text-primary': '#0f172a', // slate-900
    '--color-text-secondary': '#64748b', // slate-500
    '--color-text-on-primary': '#ffffff',
    
    '--color-border': '#e2e8f0', // slate-200
    
    // Dark mode
    '--dark-color-primary': '#38bdf8', // sky-400
    '--dark-color-primary-hover': '#7dd3fc', // sky-300
    '--dark-color-primary-focus': '#0ea5e9', // sky-500
    '--dark-color-primary-bg': 'rgba(14, 116, 144, 0.2)', // cyan-900/50
    '--dark-color-primary-text-on-bg': '#e0f2fe', // sky-100

    '--dark-color-background': '#0f172a', // slate-900
    '--dark-color-surface': '#1e293b', // slate-800
    '--dark-color-surface-secondary': '#334155', // slate-700
    
    '--dark-color-text-primary': '#f1f5f9', // slate-100
    '--dark-color-text-secondary': '#94a3b8', // slate-400
    '--dark-color-text-on-primary': '#ffffff',

    '--dark-color-border': '#334155', // slate-700
  },
};

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<Theme>(() => {
    const savedTheme = localStorage.getItem('adhdManagerTheme');
    return (savedTheme as Theme) || 'neutral';
  });

  useEffect(() => {
    const root = document.documentElement;
    const themeColors = themes[theme];
    
    for (const [key, value] of Object.entries(themeColors)) {
      // FIX: Cast value to string to resolve potential 'unknown' type from a strict Object.entries typing.
      root.style.setProperty(key, value as string);
    }
    
    localStorage.setItem('adhdManagerTheme', theme);
  }, [theme]);

  const setTheme = (newTheme: Theme) => {
    setThemeState(newTheme);
  };
  
  const value = useMemo(() => ({ theme, setTheme }), [theme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};