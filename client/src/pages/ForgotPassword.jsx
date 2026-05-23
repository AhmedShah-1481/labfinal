import React from 'react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

export default function ForgotPassword() {
  const [step, setStep] = useState('request'); 
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [devToken, setDevToken] = useState('');

  const handleRequest = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/auth/forgot-password', { email });
      if (res.data.dev_token) setDevToken(res.data.dev_token);
      setStep('sent');
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (e) => {
    e.preventDefault();
    setError('');
    if (password !== confirm) return setError('Passwords do not match.');
    if (password.length < 6) return setError('Password must be at least 6 characters.');
    setLoading(true);
    try {
      await api.post('/auth/reset-password', { token, password });
      setStep('done');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid or expired token. Please request a new one.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="af-page" style={{
      minHeight: '100vh', background: 'var(--bg)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 20px',
      position: 'relative',
    }}>
      <div style={{ position: 'fixed', top: -100, right: -100, width: 500, height: 500, borderRadius: '50%', background: 'radial-gradient(circle, rgba(99,102,241,0.07) 0%, transparent 70%)', pointerEvents: 'none' }} />

      <div style={{ width: '100%', maxWidth: 440, position: 'relative' }}>
        <div className="af-card" style={{ padding: '40px 36px' }}>

          {}
          {step === 'request' && (
            <>
              <div style={{ textAlign: 'center', marginBottom: 32 }}>
                <div style={{ fontSize: 44, marginBottom: 16 }}>🔑</div>
                <h1 style={{ fontFamily: 'Syne, sans-serif', fontSize: 24, fontWeight: 800, color: 'var(--text)', margin: '0 0 8px' }}>
                  Forgot your password?
                </h1>
                <p style={{ fontSize: 14, color: 'var(--text3)', margin: 0 }}>Enter your email and we'll send you a reset link.</p>
              </div>
              {error && <div className="af-toast af-toast-error" style={{ marginBottom: 20 }}>⚠️ {error}</div>}
              <form onSubmit={handleRequest}>
                <div style={{ marginBottom: 20 }}>
                  <label className="af-label">Email address</label>
                  <input type="email" required value={email} onChange={e => setEmail(e.target.value)}
                    className="af-input" placeholder="you@example.com" />
                </div>
                <button type="submit" disabled={loading} className="af-btn-primary" style={{ width: '100%', padding: '13px', fontSize: 15 }}>
                  {loading ? 'Sending…' : 'Send Reset Link →'}
                </button>
              </form>
            </>
          )}

          {/* ── Step 2: Sent ── */}
          {step === 'sent' && (
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 52, marginBottom: 16 }}>📧</div>
              <h2 style={{ fontFamily: 'Syne, sans-serif', fontSize: 22, fontWeight: 800, color: 'var(--text)', margin: '0 0 10px' }}>
                Check your email
              </h2>
              <p style={{ fontSize: 14, color: 'var(--text3)', margin: '0 0 24px', lineHeight: 1.6 }}>
                If an account exists for <strong style={{ color: 'var(--text2)' }}>{email}</strong>, a reset link has been sent.
              </p>

              {devToken && (
                <div style={{
                  background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.25)',
                  borderRadius: 12, padding: '16px', marginBottom: 16, textAlign: 'left',
                }}>
                  <p style={{ fontSize: 11, fontWeight: 700, color: '#d97706', margin: '0 0 8px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    ⚠️ DEV MODE — Token (remove in production)
                  </p>
                  <p style={{ fontSize: 11, color: '#d97706', fontFamily: 'monospace', wordBreak: 'break-all', margin: '0 0 10px' }}>{devToken}</p>
                  <button onClick={() => { setToken(devToken); setStep('reset'); }}
                    className="af-btn-warning" style={{ fontSize: 12 }}>
                    Use this token →
                  </button>
                </div>
              )}

              <button onClick={() => setStep('reset')} className="af-btn-ghost" style={{ width: '100%', padding: '12px' }}>
                I have a reset token
              </button>
            </div>
          )}

          {/* ── Step 3: Reset ── */}
          {step === 'reset' && (
            <>
              <div style={{ textAlign: 'center', marginBottom: 32 }}>
                <div style={{ fontSize: 44, marginBottom: 16 }}>🔒</div>
                <h1 style={{ fontFamily: 'Syne, sans-serif', fontSize: 24, fontWeight: 800, color: 'var(--text)', margin: '0 0 8px' }}>
                  Set new password
                </h1>
                <p style={{ fontSize: 14, color: 'var(--text3)', margin: 0 }}>
                  Enter the token from your email and choose a new password.
                </p>
              </div>
              {error && <div className="af-toast af-toast-error" style={{ marginBottom: 20 }}>⚠️ {error}</div>}
              <form onSubmit={handleReset}>
                <div style={{ marginBottom: 14 }}>
                  <label className="af-label">Reset Token</label>
                  <input type="text" required value={token} onChange={e => setToken(e.target.value)}
                    className="af-input" placeholder="Paste token from email"
                    style={{ fontFamily: 'monospace' }} />
                </div>
                <div style={{ marginBottom: 14 }}>
                  <label className="af-label">New Password</label>
                  <input type="password" required value={password} onChange={e => setPassword(e.target.value)}
                    className="af-input" placeholder="Min. 6 characters, 1 uppercase, 1 number" />
                </div>
                <div style={{ marginBottom: 24 }}>
                  <label className="af-label">Confirm Password</label>
                  <input type="password" required value={confirm} onChange={e => setConfirm(e.target.value)}
                    className="af-input" placeholder="Repeat new password" />
                </div>
                <button type="submit" disabled={loading} className="af-btn-primary" style={{ width: '100%', padding: '13px', fontSize: 15 }}>
                  {loading ? 'Resetting…' : 'Reset Password →'}
                </button>
              </form>
            </>
          )}

          {/* ── Step 4: Done ── */}
          {step === 'done' && (
            <div style={{ textAlign: 'center', padding: '16px 0' }}>
              <div style={{ fontSize: 52, marginBottom: 16 }}>✅</div>
              <h2 style={{ fontFamily: 'Syne, sans-serif', fontSize: 24, fontWeight: 800, color: 'var(--text)', margin: '0 0 10px' }}>
                Password reset!
              </h2>
              <p style={{ fontSize: 14, color: 'var(--text3)', margin: '0 0 28px', lineHeight: 1.6 }}>
                Your password has been updated. You can now log in with your new password.
              </p>
              <Link to="/login" className="af-btn-primary" style={{ textDecoration: 'none', display: 'inline-flex', padding: '12px 32px', fontSize: 14 }}>
                Go to Login →
              </Link>
            </div>
          )}

          {step !== 'done' && (
            <p style={{ textAlign: 'center', fontSize: 13, color: 'var(--text3)', marginTop: 24, marginBottom: 0 }}>
              <Link to="/login" style={{ color: '#6366f1', fontWeight: 600, textDecoration: 'none' }}>← Back to Login</Link>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}