'use client';

import {useEffect, useState} from 'react';

import {applyTheme, readCurrentTheme, type Theme} from '@/lib/theme';

import {MoonIcon, SunIcon} from './icons';

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme | null>(null);

  useEffect(() => {
    setTheme(readCurrentTheme());
  }, []);

  const toggleTheme = () => {
    const nextTheme: Theme = readCurrentTheme() === 'dark' ? 'light' : 'dark';
    applyTheme(nextTheme);
    setTheme(nextTheme);
  };

  const label = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';

  return (
    <button type="button" className="theme-toggle" onClick={toggleTheme} aria-label={label} title={label}>
      {theme === 'dark' ? <SunIcon size={17} /> : <MoonIcon size={17} />}
    </button>
  );
}
