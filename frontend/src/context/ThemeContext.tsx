'use client';
import { createContext, useContext, useEffect, useState } from 'react';

export type ThemeName = 'dark-nova' | 'arctic-light' | 'midnight-green';

export interface Theme {
  name: ThemeName; label: string;
  bg: string; bgSecondary: string;
  card: string; cardBorder: string;
  text: string; textMuted: string; textSubtle: string;
  accent: string; accentHover: string;
  accentGlow: string; accentSoft: string; accentText: string;
  inputBg: string; inputBorder: string;
  inputFocusBg: string; inputFocusBorder: string;
  navBg: string; navBorder: string;
  buttonGradient: string;
  orb1: string; orb2: string;
  preview: string[];
  sidebarBg: string;
  success: string; warning: string; danger: string;
}

export const THEMES: Record<ThemeName, Theme> = {
  'dark-nova': {
    name: 'dark-nova', label: 'Dark Nova',
    bg: '#0a0a14', bgSecondary: '#0f0f23',
    card: 'rgba(255,255,255,0.03)', cardBorder: 'rgba(255,255,255,0.07)',
    text: '#ffffff', textMuted: '#94a3b8', textSubtle: '#64748b',
    accent: '#6366f1', accentHover: '#4f46e5',
    accentGlow: 'rgba(99,102,241,0.3)', accentSoft: 'rgba(99,102,241,0.12)', accentText: '#818cf8',
    inputBg: 'rgba(255,255,255,0.04)', inputBorder: 'rgba(255,255,255,0.08)',
    inputFocusBg: 'rgba(99,102,241,0.08)', inputFocusBorder: 'rgba(99,102,241,0.5)',
    navBg: 'rgba(10,10,20,0.92)', navBorder: 'rgba(255,255,255,0.06)',
    buttonGradient: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
    orb1: 'rgba(99,102,241,0.15)', orb2: 'rgba(168,85,247,0.12)',
    preview: ['#0a0a14', '#6366f1', '#8b5cf6'],
    sidebarBg: 'rgba(255,255,255,0.02)',
    success: '#10b981', warning: '#f59e0b', danger: '#ef4444',
  },
  'arctic-light': {
    name: 'arctic-light', label: 'Arctic Light',
    bg: '#f8fafc', bgSecondary: '#f1f5f9',
    card: '#ffffff', cardBorder: '#e2e8f0',
    text: '#0f172a', textMuted: '#475569', textSubtle: '#94a3b8',
    accent: '#2563eb', accentHover: '#1d4ed8',
    accentGlow: 'rgba(37,99,235,0.2)', accentSoft: 'rgba(37,99,235,0.08)', accentText: '#2563eb',
    inputBg: '#ffffff', inputBorder: '#cbd5e1',
    inputFocusBg: '#eff6ff', inputFocusBorder: 'rgba(37,99,235,0.5)',
    navBg: 'rgba(248,250,252,0.95)', navBorder: '#e2e8f0',
    buttonGradient: 'linear-gradient(135deg, #2563eb, #4f46e5)',
    orb1: 'rgba(37,99,235,0.06)', orb2: 'rgba(99,102,241,0.05)',
    preview: ['#f8fafc', '#2563eb', '#4f46e5'],
    sidebarBg: '#f8fafc',
    success: '#059669', warning: '#d97706', danger: '#dc2626',
  },
  'midnight-green': {
    name: 'midnight-green', label: 'Midnight Green',
    bg: '#030d0a', bgSecondary: '#061410',
    card: 'rgba(255,255,255,0.03)', cardBorder: 'rgba(52,211,153,0.1)',
    text: '#ecfdf5', textMuted: '#6ee7b7', textSubtle: '#34d399',
    accent: '#10b981', accentHover: '#059669',
    accentGlow: 'rgba(16,185,129,0.3)', accentSoft: 'rgba(16,185,129,0.1)', accentText: '#34d399',
    inputBg: 'rgba(255,255,255,0.03)', inputBorder: 'rgba(52,211,153,0.12)',
    inputFocusBg: 'rgba(16,185,129,0.08)', inputFocusBorder: 'rgba(16,185,129,0.4)',
    navBg: 'rgba(3,13,10,0.92)', navBorder: 'rgba(52,211,153,0.08)',
    buttonGradient: 'linear-gradient(135deg, #10b981, #059669)',
    orb1: 'rgba(16,185,129,0.12)', orb2: 'rgba(52,211,153,0.08)',
    preview: ['#030d0a', '#10b981', '#34d399'],
    sidebarBg: 'rgba(255,255,255,0.02)',
    success: '#10b981', warning: '#f59e0b', danger: '#ef4444',
  },
};

interface ThemeContextType {
  theme: Theme; themeName: ThemeName; setTheme: (name: ThemeName) => void;
}
const ThemeContext = createContext<ThemeContextType | null>(null);

export const ThemeProvider = ({ children }: { children: React.ReactNode }) => {
  const [themeName, setThemeName] = useState<ThemeName>('dark-nova');
  useEffect(() => {
    const saved = localStorage.getItem('fb-theme') as ThemeName;
    if (saved && THEMES[saved]) setThemeName(saved);
  }, []);
  const setTheme = (name: ThemeName) => {
    setThemeName(name);
    localStorage.setItem('fb-theme', name);
  };
  return (
    <ThemeContext.Provider value={{ theme: THEMES[themeName], themeName, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
};