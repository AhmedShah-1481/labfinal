import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [dark, setDark] = useState(() => localStorage.getItem('theme') === 'dark');
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    localStorage.setItem('theme', dark ? 'dark' : 'light');
  }, [dark]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const dashboardPath = () => {
    if (!user) return '/login';
    if (user.role === 'client') return '/client/dashboard';
    if (user.role === 'provider') return '/provider/dashboard';
    if (user.role === 'moderator') return '/moderator';
    if (user.role === 'admin' || user.role === 'superadmin') return '/admin';
    return '/';
  };

  return (
    <nav style={{
      background: 'var(--surface)',
      borderBottom: '1px solid var(--border)',
      position: 'sticky',
      top: 0,
      zIndex: 50,
      backdropFilter: 'blur(12px)',
    }}>
      <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 64 }}>
        {}
        <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{
            width: 32, height: 32, borderRadius: 10,
            background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 16, fontWeight: 800, color: '#fff',
            fontFamily: 'Syne, sans-serif',
            boxShadow: '0 4px 12px rgba(99,102,241,0.35)',
          }}>A</div>
          <span style={{ fontFamily: 'Syne, sans-serif', fontSize: 18, fontWeight: 800, color: 'var(--text)', letterSpacing: '-0.5px' }}>
            AdFlow <span style={{ color: '#6366f1' }}>Pro</span>
          </span>
        </Link>

        {}
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <NavLink to="/explore">Explore</NavLink>
          <NavLink to="/categories">Categories</NavLink>

          {user && <NavLink to={dashboardPath()}>Dashboard</NavLink>}

          {}
          <div style={{ width: 1, height: 20, background: 'var(--border)', margin: '0 8px' }} />

          {}
          <button
            onClick={() => setDark(d => !d)}
            title={dark ? 'Switch to light mode' : 'Switch to dark mode'}
            style={{
              width: 36, height: 36, borderRadius: 10,
              background: 'var(--surface2)', border: '1px solid var(--border)',
              cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 16, transition: 'all 0.2s',
            }}
          >{dark ? '☀️' : '🌙'}</button>

          {user ? (
            <button
              onClick={handleLogout}
              style={{
                marginLeft: 8,
                background: 'rgba(244,63,94,0.08)',
                color: '#e11d48',
                border: '1px solid rgba(244,63,94,0.2)',
                borderRadius: 10, padding: '8px 16px',
                fontSize: 13, fontWeight: 600, cursor: 'pointer',
                transition: 'all 0.2s', fontFamily: 'DM Sans, sans-serif',
              }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(244,63,94,0.14)'}
              onMouseLeave={e => e.currentTarget.style.background = 'rgba(244,63,94,0.08)'}
            >
              Logout
            </button>
          ) : (
            <div style={{ display: 'flex', gap: 8, marginLeft: 8 }}>
              <Link to="/login" style={{
                color: 'var(--text2)', fontSize: 13, fontWeight: 500,
                textDecoration: 'none', padding: '8px 14px',
                border: '1px solid var(--border)', borderRadius: 10,
                transition: 'all 0.2s', background: 'transparent',
              }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--brand)'; e.currentTarget.style.color = 'var(--brand)'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text2)'; }}
              >Login</Link>
              <Link to="/register" className="af-btn-primary" style={{
                textDecoration: 'none', padding: '8px 18px', fontSize: 13,
                display: 'inline-flex', alignItems: 'center',
              }}>Sign Up</Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}

function NavLink({ to, children }) {
  return (
    <Link to={to} style={{
      color: 'var(--text2)',
      textDecoration: 'none',
      fontSize: 13,
      fontWeight: 500,
      padding: '6px 12px',
      borderRadius: 8,
      transition: 'all 0.2s',
    }}
      onMouseEnter={e => { e.currentTarget.style.color = 'var(--brand)'; e.currentTarget.style.background = 'var(--brand-glow)'; }}
      onMouseLeave={e => { e.currentTarget.style.color = 'var(--text2)'; e.currentTarget.style.background = 'transparent'; }}
    >
      {children}
    </Link>
  );
}