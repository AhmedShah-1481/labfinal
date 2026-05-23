import React from 'react';
import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../hooks/useAuth';

export default function GigDetail() {
  const { slug } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [selectedPkg, setSelectedPkg] = useState(null);
  const [requirements, setRequirements] = useState('');
  const [loading, setLoading] = useState(true);
  const [ordering, setOrdering] = useState(false);
  const [orderMsg, setOrderMsg] = useState('');

  useEffect(() => {
    api.get(`/gigs/${slug}`).then(r => {
      setData(r.data);
      if (r.data.packages?.length) setSelectedPkg(r.data.packages[0]);
    }).finally(() => setLoading(false));
  }, [slug]);

  const placeOrder = async () => {
    if (!user) return navigate('/login');
    if (user.role !== 'client') return setOrderMsg('Only clients can place orders.');
    if (!selectedPkg) return setOrderMsg('Select a package first.');
    setOrdering(true);
    try {
      await api.post('/client/orders', { gig_id: data.gig._id, package_id: selectedPkg._id, requirements });
      navigate('/client/dashboard');
    } catch (err) {
      setOrderMsg(err.response?.data?.message || 'Order failed');
    } finally {
      setOrdering(false);
    }
  };

  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)' }}>
      <div className="af-spin" />
    </div>
  );
  if (!data) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)', color: 'var(--text3)' }}>
      Gig not found
    </div>
  );

  const { gig, packages, media, reviews } = data;

  return (
    <div className="af-page" style={{ minHeight: '100vh', background: 'var(--bg)', padding: '0 0 60px' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '36px 20px', display: 'grid', gridTemplateColumns: '1fr 320px', gap: 32, alignItems: 'start' }}>

        {}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {}
          <div>
            <span className="af-badge af-badge-active" style={{ marginBottom: 14, display: 'inline-block' }}>
              {gig.category_id?.name}
            </span>
            <h1 style={{ fontFamily: 'Syne, sans-serif', fontSize: 26, fontWeight: 800, color: 'var(--text)', margin: '0 0 16px', lineHeight: 1.25 }}>
              {gig.title}
            </h1>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{
                  width: 36, height: 36, borderRadius: '50%',
                  background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 14, fontWeight: 800, color: '#fff', fontFamily: 'Syne, sans-serif', flexShrink: 0,
                }}>
                  {gig.provider_id?.name?.[0]?.toUpperCase()}
                </div>
                <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text2)' }}>{gig.provider_id?.name}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <span style={{ color: '#f59e0b', fontSize: 15 }}>★</span>
                <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)' }}>
                  {gig.rating_avg > 0 ? gig.rating_avg.toFixed(1) : 'New'}
                </span>
                {gig.total_reviews > 0 && (
                  <span style={{ fontSize: 13, color: 'var(--text3)' }}>({gig.total_reviews} reviews)</span>
                )}
              </div>
            </div>
          </div>

          {}
          {media?.[0] && (
            <img
              src={media[0].thumbnail_url || media[0].original_url}
              alt={gig.title}
              style={{ width: '100%', borderRadius: 16, objectFit: 'cover', maxHeight: 340, border: '1px solid var(--border)' }}
            />
          )}

          {}
          <div className="af-card" style={{ padding: '24px 28px' }}>
            <h2 style={{ fontFamily: 'Syne, sans-serif', fontSize: 17, fontWeight: 700, color: 'var(--text)', margin: '0 0 14px' }}>
              About this service
            </h2>
            <p style={{ fontSize: 14, color: 'var(--text2)', lineHeight: 1.75, margin: 0, whiteSpace: 'pre-wrap' }}>
              {gig.description}
            </p>
          </div>

          {}
          {reviews?.length > 0 && (
            <div className="af-card" style={{ padding: '24px 28px' }}>
              <h2 style={{ fontFamily: 'Syne, sans-serif', fontSize: 17, fontWeight: 700, color: 'var(--text)', margin: '0 0 20px' }}>
                Reviews ({reviews.length})
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {reviews.map(r => (
                  <div key={r._id} style={{ paddingBottom: 16, borderBottom: '1px solid var(--border)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                      <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)' }}>{r.client_id?.name}</span>
                      <span style={{ color: '#f59e0b', fontSize: 13 }}>{'★'.repeat(r.rating)}<span style={{ color: 'var(--border2)' }}>{'★'.repeat(5 - r.rating)}</span></span>
                    </div>
                    <p style={{ fontSize: 13, color: 'var(--text2)', margin: 0, lineHeight: 1.6 }}>{r.comment}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {}
        <div style={{ position: 'sticky', top: 88 }}>
          <div className="af-card" style={{ overflow: 'hidden' }}>
            {}
            <div style={{ display: 'flex', borderBottom: '1px solid var(--border)' }}>
              {packages?.map(pkg => (
                <button key={pkg._id}
                  onClick={() => setSelectedPkg(pkg)}
                  style={{
                    flex: 1, padding: '13px 6px',
                    fontSize: 12, fontWeight: 700, textTransform: 'capitalize',
                    background: selectedPkg?._id === pkg._id ? 'var(--brand)' : 'transparent',
                    color: selectedPkg?._id === pkg._id ? '#fff' : 'var(--text2)',
                    border: 'none', cursor: 'pointer',
                    transition: 'all 0.15s',
                    fontFamily: 'Syne, sans-serif',
                    letterSpacing: '0.3px',
                  }}
                >{pkg.name}</button>
              ))}
            </div>

            {selectedPkg && (
              <div style={{ padding: '22px 22px 24px' }}>
                <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 16 }}>
                  <span style={{ fontFamily: 'Syne, sans-serif', fontSize: 30, fontWeight: 800, color: 'var(--text)' }}>
                    ${selectedPkg.price}
                  </span>
                  <span style={{ fontSize: 13, color: 'var(--text3)' }}>
                    📅 {selectedPkg.delivery_days} day{selectedPkg.delivery_days > 1 ? 's' : ''} delivery
                  </span>
                </div>

                {}
                <ul style={{ listStyle: 'none', margin: '0 0 18px', padding: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {selectedPkg.features?.map((f, i) => (
                    <li key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--text2)' }}>
                      <span style={{ color: '#10b981', fontWeight: 700, flexShrink: 0 }}>✓</span> {f}
                    </li>
                  ))}
                  <li style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--text2)' }}>
                    <span style={{ color: '#10b981', fontWeight: 700, flexShrink: 0 }}>✓</span>
                    {selectedPkg.revisions === 999 ? 'Unlimited revisions' : `${selectedPkg.revisions} revision${selectedPkg.revisions > 1 ? 's' : ''}`}
                  </li>
                </ul>

                {}
                <label className="af-label">Requirements</label>
                <textarea
                  value={requirements}
                  onChange={e => setRequirements(e.target.value)}
                  placeholder="Describe your project requirements..."
                  rows={3}
                  className="af-textarea"
                  style={{ marginBottom: 14 }}
                />

                {orderMsg && (
                  <div className="af-toast af-toast-error" style={{ marginBottom: 12, fontSize: 12 }}>
                    ⚠️ {orderMsg}
                  </div>
                )}

                <button onClick={placeOrder} disabled={ordering} className="af-btn-primary" style={{ width: '100%', padding: '13px', fontSize: 15 }}>
                  {ordering ? 'Placing Order…' : 'Continue →'}
                </button>

                <p style={{ fontSize: 11, color: 'var(--text3)', textAlign: 'center', marginTop: 12, lineHeight: 1.5 }}>
                  🔒 Secure escrow · Pay only after order is placed
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}