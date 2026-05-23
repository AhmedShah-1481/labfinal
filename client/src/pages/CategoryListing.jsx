import React from 'react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

const CATEGORY_ICONS = {
  'graphic-design': '🎨',
  'web-development': '💻',
  'content-writing': '✍️',
  'digital-marketing': '📣',
  'video-animation': '🎬',
};
const FALLBACK_ICONS = ['🛠️','📊','🌐','📸','🎵','🧩','📱','🔧','💡','🎯'];

export default function CategoryListing() {
  const [categories, setCategories] = useState([]);
  const [gigCounts, setGigCounts] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/categories'),
      api.get('/gigs?limit=100'),
    ]).then(([catRes, gigRes]) => {
      setCategories(catRes.data || []);
      const counts = {};
      (gigRes.data.gigs || []).forEach(g => {
        const cid = g.category_id?._id || g.category_id;
        counts[cid] = (counts[cid] || 0) + 1;
      });
      setGigCounts(counts);
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)' }}>
      <div className="af-spin" />
    </div>
  );

  return (
    <div className="af-page" style={{ minHeight: '100vh', background: 'var(--bg)', paddingBottom: 60 }}>
      {}
      <div style={{
        background: 'linear-gradient(160deg, var(--hero-from) 0%, var(--hero-to) 100%)',
        padding: '56px 20px 52px', textAlign: 'center', borderBottom: '1px solid var(--border)',
        position: 'relative', overflow: 'hidden',
      }}>
        <div style={{
          position: 'absolute', top: -60, right: -60, width: 300, height: 300, borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(99,102,241,0.1) 0%, transparent 70%)',
          pointerEvents: 'none',
        }} />
        <h1 style={{ fontFamily: 'Syne, sans-serif', fontSize: 36, fontWeight: 800, color: 'var(--text)', margin: '0 0 12px', letterSpacing: '-0.5px' }}>
          Browse by Category
        </h1>
        <p style={{ fontSize: 16, color: 'var(--text2)', margin: 0, fontWeight: 300 }}>
          Find the perfect service for your needs
        </p>
      </div>

      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '48px 20px 0' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 18, marginBottom: 56 }}>
          {categories.map((cat, idx) => (
            <Link key={cat._id} to={`/explore?category=${cat._id}`} style={{ textDecoration: 'none' }}>
              <div
                className="af-card"
                style={{ padding: '32px 20px', textAlign: 'center', cursor: 'pointer' }}
                onMouseEnter={e => {
                  e.currentTarget.style.transform = 'translateY(-5px)';
                  e.currentTarget.style.borderColor = 'rgba(99,102,241,0.4)';
                  e.currentTarget.style.boxShadow = 'var(--card-shadow-hover)';
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.borderColor = 'var(--border)';
                  e.currentTarget.style.boxShadow = 'var(--card-shadow)';
                }}
              >
                <div style={{
                  width: 60, height: 60, borderRadius: 16, margin: '0 auto 16px',
                  background: 'linear-gradient(135deg, rgba(99,102,241,0.1), rgba(139,92,246,0.07))',
                  border: '1px solid rgba(99,102,241,0.15)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28,
                }}>
                  {CATEGORY_ICONS[cat.slug] || FALLBACK_ICONS[idx % FALLBACK_ICONS.length]}
                </div>
                <h3 style={{ fontFamily: 'Syne, sans-serif', fontSize: 14, fontWeight: 700, color: 'var(--text)', margin: '0 0 8px', lineHeight: 1.3 }}>
                  {cat.name}
                </h3>
                <p style={{ fontSize: 12, color: 'var(--text3)', margin: 0 }}>
                  {gigCounts[cat._id] || 0} service{gigCounts[cat._id] !== 1 ? 's' : ''} available
                </p>
              </div>
            </Link>
          ))}
        </div>

        {}
        <div style={{
          background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
          borderRadius: 20, padding: '48px 40px', textAlign: 'center',
          boxShadow: '0 16px 48px rgba(99,102,241,0.3)',
          position: 'relative', overflow: 'hidden',
        }}>
          <div style={{
            position: 'absolute', top: -40, right: -40, width: 200, height: 200, borderRadius: '50%',
            background: 'rgba(255,255,255,0.08)', pointerEvents: 'none',
          }} />
          <h2 style={{ fontFamily: 'Syne, sans-serif', fontSize: 26, fontWeight: 800, color: '#fff', margin: '0 0 10px' }}>
            Can't find what you're looking for?
          </h2>
          <p style={{ color: 'rgba(255,255,255,0.75)', fontSize: 15, margin: '0 0 28px', fontWeight: 300 }}>
            Search across all our services to find exactly what you need.
          </p>
          <Link to="/explore" style={{
            display: 'inline-block', background: '#fff', color: '#6366f1',
            padding: '13px 32px', borderRadius: 12,
            fontFamily: 'Syne, sans-serif', fontSize: 14, fontWeight: 800,
            textDecoration: 'none', transition: 'opacity 0.2s',
            boxShadow: '0 4px 16px rgba(0,0,0,0.15)',
          }}
            onMouseEnter={e => e.currentTarget.style.opacity = '0.9'}
            onMouseLeave={e => e.currentTarget.style.opacity = '1'}
          >
            Explore All Services →
          </Link>
        </div>
      </div>
    </div>
  );
}