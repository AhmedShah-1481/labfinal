import React from 'react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import GigCard from '../components/GigCard';

const CATEGORY_ICONS = ['🎨', '💻', '✍️', '📈', '🎬', '🎵', '📸', '🛠️', '📊', '🌐'];

export default function Home() {
  const [featuredGigs, setFeaturedGigs] = useState([]);
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    api.get('/gigs?limit=8').then(r => setFeaturedGigs(r.data.gigs || []));
    api.get('/categories').then(r => setCategories(r.data || []));
  }, []);

  return (
    <div className="af-page" style={{ minHeight: '100vh', background: 'var(--bg)' }}>

      {}
      <section style={{
        background: 'linear-gradient(160deg, var(--hero-from) 0%, var(--hero-to) 100%)',
        padding: '80px 20px 72px',
        position: 'relative',
        overflow: 'hidden',
      }}>
        {}
        <div style={{
          position: 'absolute', top: -80, right: -80,
          width: 400, height: 400, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(99,102,241,0.12) 0%, transparent 70%)',
          pointerEvents: 'none',
        }} />
        <div style={{
          position: 'absolute', bottom: -60, left: -60,
          width: 300, height: 300, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(139,92,246,0.1) 0%, transparent 70%)',
          pointerEvents: 'none',
        }} />

        <div style={{ maxWidth: 700, margin: '0 auto', textAlign: 'center', position: 'relative' }}>
          {}
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 8,
            background: 'rgba(99,102,241,0.1)',
            border: '1px solid rgba(99,102,241,0.2)',
            borderRadius: 99, padding: '5px 14px',
            fontSize: 12, fontWeight: 600, color: '#6366f1',
            letterSpacing: '0.5px', marginBottom: 24,
            fontFamily: 'DM Sans, sans-serif',
          }}>
            ✦ Trusted Gig Marketplace
          </div>

          <h1 style={{
            fontFamily: 'Syne, sans-serif',
            fontSize: 'clamp(36px, 6vw, 60px)',
            fontWeight: 800,
            color: 'var(--text)',
            lineHeight: 1.1,
            marginBottom: 20,
            letterSpacing: '-1px',
          }}>
            Find the perfect<br />
            <span style={{
              background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}>freelance service</span>
          </h1>

          <p style={{ fontSize: 18, color: 'var(--text2)', marginBottom: 36, lineHeight: 1.6, fontWeight: 300 }}>
            Top-rated professionals ready to help you grow
          </p>

          {}
          <div style={{
            display: 'flex', alignItems: 'center',
            background: 'var(--surface)',
            border: '1px solid var(--border2)',
            borderRadius: 16, overflow: 'hidden',
            maxWidth: 560, margin: '0 auto 28px',
            boxShadow: '0 8px 32px rgba(99,102,241,0.1)',
          }}>
            <span style={{ padding: '0 16px', fontSize: 18, color: 'var(--text3)' }}>🔍</span>
            <input
              type="text"
              placeholder="Search for any service..."
              style={{
                flex: 1, padding: '16px 0', fontSize: 15,
                background: 'transparent', border: 'none', outline: 'none',
                color: 'var(--text)', fontFamily: 'DM Sans, sans-serif',
              }}
              onKeyDown={e => { if (e.key === 'Enter') window.location.href = `/explore?search=${e.target.value}`; }}
            />
            <Link
              to="/explore"
              style={{
                background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                color: '#fff', padding: '14px 24px',
                fontSize: 14, fontWeight: 700,
                textDecoration: 'none', whiteSpace: 'nowrap',
                fontFamily: 'Syne, sans-serif', letterSpacing: '0.3px',
                transition: 'opacity 0.2s',
              }}
            >Search</Link>
          </div>

          {}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
            {['Logo Design', 'Web Development', 'Content Writing', 'SEO'].map(t => (
              <Link key={t} to={`/explore?search=${t}`} style={{
                color: '#6366f1', fontSize: 12, fontWeight: 500,
                textDecoration: 'none',
                border: '1px solid rgba(99,102,241,0.25)',
                background: 'rgba(99,102,241,0.06)',
                padding: '5px 14px', borderRadius: 99,
                transition: 'all 0.2s',
              }}
                onMouseEnter={e => { e.currentTarget.style.background = 'rgba(99,102,241,0.14)'; e.currentTarget.style.borderColor = 'rgba(99,102,241,0.4)'; }}
                onMouseLeave={e => { e.currentTarget.style.background = 'rgba(99,102,241,0.06)'; e.currentTarget.style.borderColor = 'rgba(99,102,241,0.25)'; }}
              >{t}</Link>
            ))}
          </div>
        </div>
      </section>

      {}
      <section style={{ maxWidth: 1280, margin: '0 auto', padding: '64px 20px 0' }}>
        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 28 }}>
          <h2 style={{ fontFamily: 'Syne, sans-serif', fontSize: 24, fontWeight: 800, color: 'var(--text)', margin: 0 }}>
            Browse by Category
          </h2>
          <Link to="/categories" style={{ fontSize: 13, color: '#6366f1', textDecoration: 'none', fontWeight: 500 }}>
            View all →
          </Link>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 14 }}>
          {categories.map((cat, idx) => (
            <Link
              key={cat._id}
              to={`/explore?category=${cat._id}`}
              style={{ textDecoration: 'none' }}
            >
              <div
                className="af-card"
                style={{ padding: '20px 12px', textAlign: 'center', cursor: 'pointer' }}
                onMouseEnter={e => {
                  e.currentTarget.style.transform = 'translateY(-3px)';
                  e.currentTarget.style.borderColor = 'rgba(99,102,241,0.4)';
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.borderColor = 'var(--border)';
                }}
              >
                <div style={{ fontSize: 28, marginBottom: 8 }}>{CATEGORY_ICONS[idx % CATEGORY_ICONS.length]}</div>
                <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--text)', lineHeight: 1.3, margin: 0 }}>{cat.name}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {}
      <section style={{ maxWidth: 1280, margin: '0 auto', padding: '56px 20px' }}>
        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 28 }}>
          <h2 style={{ fontFamily: 'Syne, sans-serif', fontSize: 24, fontWeight: 800, color: 'var(--text)', margin: 0 }}>
            Featured Services
          </h2>
          <Link to="/explore" style={{ fontSize: 13, color: '#6366f1', textDecoration: 'none', fontWeight: 500 }}>
            Explore all →
          </Link>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 20 }}>
          {featuredGigs.map(gig => <GigCard key={gig._id} gig={gig} />)}
        </div>

        <div style={{ textAlign: 'center', marginTop: 40 }}>
          <Link to="/explore" className="af-btn-primary" style={{
            textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 8, padding: '13px 32px', fontSize: 15,
          }}>
            Explore All Services ↗
          </Link>
        </div>
      </section>

      {}
      <section style={{
        background: 'var(--surface)',
        borderTop: '1px solid var(--border)',
        borderBottom: '1px solid var(--border)',
        padding: '56px 20px',
      }}>
        <div style={{ maxWidth: 1000, margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 32 }}>
          {[
            { icon: '🔒', title: 'Secure Escrow Payments', desc: 'Your money is held safely until the job is done to your satisfaction.' },
            { icon: '⭐', title: 'Verified Professionals', desc: 'Every provider is reviewed and verified before listing their services.' },
            { icon: '🔄', title: 'Satisfaction Guarantee', desc: 'Not happy? Request revisions or get a full refund through our dispute system.' },
          ].map(item => (
            <div key={item.title} style={{ textAlign: 'center', padding: '0 16px' }}>
              <div style={{
                width: 60, height: 60, borderRadius: 16,
                background: 'linear-gradient(135deg, rgba(99,102,241,0.1), rgba(139,92,246,0.08))',
                border: '1px solid rgba(99,102,241,0.15)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 26, margin: '0 auto 16px',
              }}>{item.icon}</div>
              <h3 style={{ fontFamily: 'Syne, sans-serif', fontSize: 16, fontWeight: 700, color: 'var(--text)', marginBottom: 10 }}>{item.title}</h3>
              <p style={{ fontSize: 14, color: 'var(--text2)', lineHeight: 1.65, margin: 0 }}>{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {}
      <footer style={{
        background: 'var(--surface2)',
        borderTop: '1px solid var(--border)',
        padding: '48px 20px 32px',
      }}>
        <div style={{ maxWidth: 1280, margin: '0 auto' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 32, marginBottom: 40 }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                <div style={{
                  width: 28, height: 28, borderRadius: 8,
                  background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 14, fontWeight: 800, color: '#fff', fontFamily: 'Syne, sans-serif',
                }}>A</div>
                <span style={{ fontFamily: 'Syne, sans-serif', fontSize: 16, fontWeight: 800, color: 'var(--text)' }}>
                  AdFlow <span style={{ color: '#6366f1' }}>Pro</span>
                </span>
              </div>
              <p style={{ fontSize: 13, color: 'var(--text3)', margin: 0, maxWidth: 200, lineHeight: 1.6 }}>
                Your trusted gig marketplace for quality services.
              </p>
            </div>
            <div style={{ display: 'flex', gap: 48 }}>
              <div>
                <p style={{ fontSize: 12, fontWeight: 700, color: 'var(--text)', marginBottom: 12, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Company</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <FooterLink to="/faq">FAQ</FooterLink>
                  <FooterLink to="/contact">Contact</FooterLink>
                </div>
              </div>
              <div>
                <p style={{ fontSize: 12, fontWeight: 700, color: 'var(--text)', marginBottom: 12, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Legal</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <FooterLink to="/terms">Terms</FooterLink>
                  <FooterLink to="/privacy">Privacy</FooterLink>
                </div>
              </div>
            </div>
          </div>
          <div style={{ borderTop: '1px solid var(--border)', paddingTop: 24, textAlign: 'center' }}>
            <p style={{ fontSize: 12, color: 'var(--text3)', margin: 0 }}>
              © {new Date().getFullYear()} AdFlow Pro. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

function FooterLink({ to, children }) {
  return (
    <Link to={to} style={{ fontSize: 13, color: 'var(--text2)', textDecoration: 'none', transition: 'color 0.2s' }}
      onMouseEnter={e => e.currentTarget.style.color = '#6366f1'}
      onMouseLeave={e => e.currentTarget.style.color = 'var(--text2)'}
    >{children}</Link>
  );
}