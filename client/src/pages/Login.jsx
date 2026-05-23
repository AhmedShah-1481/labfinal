import React from 'react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      if (user.role === 'client') navigate('/client/dashboard');
      else if (user.role === 'provider') navigate('/provider/dashboard');
      else if (user.role === 'moderator') navigate('/moderator');
      else navigate('/admin');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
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
      position: 'relative', overflow: 'hidden',
    }}>
      {}
      <div style={{
        position: 'fixed', top: -100, right: -100,
        width: 500, height: 500, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(99,102,241,0.08) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />
      <div style={{
        position: 'fixed', bottom: -100, left: -100,
        width: 400, height: 400, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(139,92,246,0.07) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />

      <div style={{ width: '100%', maxWidth: 440, position: 'relative' }}>
        {}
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
              Welcome back
            </h1>
            <p style={{ color: 'var(--text3)', fontSize: 14, margin: 0 }}>Sign in to your AdFlow Pro account</p>
          </div>

          {error && (
            <div className="af-toast af-toast-error" style={{ marginBottom: 20 }}>
              ⚠️ {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: 16 }}>
              <label className="af-label">Email</label>
              <input
                type="email" required
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
                className="af-input"
                placeholder="you@example.com"
              />
            </div>

            <div style={{ marginBottom: 8 }}>
              <label className="af-label">Password</label>
              <input
                type="password" required
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
                className="af-input"
                placeholder="••••••••"
              />
            </div>

            <div style={{ textAlign: 'right', marginBottom: 24 }}>
              <Link to="/forgot-password" style={{ fontSize: 12, color: '#6366f1', textDecoration: 'none', fontWeight: 500 }}>
                Forgot password?
              </Link>
            </div>

            <button type="submit" disabled={loading} className="af-btn-primary" style={{ width: '100%', padding: '13px', fontSize: 15 }}>
              {loading ? 'Signing in…' : 'Sign In →'}
            </button>
          </form>

          <p style={{ textAlign: 'center', fontSize: 13, color: 'var(--text3)', marginTop: 24, marginBottom: 0 }}>
            Don't have an account?{' '}
            <Link to="/register" style={{ color: '#6366f1', fontWeight: 600, textDecoration: 'none' }}>Sign up</Link>
          </p>

          {/* Demo accounts */}
          <div style={{
            marginTop: 24, padding: '14px 16px',
            background: 'var(--surface2)', borderRadius: 12,
            border: '1px solid var(--border)',
          }}>
            <p style={{ fontSize: 11, fontWeight: 700, color: 'var(--text2)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Demo accounts
            </p>
            {[
              ['Admin', 'admin@adflow.com', 'Admin123!'],
              ['Mod', 'mod@adflow.com', 'Mod123!'],
              ['Provider', 'sara@provider.com', 'Pass123!'],
              ['Client', 'client1@adflow.com', 'Pass123!'],
            ].map(([role, email, pass]) => (
              <div key={role} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text3)', marginBottom: 3 }}>
                <span style={{ color: '#6366f1', fontWeight: 600 }}>{role}:</span>
                <span>{email} / {pass}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}