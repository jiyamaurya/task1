'use client';
import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import API from '@/lib/api';
import { toast } from 'sonner';
import Link from 'next/link';
import { Mail, Lock, User, ArrowRight } from 'lucide-react';
import { FormingoLogo, ThemeSwitcher } from '@/lib/theme-components';

export default function RegisterPage() {
  const { login } = useAuth();
  const { theme: T } = useTheme();
  const [name, setName] = useState('');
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
      const res = await API.post('/auth/register', { name, email, password });
      login(res.data.token, res.data.user);
      toast.success('Welcome to Formingo!');
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Registration failed');
    } finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: T.bg, padding: '2rem', position: 'relative', overflow: 'hidden', transition: 'background 0.4s' }}>
      <div style={{ position: 'absolute', top: '-10%', right: '-5%', width: '500px', height: '500px', borderRadius: '50%', background: `radial-gradient(circle, ${T.orb1} 0%, transparent 70%)`, filter: 'blur(70px)' }} />
      <div style={{ position: 'absolute', bottom: '-10%', left: '-5%', width: '400px', height: '400px', borderRadius: '50%', background: `radial-gradient(circle, ${T.orb2} 0%, transparent 70%)`, filter: 'blur(70px)' }} />

      <div style={{ width: '100%', maxWidth: '440px', position: 'relative', zIndex: 1, opacity: mounted ? 1 : 0, transform: mounted ? 'translateY(0)' : 'translateY(16px)', transition: 'opacity 0.5s, transform 0.5s' }}>
        <div style={{ background: T.card, border: `1px solid ${T.cardBorder}`, borderRadius: '22px', padding: '2.5rem', backdropFilter: 'blur(20px)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '28px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <FormingoLogo size={34} />
              <span style={{ color: T.text, fontWeight: 800, fontSize: '18px' }}>Formingo</span>
            </div>
            <ThemeSwitcher />
          </div>

          <h2 style={{ color: T.text, fontSize: '24px', fontWeight: 700, marginBottom: '4px' }}>Create your account</h2>
          <p style={{ color: T.textSubtle, fontSize: '13px', marginBottom: '24px' }}>Get started free — no credit card required</p>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {[
              { id: 'name', label: 'Full name', type: 'text', placeholder: 'John Doe', icon: User, value: name, set: setName },
              { id: 'email', label: 'Email', type: 'email', placeholder: 'you@example.com', icon: Mail, value: email, set: setEmail },
              { id: 'password', label: 'Password', type: 'password', placeholder: '6+ characters', icon: Lock, value: password, set: setPassword },
            ].map(({ id, label, type, placeholder, icon: Icon, value, set }) => (
              <div key={id}>
                <label style={{ display: 'block', color: T.textMuted, fontSize: '13px', fontWeight: 500, marginBottom: '7px' }}>{label}</label>
                <div style={{ position: 'relative' }}>
                  <Icon size={15} color={focused === id ? T.accent : T.textSubtle} style={{ position: 'absolute', left: '13px', top: '50%', transform: 'translateY(-50%)', transition: 'color 0.2s' }} />
                  <input type={type} value={value} onChange={(e) => set(e.target.value)}
                    onFocus={() => setFocused(id)} onBlur={() => setFocused(null)}
                    placeholder={placeholder} required minLength={id === 'password' ? 6 : undefined}
                    style={{ width: '100%', paddingLeft: '40px', paddingRight: '14px', paddingTop: '11px', paddingBottom: '11px', background: focused === id ? T.inputFocusBg : T.inputBg, border: `1px solid ${focused === id ? T.inputFocusBorder : T.inputBorder}`, borderRadius: '10px', color: T.text, fontSize: '14px', outline: 'none', boxSizing: 'border-box', transition: 'all 0.2s' }} />
                </div>
              </div>
            ))}
            <button type="submit" disabled={loading} style={{ marginTop: '6px', padding: '12px', background: T.buttonGradient, border: 'none', borderRadius: '10px', color: 'white', fontWeight: 700, fontSize: '14px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', boxShadow: `0 0 24px ${T.accentGlow}`, transition: 'all 0.2s', opacity: loading ? 0.7 : 1 }}>
              {loading ? 'Creating...' : <><span>Create Account</span><ArrowRight size={15} /></>}
            </button>
          </form>
          <p style={{ textAlign: 'center', color: T.textSubtle, fontSize: '13px', marginTop: '20px' }}>
            Already have an account?{' '}
            <Link href="/login" style={{ color: T.accentText, fontWeight: 700, textDecoration: 'none' }}>Sign in →</Link>
          </p>
        </div>
      </div>
      <style>{`input::placeholder{color:${T.textSubtle}}`}</style>
    </div>
  );
}