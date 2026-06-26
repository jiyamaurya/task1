'use client';
import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import API from '@/lib/api';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { Plus, Search, Edit3, BarChart2, Trash2, Copy, Link2, FileText, CheckCircle, Clock, Hash, LogOut } from 'lucide-react';
import { FormingoLogo, ThemeSwitcher } from '@/lib/theme-components';

interface Form {
  _id: string; title: string; description: string;
  isPublished: boolean; fields: any[]; views: number; createdAt: string;
}

export default function DashboardPage() {
  const { user, logout, loading } = useAuth();
  const { theme: T } = useTheme();
  const [forms, setForms] = useState<Form[]>([]);
  const [fetching, setFetching] = useState(true);
  const [creating, setCreating] = useState(false);
  const [title, setTitle] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [search, setSearch] = useState('');
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => { if (!loading && !user) router.push('/login'); }, [user, loading]);
  useEffect(() => { fetchForms(); }, []);

  const fetchForms = async () => {
    try {
      const res = await API.get('/forms');
      setForms(res.data);
    } catch (err: any) {
      if (err?.response?.status === 401) router.push('/login');
      toast.error('Failed to fetch forms');
    } finally { setFetching(false); }
  };

  const createForm = async () => {
    if (!title.trim()) return toast.error('Please enter a title');
    setCreating(true);
    try {
      const res = await API.post('/forms', { title });
      toast.success('Form created!');
      setShowModal(false); setTitle('');
      router.push(`/builder/${res.data._id}`);
    } catch { toast.error('Failed to create form'); }
    finally { setCreating(false); }
  };

  const deleteForm = async (id: string) => {
    if (!confirm('Delete this form?')) return;
    try {
      await API.delete(`/forms/${id}`);
      setForms(forms.filter(f => f._id !== id));
      toast.success('Deleted!');
    } catch { toast.error('Failed to delete'); }
  };

  const duplicateForm = async (form: Form) => {
    try {
      const res = await API.post('/forms', { title: `${form.title} (Copy)`, description: form.description, fields: form.fields });
      setForms([res.data, ...forms]);
      toast.success('Form duplicated!');
    } catch { toast.error('Failed to duplicate'); }
  };

  const filteredForms = forms.filter(f => f.title.toLowerCase().includes(search.toLowerCase()));

  const stats = [
    { label: 'Total Forms', value: forms.length, icon: FileText, color: T.accent },
    { label: 'Published', value: forms.filter(f => f.isPublished).length, icon: CheckCircle, color: T.success },
    { label: 'Drafts', value: forms.filter(f => !f.isPublished).length, icon: Clock, color: T.warning },
    { label: 'Total Fields', value: forms.reduce((a, f) => a + f.fields.length, 0), icon: Hash, color: '#a855f7' },
  ];

  if (loading || fetching) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: T.bg }}>
      <div style={{ width: '40px', height: '40px', border: `3px solid ${T.accentSoft}`, borderTop: `3px solid ${T.accent}`, borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  return (
    <div style={{ minHeight: '100vh', background: T.bg, transition: 'background 0.4s', fontFamily: "'Plus Jakarta Sans','Inter',sans-serif" }}>
      {/* Navbar */}
      <nav style={{ background: T.navBg, borderBottom: `1px solid ${T.navBorder}`, padding: '0 2rem', height: '64px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', backdropFilter: 'blur(12px)', position: 'sticky', top: 0, zIndex: 100 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <FormingoLogo size={34} />
          <span style={{ color: T.text, fontWeight: 800, fontSize: '18px' }}>Formingo</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <ThemeSwitcher />
          <div style={{ width: '1px', height: '20px', background: T.cardBorder }} />
          <span style={{ color: T.textMuted, fontSize: '13px' }}>Hi, {user?.name}!</span>
          <button onClick={logout} style={{ display: 'flex', alignItems: 'center', gap: '6px', color: T.danger, background: 'none', border: 'none', cursor: 'pointer', fontSize: '13px', fontWeight: 500 }}>
            <LogOut size={14} /> Logout
          </button>
        </div>
      </nav>

      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem' }}>
        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '2rem' }}>
          {stats.map(({ label, value, icon: Icon, color }) => (
            <div key={label} style={{ background: T.card, border: `1px solid ${T.cardBorder}`, borderRadius: '16px', padding: '20px', backdropFilter: 'blur(10px)', transition: 'transform 0.2s, box-shadow 0.2s' }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.transform = 'translateY(-2px)'; (e.currentTarget as HTMLElement).style.boxShadow = `0 8px 30px ${T.accentGlow}`; }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.transform = 'translateY(0)'; (e.currentTarget as HTMLElement).style.boxShadow = 'none'; }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                <span style={{ color: T.textSubtle, fontSize: '12px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>{label}</span>
                <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: `${color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Icon size={16} color={color} />
                </div>
              </div>
              <p style={{ color: T.text, fontSize: '28px', fontWeight: 700, margin: 0 }}>{value}</p>
            </div>
          ))}
        </div>

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <h1 style={{ color: T.text, fontSize: '22px', fontWeight: 700, margin: 0 }}>My Forms</h1>
            <p style={{ color: T.textSubtle, fontSize: '13px', margin: '4px 0 0' }}>{filteredForms.length} forms</p>
          </div>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <div style={{ position: 'relative' }}>
              <Search size={15} color={T.textSubtle} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search forms..."
                style={{ paddingLeft: '36px', paddingRight: '16px', paddingTop: '9px', paddingBottom: '9px', background: T.inputBg, border: `1px solid ${T.inputBorder}`, borderRadius: '10px', color: T.text, fontSize: '13px', outline: 'none', width: '220px' }} />
            </div>
            <button onClick={() => setShowModal(true)}
              style={{ display: 'flex', alignItems: 'center', gap: '8px', background: T.buttonGradient, border: 'none', borderRadius: '10px', color: 'white', fontWeight: 600, fontSize: '13px', padding: '9px 18px', cursor: 'pointer', boxShadow: `0 0 20px ${T.accentGlow}`, transition: 'all 0.2s' }}>
              <Plus size={16} /> New Form
            </button>
          </div>
        </div>

        {/* Forms Grid */}
        {filteredForms.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '5rem 0' }}>
            <div style={{ width: '64px', height: '64px', borderRadius: '16px', background: T.accentSoft, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
              <FileText size={28} color={T.accent} />
            </div>
            <h3 style={{ color: T.text, fontSize: '18px', fontWeight: 600, margin: '0 0 8px' }}>{search ? 'No forms found' : 'No forms yet'}</h3>
            <p style={{ color: T.textSubtle, fontSize: '14px', margin: '0 0 24px' }}>{search ? 'Try a different search' : 'Create your first form!'}</p>
            {!search && <button onClick={() => setShowModal(true)} style={{ background: T.buttonGradient, border: 'none', borderRadius: '10px', color: 'white', fontWeight: 600, padding: '10px 24px', cursor: 'pointer' }}>Create Form</button>}
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '16px' }}>
            {filteredForms.map((form) => (
              <div key={form._id}
                onMouseEnter={() => setHoveredCard(form._id)}
                onMouseLeave={() => setHoveredCard(null)}
                style={{ background: T.card, border: `1px solid ${hoveredCard === form._id ? T.accent + '40' : T.cardBorder}`, borderRadius: '18px', padding: '20px', backdropFilter: 'blur(10px)', transition: 'all 0.25s', transform: hoveredCard === form._id ? 'translateY(-4px)' : 'translateY(0)', boxShadow: hoveredCard === form._id ? `0 12px 40px ${T.accentGlow}` : 'none', cursor: 'default' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '12px' }}>
                  <h3 style={{ color: T.text, fontSize: '15px', fontWeight: 700, margin: 0, flex: 1 }}>{form.title}</h3>
                  <span style={{ fontSize: '11px', padding: '3px 10px', borderRadius: '100px', fontWeight: 600, background: form.isPublished ? `${T.success}20` : T.accentSoft, color: form.isPublished ? T.success : T.accentText, marginLeft: '8px', whiteSpace: 'nowrap' }}>
                    {form.isPublished ? '● Live' : '○ Draft'}
                  </span>
                </div>
                <div style={{ display: 'flex', gap: '16px', marginBottom: '16px' }}>
                  <span style={{ color: T.textSubtle, fontSize: '12px' }}>📝 {form.fields.length} fields</span>
                  <span style={{ color: T.textSubtle, fontSize: '12px' }}>📅 {new Date(form.createdAt).toLocaleDateString()}</span>
                </div>
                {form.isPublished && (
                  <button onClick={() => { navigator.clipboard.writeText(`${window.location.origin}/f/${form._id}`); toast.success('Link copied!'); }}
                    style={{ display: 'flex', alignItems: 'center', gap: '6px', color: T.accentText, background: T.accentSoft, border: 'none', borderRadius: '8px', padding: '6px 12px', fontSize: '12px', cursor: 'pointer', marginBottom: '12px', width: '100%', fontWeight: 500 }}>
                    <Link2 size={13} /> Copy shareable link
                  </button>
                )}
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button onClick={() => router.push(`/builder/${form._id}`)}
                    style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', background: T.accentSoft, border: 'none', borderRadius: '10px', color: T.accentText, fontSize: '12px', fontWeight: 600, padding: '8px', cursor: 'pointer' }}>
                    <Edit3 size={13} /> Edit
                  </button>
                  <button onClick={() => router.push(`/responses/${form._id}`)}
                    style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', background: T.inputBg, border: `1px solid ${T.inputBorder}`, borderRadius: '10px', color: T.textMuted, fontSize: '12px', fontWeight: 600, padding: '8px', cursor: 'pointer' }}>
                    <BarChart2 size={13} /> Responses
                  </button>
                  <button onClick={() => duplicateForm(form)}
                    style={{ background: T.inputBg, border: `1px solid ${T.inputBorder}`, borderRadius: '10px', color: T.textMuted, padding: '8px 10px', cursor: 'pointer' }}>
                    <Copy size={13} />
                  </button>
                  <button onClick={() => deleteForm(form._id)}
                    style={{ background: `${T.danger}15`, border: 'none', borderRadius: '10px', color: T.danger, padding: '8px 10px', cursor: 'pointer' }}>
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, backdropFilter: 'blur(4px)' }}>
          <div style={{ background: T.bgSecondary, border: `1px solid ${T.cardBorder}`, borderRadius: '20px', padding: '2rem', width: '100%', maxWidth: '420px' }}>
            <h2 style={{ color: T.text, fontSize: '20px', fontWeight: 700, margin: '0 0 20px' }}>Create New Form</h2>
            <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Form title..." autoFocus
              onKeyDown={e => e.key === 'Enter' && createForm()}
              style={{ width: '100%', padding: '12px 16px', background: T.inputBg, border: `1px solid ${T.inputBorder}`, borderRadius: '10px', color: T.text, fontSize: '14px', outline: 'none', boxSizing: 'border-box', marginBottom: '16px' }} />
            <div style={{ display: 'flex', gap: '12px' }}>
              <button onClick={() => { setShowModal(false); setTitle(''); }}
                style={{ flex: 1, padding: '11px', background: T.inputBg, border: `1px solid ${T.inputBorder}`, borderRadius: '10px', color: T.textMuted, fontWeight: 600, cursor: 'pointer', fontSize: '14px' }}>Cancel</button>
              <button onClick={createForm} disabled={creating}
                style={{ flex: 1, padding: '11px', background: T.buttonGradient, border: 'none', borderRadius: '10px', color: 'white', fontWeight: 600, cursor: 'pointer', fontSize: '14px', opacity: creating ? 0.7 : 1 }}>
                {creating ? 'Creating...' : 'Create'}
              </button>
            </div>
          </div>
        </div>
      )}
      <style>{`input::placeholder{color:${T.textSubtle}}`}</style>
    </div>
  );
}