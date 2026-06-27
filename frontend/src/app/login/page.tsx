'use client';
import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useTheme, THEMES, ThemeName } from '@/context/ThemeContext';
import API from '@/lib/api';
import { toast } from 'sonner';
import Link from 'next/link';
import { Mail, Lock, ArrowRight, BarChart3, Share2, Sparkles, Layers } from 'lucide-react';

const features = [
  { icon: Layers, label: 'Drag & drop builder', desc: 'Build forms visually' },
  { icon: Share2, label: 'Instant sharing', desc: 'One link, anywhere' },
  { icon: BarChart3, label: 'Live analytics', desc: 'Track every response' },
  { icon: Sparkles, label: 'AI generation', desc: 'Forms from a prompt' },
];

function FormingoLogo({ size = 32 }: { size?: number }) {
  const { theme: T } = useTheme();
  return (
    <div style={{
      width: size, height: size, borderRadius: size * 0.28,
      background: T.buttonGradient,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      boxShadow: `0 0 ${size * 0.4}px ${T.accentGlow}`,
      flexShrink: 0,
    }}>
      <span style={{ color: 'white', fontWeight: 800, fontSize: size * 0.38 }}>Fi</span>
    </div>
  );
}

function ThemeSwitcher() {
  const { themeName, setTheme } = useTheme();
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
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

export default function LoginPage() {
  const { login } = useAuth();
  const { theme: T } = useTheme();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [focused, setFocused] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await API.post('/auth/login', { email, password });
      login(res.data.token, res.data.user);
      toast.success('Welcome back!');
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Login failed');
    } finally { setLoading(false); }
  };

  return (
    <div style={{
      minHeight: '100vh', display: 'flex',
      background: T.bg, transition: 'background 0.4s ease',
      fontFamily: "'Plus Jakarta Sans','Inter',sans-serif"
    }}>
      {/* LEFT PANEL - Desktop only */}
      <div style={{
        width: '50%', display: 'none', flexDirection: 'column',
        justifyContent: 'space-between', padding: '2.5rem',
        position: 'relative', overflow: 'hidden',
        background: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 50%, #4c1d95 100%)',
      }} className="lg-left-panel">
        <div style={{ position: 'absolute', top: '15%', left: '5%', width: '350px', height: '350px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(99,102,241,0.2) 0%, transparent 70%)', filter: 'blur(60px)', animation: 'float 7s ease-in-out infinite' }} />
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', position: 'relative', zIndex: 1 }}>
          <FormingoLogo size={42} />
          <span style={{ color: 'white', fontWeight: 800, fontSize: '22px' }}>Formingo</span>
        </div>
        <div style={{ position: 'relative', zIndex: 1 }}>
          <h1 style={{ color: 'white', fontSize: '38px', fontWeight: 800, lineHeight: 1.15, marginBottom: '16px' }}>
            Forms that work<br /><span style={{ opacity: 0.5 }}>as hard as you do</span>
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '15px', marginBottom: '36px' }}>
            Build, share, and analyze forms — all in one place.
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            {features.map(({ icon: Icon, label, desc }) => (
              <div key={label} style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '14px', padding: '16px' }}>
                <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '10px' }}>
                  <Icon size={16} color="rgba(255,255,255,0.7)" />
                </div>
                <p style={{ color: 'rgba(255,255,255,0.85)', fontWeight: 600, fontSize: '13px', margin: 0 }}>{label}</p>
                <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '12px', margin: 0 }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
        <p style={{ color: 'rgba(255,255,255,0.2)', fontSize: '12px', position: 'relative', zIndex: 1 }}>© 2026 Formingo</p>
      </div>

      {/* RIGHT PANEL */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem', background: T.bg, transition: 'background 0.4s' }}>
        <div style={{
          width: '100%', maxWidth: '420px',
          opacity: mounted ? 1 : 0,
          transform: mounted ? 'translateY(0)' : 'translateY(16px)',
          transition: 'opacity 0.5s, transform 0.5s'
        }}>
          {/* Top bar */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '44px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <FormingoLogo size={36} />
              <span style={{ color: T.text, fontWeight: 800, fontSize: '20px', transition: 'color 0.3s' }}>Formingo</span>
            </div>
            <ThemeSwitcher />
          </div>

          <h2 style={{ color: T.text, fontSize: '28px', fontWeight: 700, marginBottom: '6px', transition: 'color 0.3s' }}>
            Welcome back
          </h2>
          <p style={{ color: T.textSubtle, fontSize: '14px', marginBottom: '32px', transition: 'color 0.3s' }}>
            Sign in to your Formingo account
          </p>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {[
              { id: 'email', label: 'Email', type: 'email', placeholder: 'you@example.com', icon: Mail, value: email, set: setEmail },
              { id: 'password', label: 'Password', type: 'password', placeholder: '••••••••', icon: Lock, value: password, set: setPassword },
            ].map(({ id, label, type, placeholder, icon: Icon, value, set }) => (
              <div key={id}>
                <label style={{ display: 'block', color: T.textMuted, fontSize: '13px', fontWeight: 500, marginBottom: '8px', transition: 'color 0.3s' }}>
                  {label}
                </label>
                <div style={{ position: 'relative' }}>
                  <Icon size={16} color={focused === id ? T.accent : T.textSubtle}
                    style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', transition: 'color 0.2s' }} />
                  <input
                    type={type} value={value}
                    onChange={(e) => set(e.target.value)}
                    onFocus={() => setFocused(id)}
                    onBlur={() => setFocused(null)}
                    placeholder={placeholder} required
                    style={{
                      width: '100%', paddingLeft: '42px', paddingRight: '16px',
                      paddingTop: '12px', paddingBottom: '12px',
                      background: focused === id ? T.inputFocusBg : T.inputBg,
                      border: `1px solid ${focused === id ? T.inputFocusBorder : T.inputBorder}`,
                      borderRadius: '10px', color: T.text, fontSize: '14px',
                      outline: 'none', boxSizing: 'border-box', transition: 'all 0.2s',
                    }}
                  />
                </div>
              </div>
            ))}

            <button type="submit" disabled={loading} style={{
              marginTop: '8px', padding: '13px',
              background: T.buttonGradient, border: 'none',
              borderRadius: '10px', color: 'white', fontWeight: 700, fontSize: '14px',
              cursor: loading ? 'not-allowed' : 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
              boxShadow: `0 0 24px ${T.accentGlow}`, transition: 'all 0.2s',
              opacity: loading ? 0.7 : 1,
            }}>
              {loading ? 'Signing in...' : <><span>Sign In</span><ArrowRight size={16} /></>}
            </button>
          </form>

          <p style={{ textAlign: 'center', color: T.textSubtle, fontSize: '13px', marginTop: '24px' }}>
            Don't have an account?{' '}
            <Link href="/register" style={{ color: T.accentText, fontWeight: 700, textDecoration: 'none' }}>
              Sign up free →
            </Link>
          </p>
        </div>
      </div>

      <style>{`
        @media(min-width:1024px){ .lg-left-panel { display: flex !important; } }
        @keyframes float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-20px)} }
        input::placeholder { color: ${T.textSubtle}; }
      `}</style>
    </div>
  );
}