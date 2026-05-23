import React from 'react';
import { Link } from 'react-router-dom';

export default function GigCard({ gig }) {
  return (
    <Link
      to={`/gigs/${gig.slug}`}
      style={{ textDecoration: 'none', display: 'block' }}
    >
      <div
        className="af-card"
        style={{ overflow: 'hidden', cursor: 'pointer', height: '100%' }}
        onMouseEnter={e => {
          e.currentTarget.style.transform = 'translateY(-4px)';
          e.currentTarget.style.boxShadow = 'var(--card-shadow-hover)';
        }}
        onMouseLeave={e => {
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.boxShadow = 'var(--card-shadow)';
        }}
      >
        {}
        <div style={{ position: 'relative', overflow: 'hidden' }}>
          <img
            src={`https://picsum.photos/seed/${gig._id}/400/250`}
            alt={gig.title}
            style={{ width: '100%', height: 176, objectFit: 'cover', display: 'block', transition: 'transform 0.4s' }}
            onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.04)'}
            onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
          />
          {}
          {gig.category_id?.name && (
            <span style={{
              position: 'absolute', top: 10, left: 10,
              background: 'rgba(99,102,241,0.85)',
              backdropFilter: 'blur(8px)',
              color: '#fff', fontSize: 10, fontWeight: 700,
              padding: '3px 9px', borderRadius: 99,
              letterSpacing: '0.4px', textTransform: 'uppercase',
              fontFamily: 'DM Sans, sans-serif',
            }}>{gig.category_id.name}</span>
          )}
        </div>

        {}
        <div style={{ padding: '14px 16px' }}>
          {}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
            <div style={{
              width: 28, height: 28, borderRadius: '50%',
              background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 11, fontWeight: 800, color: '#fff',
              fontFamily: 'Syne, sans-serif', flexShrink: 0,
            }}>
              {gig.provider_id?.name?.[0]?.toUpperCase() || 'P'}
            </div>
            <span style={{ fontSize: 12, color: 'var(--text2)', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {gig.provider_id?.name || 'Provider'}
            </span>
          </div>

          {}
          <h3 style={{
            fontSize: 14, fontWeight: 600, color: 'var(--text)',
            lineHeight: 1.45, marginBottom: 12,
            display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden',
            fontFamily: 'DM Sans, sans-serif',
          }}>{gig.title}</h3>

          {}
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            paddingTop: 12, borderTop: '1px solid var(--border)',
          }}>
            {}
            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <span style={{ color: '#f59e0b', fontSize: 13 }}>★</span>
              <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text)' }}>
                {gig.rating_avg > 0 ? gig.rating_avg.toFixed(1) : 'New'}
              </span>
              {gig.total_reviews > 0 && (
                <span style={{ fontSize: 11, color: 'var(--text3)' }}>({gig.total_reviews})</span>
              )}
            </div>

            {}
            <div style={{ textAlign: 'right' }}>
              <span style={{ fontSize: 10, color: 'var(--text3)' }}>From </span>
              <span style={{ fontSize: 15, fontWeight: 800, color: 'var(--brand)', fontFamily: 'Syne, sans-serif' }}>
                ${gig.starting_price || '—'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}