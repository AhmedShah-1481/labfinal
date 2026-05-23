import React from 'react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'client' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await register(form.name, form.email, form.password, form.role);
      if (user.role === 'client') navigate('/client/dashboard');
      else navigate('/provider/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="af-page" style={{
      minHeight: '100vh',
      background: 'var(--bg)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '40px 20px',
      position: 'relative',
    }}>
      {}
      <div style={{
        position: 'fixed', top: -100, right: -100,
        width: 500, height: 500, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(99,102,241,0.08) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />

      <div style={{ width: '100%', maxWidth: 460, position: 'relative' }}>
        <div className="af-card" style={{ padding: '40px 36px' }}>
          {}
          <div style={{ textAlign: 'center', marginBottom: 32 }}>
            <div style={{
              width: 52, height: 52, borderRadius: 16,
              background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 24, fontWeight: 800, color: '#fff',
              fontFamily: 'Syne, sans-serif', margin: '0 auto 16px',
              boxShadow: '0 8px 24px rgba(99,102,241,0.35)',
            }}>A</div>
            <h1 style={{ fontFamily: 'Syne, sans-serif', fontSize: 26, fontWeight: 800, color: 'var(--text)', margin: '0 0 6px' }}>
              Create an account
            </h1>
            <p style={{ color: 'var(--text3)', fontSize: 14, margin: 0 }}>Join AdFlow Pro today</p>
          </div>

          {error && (
            <div className="af-toast af-toast-error" style={{ marginBottom: 20 }}>
              ⚠️ {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: 16 }}>
              <label className="af-label">Full Name</label>
              <input type="text" required value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                className="af-input" placeholder="Your name" />
            </div>

            <div style={{ marginBottom: 16 }}>
              <label className="af-label">Email</label>
              <input type="email" required value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
                className="af-input" placeholder="you@example.com" />
            </div>

            <div style={{ marginBottom: 20 }}>
              <label className="af-label">Password</label>
              <input type="password" required minLength={6} value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
                className="af-input" placeholder="Min. 6 characters" />
            </div>

            {}
            <div style={{ marginBottom: 28 }}>
              <label className="af-label">I want to</label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                {[
                  { value: 'client', label: '🛒 Buy Services', desc: 'Find and hire professionals' },
                  { value: 'provider', label: '💼 Sell Services', desc: 'Offer your skills' },
                ].map(opt => (
                  <button
                    type="button" key={opt.value}
                    onClick={() => setForm({ ...form, role: opt.value })}
                    style={{
                      border: `2px solid ${form.role === opt.value ? '#6366f1' : 'var(--border)'}`,
                      borderRadius: 12,
                      padding: '14px 12px',
                      textAlign: 'left',
                      background: form.role === opt.value ? 'rgba(99,102,241,0.07)' : 'var(--surface)',
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                    }}
                  >
                    <p style={{ fontSize: 13, fontWeight: 700, color: 'var(--text)', margin: '0 0 4px', fontFamily: 'Syne, sans-serif' }}>
                      {opt.label}
                    </p>
                    <p style={{ fontSize: 11, color: 'var(--text3)', margin: 0 }}>{opt.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            <button type="submit" disabled={loading} className="af-btn-primary" style={{ width: '100%', padding: '13px', fontSize: 15 }}>
              {loading ? 'Creating account…' : 'Create Account →'}
            </button>
          </form>

          <p style={{ textAlign: 'center', fontSize: 13, color: 'var(--text3)', marginTop: 24, marginBottom: 0 }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: '#6366f1', fontWeight: 600, textDecoration: 'none' }}>Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}