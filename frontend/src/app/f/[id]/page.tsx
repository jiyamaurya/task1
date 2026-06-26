'use client';

import { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import API from '@/lib/api';
import { toast } from 'sonner';
import { Moon, Sun, Send, CheckCircle } from 'lucide-react';

// ===== THEME DEFINITIONS =====
const LIGHT_THEME = {
  bg: '#f8fafc',
  card: '#ffffff',
  cardBorder: '#e2e8f0',
  text: '#1e293b',
  textMuted: '#64748b',
  textSubtle: '#94a3b8',
  accent: '#6366f1',
  accentSoft: '#e0e7ff',
  accentText: '#4f46e5',
  accentGlow: 'rgba(99,102,241,0.3)',
  inputBg: '#f1f5f9',
  inputBorder: '#cbd5e1',
  buttonGradient: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
  navBg: 'rgba(255,255,255,0.8)',
  navBorder: '#e2e8f0',
  danger: '#ef4444',
};

const DARK_THEME = {
  bg: '#0f172a',
  card: '#1e293b',
  cardBorder: '#334155',
  text: '#f1f5f9',
  textMuted: '#94a3b8',
  textSubtle: '#64748b',
  accent: '#818cf8',
  accentSoft: '#312e81',
  accentText: '#a5b4fc',
  accentGlow: 'rgba(129,140,248,0.3)',
  inputBg: '#1e293b',
  inputBorder: '#475569',
  buttonGradient: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
  navBg: 'rgba(15,23,42,0.8)',
  navBorder: '#334155',
  danger: '#f87171',
};

interface Field {
  _id: string;
  type: string;
  label: string;
  placeholder?: string;
  options?: string[];
  required: boolean;
  min?: string;
  max?: string;
  minDate?: string;
  maxDate?: string;
  wordLimit?: number;
  digitLimit?: number;
  allowedTypes?: string[];
}

interface FormData {
  _id: string;
  title: string;
  description?: string;
  fields: Field[];
  isPublished: boolean;
}

export default function FormSubmitPage() {
  const { id } = useParams();
  const searchParams = useSearchParams();
  const [form, setForm] = useState<FormData | null>(null);
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  
  // ===== THEME FROM QUERY PARAMETER =====
  const themeParam = searchParams.get('theme');
  const [isDark, setIsDark] = useState(() => {
    if (themeParam === 'dark') return true;
    if (themeParam === 'light') return false;
    // Fallback to system preference
    if (typeof window !== 'undefined') {
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });

  const T = isDark ? DARK_THEME : LIGHT_THEME;

  useEffect(() => {
    fetchForm();
  }, [id]);

  const fetchForm = async () => {
    try {
      const res = await API.get(`/forms/${id}/public`);
      setForm(res.data);
    } catch (err) {
      toast.error('Form not found or not published');
    }
  };

  const handleInputChange = (fieldId: string, value: any) => {
    setAnswers(prev => ({ ...prev, [fieldId]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await API.post(`/forms/${id}/submit`, { answers });
      setSubmitted(true);
      toast.success('Form submitted successfully!');
    } catch (err) {
      toast.error('Failed to submit form');
    } finally {
      setSubmitting(false);
    }
  };

  const toggleTheme = () => {
    setIsDark(!isDark);
  };

  if (!form) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: T.bg }}>
        <div style={{ width: '40px', height: '40px', border: `3px solid ${T.accentSoft}`, borderTop: `3px solid ${T.accent}`, borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
        <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
      </div>
    );
  }

  if (submitted) {
    return (
      <div style={{ minHeight: '100vh', background: T.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
        <div style={{
          background: T.card,
          border: `1px solid ${T.cardBorder}`,
          borderRadius: '20px',
          padding: '60px 40px',
          textAlign: 'center',
          maxWidth: '400px',
          width: '100%',
        }}>
          <CheckCircle size={64} color="#22c55e" style={{ marginBottom: '20px' }} />
          <h2 style={{ color: T.text, marginBottom: '10px', fontSize: '24px' }}>Thank You!</h2>
          <p style={{ color: T.textMuted, fontSize: '15px' }}>Your response has been recorded.</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: T.bg, fontFamily: "'Plus Jakarta Sans','Inter',sans-serif", transition: 'background 0.4s' }}>
      {/* Theme Toggle Button */}
      <div style={{
        position: 'fixed',
        top: 0,
        right: 0,
        padding: '16px',
        zIndex: 100,
      }}>
        <button
          onClick={toggleTheme}
          style={{
            width: '40px',
            height: '40px',
            borderRadius: '50%',
            border: `1px solid ${T.cardBorder}`,
            background: T.card,
            color: T.textMuted,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.2s',
          }}
        >
          {isDark ? <Sun size={18} /> : <Moon size={18} />}
        </button>
      </div>

      {/* Form Container */}
      <div style={{ maxWidth: '640px', margin: '0 auto', padding: '80px 20px 40px' }}>
        {/* Header */}
        <div style={{
          background: T.card,
          border: `1px solid ${T.cardBorder}`,
          borderRadius: '16px',
          padding: '32px',
          marginBottom: '24px',
        }}>
          <h1 style={{ color: T.text, fontSize: '28px', fontWeight: 800, marginBottom: '8px' }}>
            {form.title}
          </h1>
          {form.description && (
            <p style={{ color: T.textMuted, fontSize: '15px', lineHeight: 1.6 }}>
              {form.description}
            </p>
          )}
        </div>

        {/* Form Fields */}
        <form onSubmit={handleSubmit}>
          {form.fields.map((field) => (
            <div
              key={field._id}
              style={{
                background: T.card,
                border: `1px solid ${T.cardBorder}`,
                borderRadius: '16px',
                padding: '24px',
                marginBottom: '16px',
              }}
            >
              <label style={{ display: 'block', color: T.text, fontSize: '15px', fontWeight: 600, marginBottom: '10px' }}>
                {field.label}
                {field.required && <span style={{ color: T.danger, marginLeft: '4px' }}>*</span>}
              </label>

              {/* Text Input */}
              {field.type === 'text' && (
                <input
                  type="text"
                  required={field.required}
                  placeholder={field.placeholder || ''}
                  value={answers[field._id] || ''}
                  onChange={(e) => handleInputChange(field._id, e.target.value)}
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    background: T.inputBg,
                    border: `1px solid ${T.inputBorder}`,
                    borderRadius: '10px',
                    color: T.text,
                    fontSize: '14px',
                    outline: 'none',
                    boxSizing: 'border-box',
                  }}
                />
              )}

              {/* Email */}
              {field.type === 'email' && (
                <input
                  type="email"
                  required={field.required}
                  placeholder={field.placeholder || 'email@example.com'}
                  value={answers[field._id] || ''}
                  onChange={(e) => handleInputChange(field._id, e.target.value)}
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    background: T.inputBg,
                    border: `1px solid ${T.inputBorder}`,
                    borderRadius: '10px',
                    color: T.text,
                    fontSize: '14px',
                    outline: 'none',
                    boxSizing: 'border-box',
                  }}
                />
              )}

              {/* Number */}
              {field.type === 'number' && (
                <input
                  type="number"
                  required={field.required}
                  min={field.min}
                  max={field.max}
                  value={answers[field._id] || ''}
                  onChange={(e) => handleInputChange(field._id, e.target.value)}
                  onWheel={(e) => e.currentTarget.blur()}
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    background: T.inputBg,
                    border: `1px solid ${T.inputBorder}`,
                    borderRadius: '10px',
                    color: T.text,
                    fontSize: '14px',
                    outline: 'none',
                    boxSizing: 'border-box',
                  }}
                />
              )}

              {/* Phone */}
              {field.type === 'phone' && (
                <input
                  type="tel"
                  required={field.required}
                  placeholder="1234567890"
                  maxLength={10}
                  value={answers[field._id] || ''}
                  onChange={(e) => handleInputChange(field._id, e.target.value.replace(/\D/g, '').slice(0, 10))}
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    background: T.inputBg,
                    border: `1px solid ${T.inputBorder}`,
                    borderRadius: '10px',
                    color: T.text,
                    fontSize: '14px',
                    outline: 'none',
                    boxSizing: 'border-box',
                  }}
                />
              )}

              {/* Numerical Codes */}
              {field.type === 'numerical codes' && (
                <input
                  type="text"
                  required={field.required}
                  placeholder={field.digitLimit ? `${field.digitLimit} digits` : 'Enter code'}
                  maxLength={field.digitLimit}
                  value={answers[field._id] || ''}
                  onChange={(e) => handleInputChange(field._id, e.target.value.replace(/\D/g, '').slice(0, field.digitLimit || 20))}
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    background: T.inputBg,
                    border: `1px solid ${T.inputBorder}`,
                    borderRadius: '10px',
                    color: T.text,
                    fontSize: '14px',
                    outline: 'none',
                    boxSizing: 'border-box',
                    letterSpacing: '4px',
                    fontFamily: 'monospace',
                  }}
                />
              )}

              {/* Textarea */}
              {field.type === 'textarea' && (
                <>
                  <textarea
                    required={field.required}
                    placeholder={field.placeholder || ''}
                    rows={4}
                    value={answers[field._id] || ''}
                    onChange={(e) => handleInputChange(field._id, e.target.value)}
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      background: T.inputBg,
                      border: `1px solid ${T.inputBorder}`,
                      borderRadius: '10px',
                      color: T.text,
                      fontSize: '14px',
                      outline: 'none',
                      resize: 'vertical',
                      boxSizing: 'border-box',
                      fontFamily: 'inherit',
                    }}
                  />
                  {field.wordLimit && (
                    <p style={{ fontSize: '11px', color: T.textSubtle, marginTop: '4px', textAlign: 'right' }}>
                      {(answers[field._id] || '').split(/\s+/).filter(Boolean).length} / {field.wordLimit} words
                    </p>
                  )}
                </>
              )}

              {/* Dropdown */}
              {field.type === 'dropdown' && (
                <select
                  required={field.required}
                  value={answers[field._id] || ''}
                  onChange={(e) => handleInputChange(field._id, e.target.value)}
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    background: T.inputBg,
                    border: `1px solid ${T.inputBorder}`,
                    borderRadius: '10px',
                    color: T.text,
                    fontSize: '14px',
                    outline: 'none',
                    boxSizing: 'border-box',
                    cursor: 'pointer',
                  }}
                >
                  <option value="">Select an option</option>
                  {(field.options || []).map((opt, i) => (
                    <option key={i} value={opt}>{opt}</option>
                  ))}
                </select>
              )}

              {/* Radio */}
              {field.type === 'radio' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {(field.options || []).map((opt, i) => (
                    <label key={i} style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', color: T.textMuted, fontSize: '14px' }}>
                      <input
                        type="radio"
                        name={field._id}
                        value={opt}
                        required={field.required}
                        checked={answers[field._id] === opt}
                        onChange={(e) => handleInputChange(field._id, e.target.value)}
                        style={{ accentColor: T.accent }}
                      />
                      {opt}
                    </label>
                  ))}
                </div>
              )}

              {/* Checkbox */}
              {field.type === 'checkbox' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {(field.options || []).map((opt, i) => (
                    <label key={i} style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', color: T.textMuted, fontSize: '14px' }}>
                      <input
                        type="checkbox"
                        value={opt}
                        checked={(answers[field._id] || []).includes(opt)}
                        onChange={(e) => {
                          const current = answers[field._id] || [];
                          const newVal = e.target.checked
                            ? [...current, opt]
                            : current.filter((v: string) => v !== opt);
                          handleInputChange(field._id, newVal);
                        }}
                        style={{ accentColor: T.accent }}
                      />
                      {opt}
                    </label>
                  ))}
                </div>
              )}

              {/* Date */}
              {field.type === 'date' && (
                <input
                  type="date"
                  required={field.required}
                  min={field.minDate}
                  max={field.maxDate}
                  value={answers[field._id] || ''}
                  onChange={(e) => handleInputChange(field._id, e.target.value)}
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    background: T.inputBg,
                    border: `1px solid ${T.inputBorder}`,
                    borderRadius: '10px',
                    color: T.text,
                    fontSize: '14px',
                    outline: 'none',
                    boxSizing: 'border-box',
                  }}
                />
              )}

              {/* File */}
              {field.type === 'file' && (
                <input
                  type="file"
                  required={field.required}
                  accept={field.allowedTypes?.includes('image') ? 'image/*' : field.allowedTypes?.includes('pdf') ? '.pdf' : undefined}
                  onChange={(e) => handleInputChange(field._id, e.target.files?.[0])}
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    background: T.inputBg,
                    border: `1px solid ${T.inputBorder}`,
                    borderRadius: '10px',
                    color: T.text,
                    fontSize: '14px',
                    outline: 'none',
                    boxSizing: 'border-box',
                  }}
                />
              )}
            </div>
          ))}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={submitting}
            style={{
              width: '100%',
              padding: '14px',
              borderRadius: '12px',
              border: 'none',
              background: T.buttonGradient,
              color: 'white',
              fontSize: '16px',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              boxShadow: `0 4px 20px ${T.accentGlow}`,
              opacity: submitting ? 0.7 : 1,
              transition: 'all 0.2s',
            }}
          >
            <Send size={18} />
            {submitting ? 'Submitting...' : 'Submit'}
          </button>
        </form>

        {/* Footer */}
        <p style={{ textAlign: 'center', color: T.textSubtle, fontSize: '12px', marginTop: '32px' }}>
          Powered by Formingo
        </p>
      </div>
    </div>
  );
}