import React from 'react';
import { useTheme } from '../contexts/ThemeContext';

const themes = [
  { name: 'neutral', label: 'Neutral', color: 'bg-indigo-500' },
  { name: 'warm', label: 'Warm', color: 'bg-orange-500' },
  { name: 'cold', label: 'Cold', color: 'bg-sky-500' },
];

export const ThemeSwitcher: React.FC = () => {
  const { theme, setTheme } = useTheme();

  return (
    <div className="flex items-center space-x-2 bg-[--color-surface-secondary] p-1 rounded-full">
      {themes.map((t) => (
        <button
          key={t.name}
          onClick={() => setTheme(t.name as 'neutral' | 'warm' | 'cold')}
          className={`w-8 h-8 rounded-full transition-all duration-300 flex items-center justify-center ${
            theme === t.name ? 'ring-2 ring-offset-2 ring-offset-[--color-surface] ring-[--color-primary]' : ''
          }`}
          aria-label={`Switch to ${t.label} theme`}
        >
          <span className={`w-5 h-5 rounded-full ${t.color}`}></span>
        </button>
      ))}
    </div>
  );
};
