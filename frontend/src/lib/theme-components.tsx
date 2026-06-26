'use client';
import { useTheme, THEMES, ThemeName } from '@/context/ThemeContext';

export function FormingoLogo({ size = 32 }: { size?: number }) {
  const { theme: T } = useTheme();
  return (
    <div style={{
      width: size, height: size, borderRadius: size * 0.28,
      background: T.buttonGradient,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      boxShadow: `0 0 ${size * 0.4}px ${T.accentGlow}`,
      flexShrink: 0,
    }}>
      <span style={{ color: 'white', fontWeight: 800, fontSize: size * 0.38, letterSpacing: '-0.5px' }}>Fi</span>
    </div>
  );
}

export function ThemeSwitcher() {
  const { themeName, setTheme } = useTheme();
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
      {(Object.keys(THEMES) as ThemeName[]).map((key) => {
        const t = THEMES[key];
        const active = themeName === key;
        return (
          <button key={key} onClick={() => setTheme(key)} title={t.label} style={{
            width: '20px', height: '20px', borderRadius: '50%', padding: 0, cursor: 'pointer',
            background: `linear-gradient(135deg, ${t.preview[1]}, ${t.preview[2]})`,
            border: active ? `2px solid ${t.accent}` : '2px solid transparent',
            boxShadow: active ? `0 0 8px ${t.accentGlow}` : 'none',
            transform: active ? 'scale(1.2)' : 'scale(1)',
            transition: 'all 0.2s',
          }} />
        );
      })}
    </div>
  );
}