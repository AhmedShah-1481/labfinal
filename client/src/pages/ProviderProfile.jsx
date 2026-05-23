import React from 'react';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../services/api';
import GigCard from '../components/GigCard';

function StarRating({ rating }) {
  const stars = Math.round(rating);
  return (
    <span style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
      {[1,2,3,4,5].map(i => (
        <span key={i} style={{ fontSize: 14, color: i <= stars ? '#f59e0b' : 'var(--border2)' }}>★</span>
      ))}
    </span>
  );
}

export default function ProviderProfile() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('gigs');

  useEffect(() => {
    api.get(`/profiles/provider/${id}`)
      .then(r => setData(r.data))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)' }}>
      <div className="af-spin" />
    </div>
  );
  if (!data) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)' }}>
      <div className="af-empty"><div className="af-empty-icon">😕</div><div className="af-empty-title">Provider not found</div></div>
    </div>
  );

  const { user, profile, gigs, reviews } = data;

  return (
    <div className="af-page" style={{ minHeight: '100vh', background: 'var(--bg)', paddingBottom: 60 }}>
      {}
      <div style={{ height: 120, background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', position: 'relative' }}>
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(circle at 80% 50%, rgba(255,255,255,0.08) 0%, transparent 60%)' }} />
      </div>

      <div style={{ maxWidth: 1060, margin: '0 auto', padding: '0 20px' }}>
        {}
        <div className="af-card" style={{ padding: '24px 28px', marginTop: -52, marginBottom: 32, display: 'flex', alignItems: 'flex-start', gap: 20, flexWrap: 'wrap' }}>
          <div style={{
            width: 80, height: 80, borderRadius: '50%', flexShrink: 0,
            background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 30, fontWeight: 800, color: '#fff', fontFamily: 'Syne, sans-serif',
            border: '3px solid var(--surface)', boxShadow: '0 4px 20px rgba(99,102,241,0.3)',
          }}>
            {(profile?.display_name || user.name).charAt(0).toUpperCase()}
          </div>
          <div style={{ flex: 1, minWidth: 200 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10, marginBottom: 6 }}>
              <h1 style={{ fontFamily: 'Syne, sans-serif', fontSize: 22, fontWeight: 800, color: 'var(--text)', margin: 0 }}>
                {profile?.display_name || user.name}
              </h1>
              {profile?.is_verified && (
                <span className="af-badge af-badge-active">✓ Verified Seller</span>
              )}
            </div>
            {profile?.business_name && (
              <p style={{ fontSize: 13, color: 'var(--text3)', margin: '0 0 8px' }}>{profile.business_name}</p>
            )}
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 16, fontSize: 13, color: 'var(--text3)' }}>
              {profile?.rating > 0 && (
                <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <StarRating rating={profile.rating} />
                  <strong style={{ color: 'var(--text)' }}>{Number(profile.rating).toFixed(1)}</strong>
                  <span>({reviews.length} review{reviews.length !== 1 ? 's' : ''})</span>
                </span>
              )}
              {profile?.completed_orders > 0 && <span>✅ {profile.completed_orders} completed</span>}
              {profile?.city && <span>📍 {profile.city}</span>}
            </div>
          </div>
          <p style={{ fontSize: 12, color: 'var(--text3)', flexShrink: 0, alignSelf: 'flex-start', paddingTop: 4 }}>
            Member since {new Date(user.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '240px 1fr', gap: 28, alignItems: 'start' }}>
          {}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {profile?.bio && (
              <div className="af-card" style={{ padding: '18px 20px' }}>
                <h3 style={{ fontFamily: 'Syne, sans-serif', fontSize: 13, fontWeight: 700, color: 'var(--text)', margin: '0 0 10px' }}>About</h3>
                <p style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.7, margin: 0 }}>{profile.bio}</p>
              </div>
            )}

            {profile?.skills?.length > 0 && (
              <div className="af-card" style={{ padding: '18px 20px' }}>
                <h3 style={{ fontFamily: 'Syne, sans-serif', fontSize: 13, fontWeight: 700, color: 'var(--text)', margin: '0 0 12px' }}>Skills</h3>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {profile.skills.map(skill => (
                    <span key={skill} style={{
                      background: 'rgba(99,102,241,0.08)', color: '#6366f1',
                      border: '1px solid rgba(99,102,241,0.2)',
                      fontSize: 11, fontWeight: 600, padding: '3px 10px', borderRadius: 99,
                    }}>{skill}</span>
                  ))}
                </div>
              </div>
            )}

            {profile?.portfolio_urls?.length > 0 && (
              <div className="af-card" style={{ padding: '18px 20px' }}>
                <h3 style={{ fontFamily: 'Syne, sans-serif', fontSize: 13, fontWeight: 700, color: 'var(--text)', margin: '0 0 12px' }}>Portfolio</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {profile.portfolio_urls.map((url, i) => (
                    <a key={i} href={url} target="_blank" rel="noopener noreferrer"
                      style={{ fontSize: 12, color: '#6366f1', textDecoration: 'none', wordBreak: 'break-all' }}>
                      🔗 {url.replace(/^https?:\/\//, '').substring(0, 36)}{url.length > 43 ? '…' : ''}
                    </a>
                  ))}
                </div>
              </div>
            )}

            <div className="af-card" style={{ padding: '18px 20px' }}>
              <h3 style={{ fontFamily: 'Syne, sans-serif', fontSize: 13, fontWeight: 700, color: 'var(--text)', margin: '0 0 14px' }}>Stats</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {[
                  ['Active Gigs', gigs.length],
                  ['Completed Orders', profile?.completed_orders || 0],
                  ...(profile?.rating > 0 ? [['Avg Rating', `${Number(profile.rating).toFixed(1)} / 5`]] : []),
                ].map(([label, value]) => (
                  <div key={label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                    <span style={{ color: 'var(--text3)' }}>{label}</span>
                    <span style={{ fontWeight: 700, color: 'var(--text)', fontFamily: 'Syne, sans-serif' }}>{value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {}
          <div>
            <div style={{ display: 'flex', borderBottom: '1px solid var(--border)', marginBottom: 24 }}>
              {['gigs', 'reviews'].map(t => (
                <button key={t} onClick={() => setTab(t)}
                  className={`af-tab ${tab === t ? 'active' : ''}`} style={{ marginRight: 20 }}>
                  {t === 'gigs' ? `Gigs (${gigs.length})` : `Reviews (${reviews.length})`}
                </button>
              ))}
            </div>

            {tab === 'gigs' && (
              gigs.length === 0 ? (
                <div className="af-empty"><div className="af-empty-icon">🎨</div><div className="af-empty-title">No active gigs yet</div></div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 18 }}>
                  {gigs.map(gig => <GigCard key={gig._id} gig={gig} />)}
                </div>
              )
            )}

            {tab === 'reviews' && (
              reviews.length === 0 ? (
                <div className="af-empty"><div className="af-empty-icon">⭐</div><div className="af-empty-title">No reviews yet</div></div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {reviews.map(review => (
                    <div key={review._id} className="af-card" style={{ padding: '18px 22px' }}>
                      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, marginBottom: 10 }}>
                        <div>
                          <p style={{ fontFamily: 'Syne, sans-serif', fontSize: 14, fontWeight: 700, color: 'var(--text)', margin: '0 0 3px' }}>
                            {review.client_id?.name || 'Anonymous'}
                          </p>
                          <p style={{ fontSize: 11, color: 'var(--text3)', margin: 0 }}>
                            {review.gig_id?.title && <span>on "{review.gig_id.title}" · </span>}
                            {new Date(review.created_at).toLocaleDateString()}
                          </p>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
                          <StarRating rating={review.rating} />
                          <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text)', fontFamily: 'Syne, sans-serif' }}>{review.rating}</span>
                        </div>
                      </div>
                      {review.comment && (
                        <p style={{ fontSize: 13, color: 'var(--text2)', margin: 0, lineHeight: 1.65 }}>{review.comment}</p>
                      )}
                    </div>
                  ))}
                </div>
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
}