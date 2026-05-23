import React from 'react';
import { useEffect, useState } from 'react';
import api from '../services/api';

export default function ModeratorPanel() {
  const [queue, setQueue] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState({ text: '', type: 'success' });
  const [expanded, setExpanded] = useState(null);

  const load = () => {
    setLoading(true);
    api.get('/moderator/gig-review-queue').then(r => setQueue(r.data || [])).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const showMsg = (text, type = 'success') => {
    setMsg({ text, type });
    setTimeout(() => setMsg({ text: '', type: 'success' }), 4000);
  };

  const review = async (id, action, extra = {}) => {
    try {
      await api.patch(`/moderator/gigs/${id}/review`, { action, ...extra });
      showMsg(`Gig ${action}d successfully`);
      setExpanded(null);
      load();
    } catch (err) { showMsg(err.response?.data?.message || 'Action failed', 'error'); }
  };

  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)' }}>
      <div className="af-spin" />
    </div>
  );

  return (
    <div className="af-page" style={{ minHeight: '100vh', background: 'var(--bg)', padding: '0 0 60px' }}>
      <div style={{ maxWidth: 900, margin: '0 auto', padding: '40px 20px 0' }}>
        <h1 style={{ fontFamily: 'Syne, sans-serif', fontSize: 28, fontWeight: 800, color: 'var(--text)', margin: '0 0 4px' }}>
          Moderator Panel
        </h1>
        <p style={{ fontSize: 14, color: 'var(--text3)', margin: '0 0 32px' }}>
          Gig Review Queue — {queue.length} pending
        </p>

        {msg.text && (
          <div className={`af-toast ${msg.type === 'error' ? 'af-toast-error' : 'af-toast-success'}`}>
            {msg.type === 'error' ? '⚠️' : '✅'} {msg.text}
          </div>
        )}

        {queue.length === 0 ? (
          <div className="af-empty">
            <div className="af-empty-icon">✅</div>
            <div className="af-empty-title">All caught up!</div>
            <div className="af-empty-desc">No gigs pending review right now.</div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {queue.map(gig => (
              <div key={gig._id} className="af-card" style={{ overflow: 'hidden' }}>
                {}
                <div style={{ padding: '18px 22px', display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16 }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6, flexWrap: 'wrap' }}>
                      <span className={`af-badge ${gig.status === 'submitted' ? 'af-badge-submitted' : 'af-badge-review'}`}>
                        {gig.status.replace('_', ' ')}
                      </span>
                      <span style={{ fontSize: 11, color: 'var(--text3)' }}>{gig.category_id?.name}</span>
                    </div>
                    <p style={{ fontFamily: 'Syne, sans-serif', fontSize: 15, fontWeight: 700, color: 'var(--text)', margin: '0 0 5px' }}>
                      {gig.title}
                    </p>
                    <p style={{ fontSize: 13, color: 'var(--text2)', margin: '0 0 4px' }}>
                      By: {gig.provider_id?.name} · {gig.provider_id?.email}
                    </p>
                    <p style={{ fontSize: 11, color: 'var(--text3)', margin: 0 }}>
                      Submitted: {new Date(gig.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <button
                    onClick={() => setExpanded(expanded === gig._id ? null : gig._id)}
                    className="af-btn-primary"
                    style={{ fontSize: 12, padding: '7px 16px', boxShadow: 'none', flexShrink: 0 }}
                  >
                    {expanded === gig._id ? 'Collapse ↑' : 'Review →'}
                  </button>
                </div>

                {}
                {expanded === gig._id && (
                  <div style={{ borderTop: '1px solid var(--border)', padding: '24px 22px', background: 'var(--surface2)', display: 'flex', flexDirection: 'column', gap: 20 }}>

                    {}
                    <div>
                      <p className="af-label">Description</p>
                      <p style={{ fontSize: 14, color: 'var(--text2)', lineHeight: 1.75, margin: 0 }}>
                        {gig.description}
                      </p>
                    </div>

                    {}
                    {gig.packages?.length > 0 && (
                      <div>
                        <p className="af-label">Packages</p>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
                          {gig.packages.map(pkg => (
                            <div key={pkg._id} className="af-card" style={{ padding: '14px 16px' }}>
                              <p style={{ fontFamily: 'Syne, sans-serif', fontSize: 12, fontWeight: 700, textTransform: 'capitalize', color: '#6366f1', margin: '0 0 6px' }}>
                                {pkg.name}
                              </p>
                              <p style={{ fontFamily: 'Syne, sans-serif', fontSize: 22, fontWeight: 800, color: 'var(--text)', margin: '0 0 4px' }}>
                                ${pkg.price}
                              </p>
                              <p style={{ fontSize: 12, color: 'var(--text3)', margin: 0 }}>
                                {pkg.delivery_days} days · {pkg.revisions === 999 ? 'Unlimited' : pkg.revisions} revisions
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {}
                    {gig.media?.length > 0 && (
                      <div>
                        <p className="af-label">Media</p>
                        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                          {gig.media.map(m => (
                            <img key={m._id} src={m.thumbnail_url || m.original_url} alt="media"
                              style={{ width: 100, height: 100, borderRadius: 12, objectFit: 'cover', border: '1px solid var(--border)' }} />
                          ))}
                        </div>
                      </div>
                    )}

                    {}
                    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', paddingTop: 4 }}>
                      <button onClick={() => review(gig._id, 'approve')} className="af-btn-success" style={{ fontSize: 13, padding: '9px 20px' }}>
                        ✓ Approve
                      </button>
                      <button onClick={() => {
                        const reason = prompt('Rejection reason:');
                        if (reason) review(gig._id, 'reject', { reason });
                      }} className="af-btn-danger" style={{ fontSize: 13, padding: '9px 20px' }}>
                        ✕ Reject
                      </button>
                      <button onClick={() => review(gig._id, 'flag', { note: 'Flagged for additional review' })}
                        className="af-btn-warning" style={{ fontSize: 13, padding: '9px 20px' }}>
                        ⚑ Flag
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}