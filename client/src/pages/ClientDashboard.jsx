import React from 'react';
import { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../hooks/useAuth';

function statusBadge(status) {
  const map = {
    placed: 'af-badge af-badge-placed',
    payment_pending: 'af-badge af-badge-pending',
    payment_verified: 'af-badge af-badge-verified',
    in_progress: 'af-badge af-badge-progress',
    delivered: 'af-badge af-badge-delivered',
    revision_requested: 'af-badge af-badge-revision',
    completed: 'af-badge af-badge-completed',
    closed: 'af-badge af-badge-closed',
    cancelled: 'af-badge af-badge-cancelled',
  };
  return map[status] || 'af-badge af-badge-closed';
}

export default function ClientDashboard() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('orders');
  const [paymentForm, setPaymentForm] = useState({ orderId: null, method: 'bank_transfer', transaction_ref: '', sender_name: '', screenshot_url: '' });
  const [reviewForm, setReviewForm] = useState({ orderId: null, rating: 5, comment: '' });
  const [revisionForm, setRevisionForm] = useState({ orderId: null, note: '' });
  const [disputeForm, setDisputeForm] = useState({ orderId: null, reason: '' });
  const [disputes, setDisputesList] = useState([]);
  const [toast, setToast] = useState({ msg: '', type: 'success' });

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast({ msg: '', type: 'success' }), 4000);
  };

  const load = () => {
    setLoading(true);
    api.get('/client/dashboard').then(r => {
      setOrders(r.data.orders || []);
      setNotifications(r.data.notifications || []);
      setDisputesList(r.data.disputes || []);
    }).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const submitPayment = async (e) => {
    e.preventDefault();
    try {
      await api.post('/client/payments', {
        order_id: paymentForm.orderId,
        method: paymentForm.method,
        transaction_ref: paymentForm.transaction_ref,
        sender_name: paymentForm.sender_name,
        screenshot_url: paymentForm.screenshot_url || undefined,
      });
      showToast('Payment proof submitted! Admin will verify it shortly.');
      setPaymentForm({ orderId: null, method: 'bank_transfer', transaction_ref: '', sender_name: '', screenshot_url: '' });
      load();
    } catch (err) { showToast(err.response?.data?.message || 'Failed to submit payment', 'error'); }
  };

  const completeOrder = async (id) => {
    try {
      await api.patch(`/client/orders/${id}/complete`);
      showToast('Order accepted! You can now leave a review.');
      load();
    } catch (err) { showToast(err.response?.data?.message || 'Failed', 'error'); }
  };

  const submitRevision = async (e) => {
    e.preventDefault();
    if (!revisionForm.note.trim()) return showToast('Please describe what changes you need.', 'error');
    try {
      await api.patch(`/client/orders/${revisionForm.orderId}/revision`, { note: revisionForm.note });
      showToast('Revision requested! The provider has been notified.');
      setRevisionForm({ orderId: null, note: '' });
      load();
    } catch (err) { showToast(err.response?.data?.message || 'Failed to request revision', 'error'); }
  };

  const submitReview = async (e) => {
    e.preventDefault();
    try {
      await api.post('/client/reviews', {
        order_id: reviewForm.orderId,
        rating: reviewForm.rating,
        comment: reviewForm.comment,
      });
      showToast('Review submitted! Thank you.');
      setReviewForm({ orderId: null, rating: 5, comment: '' });
      load();
    } catch (err) { showToast(err.response?.data?.message || 'Failed to submit review', 'error'); }
  };

  const submitDispute = async (e) => {
    e.preventDefault();
    if (!disputeForm.reason.trim()) return showToast('Please describe the issue.', 'error');
    try {
      await api.post(`/client/orders/${disputeForm.orderId}/dispute`, { reason: disputeForm.reason });
      showToast('Dispute opened! Admin will review it shortly.');
      setDisputeForm({ orderId: null, reason: '' });
      load();
    } catch (err) { showToast(err.response?.data?.message || 'Failed to open dispute', 'error'); }
  };

  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)' }}>
      <div className="af-spin" />
    </div>
  );

  const counts = {
    all: orders.length,
    active: orders.filter(o => ['payment_pending','payment_verified','in_progress','delivered','revision_requested'].includes(o.status)).length,
    completed: orders.filter(o => o.status === 'completed').length,
    cancelled: orders.filter(o => o.status === 'cancelled').length,
  };

  const unread = notifications.filter(n => !n.is_read).length;

  return (
    <div className="af-page" style={{ minHeight: '100vh', background: 'var(--bg)', padding: '0 0 60px' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '40px 20px 0' }}>

        {}
        <div style={{ marginBottom: 32 }}>
          <h1 style={{ fontFamily: 'Syne, sans-serif', fontSize: 28, fontWeight: 800, color: 'var(--text)', margin: '0 0 4px' }}>
            My Dashboard
          </h1>
          <p style={{ fontSize: 14, color: 'var(--text3)', margin: 0 }}>Welcome back, {user?.name}</p>
        </div>

        {}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 14, marginBottom: 32 }}>
          {[
            { label: 'Total Orders', value: counts.all, color: '#6366f1' },
            { label: 'Active', value: counts.active, color: '#8b5cf6' },
            { label: 'Completed', value: counts.completed, color: '#10b981' },
            { label: 'Cancelled', value: counts.cancelled, color: '#f43f5e' },
          ].map(s => (
            <div key={s.label} className="af-stat">
              <div className="af-stat-value" style={{ color: s.color }}>{s.value}</div>
              <div className="af-stat-label">{s.label}</div>
            </div>
          ))}
        </div>

        {}
        {toast.msg && (
          <div className={`af-toast ${toast.type === 'error' ? 'af-toast-error' : 'af-toast-success'}`}>
            {toast.type === 'error' ? '⚠️' : '✅'} {toast.msg}
          </div>
        )}

        {}
        <div style={{ display: 'flex', gap: 24, borderBottom: '1px solid var(--border)', marginBottom: 28 }}>
          {['orders', 'notifications'].map(t => (
            <button key={t} onClick={() => setActiveTab(t)}
              className={`af-tab ${activeTab === t ? 'active' : ''}`}>
              {t}{t === 'notifications' && unread > 0 ? ` (${unread})` : ''}
            </button>
          ))}
        </div>

        {}
        {activeTab === 'orders' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {orders.length === 0 && (
              <div className="af-empty">
                <div className="af-empty-icon">📦</div>
                <div className="af-empty-title">No orders yet</div>
                <div className="af-empty-desc">
                  <a href="/explore" style={{ color: '#6366f1', textDecoration: 'none' }}>Browse services</a> to place your first order
                </div>
              </div>
            )}

            {orders.map(order => (
              <div key={order._id} className="af-card" style={{ padding: '20px 24px' }}>
                {}
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16 }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontFamily: 'Syne, sans-serif', fontSize: 15, fontWeight: 700, color: 'var(--text)', margin: '0 0 8px' }}>
                      {order.gig_id?.title || 'Gig'}
                    </p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 16px', fontSize: 13, color: 'var(--text3)', marginBottom: 8 }}>
                      <span>👤 {order.provider_id?.name}</span>
                      <span>📦 {order.package_id?.name}</span>
                      <span style={{ color: '#10b981', fontWeight: 600 }}>💰 ${order.amount}</span>
                      <span>📅 Due: {order.deadline ? new Date(order.deadline).toLocaleDateString() : '—'}</span>
                    </div>
                    {}
                    <p style={{ fontSize: 12, color: 'var(--text3)', margin: '4px 0 0', lineHeight: 1.5 }}>
                      {order.status === 'placed' && '⏳ Waiting for your payment. Click "Submit Payment" below.'}
                      {order.status === 'payment_pending' && '⏳ Payment submitted — waiting for admin to verify.'}
                      {order.status === 'payment_verified' && '✅ Payment verified! Provider will start working soon.'}
                      {order.status === 'in_progress' && '🔨 Provider is working on your order.'}
                      {order.status === 'delivered' && '📬 Provider delivered! Review and accept or request changes.'}
                      {order.status === 'revision_requested' && '🔄 Revision requested. Provider is making changes.'}
                      {order.status === 'completed' && '🎉 Order completed! You can leave a review.'}
                      {order.status === 'cancelled' && `❌ Cancelled. Reason: ${order.cancellation_reason || '—'}`}
                    </p>

                    {}
                    {order.delivery_note && (
                      <div style={{
                        marginTop: 10, background: 'rgba(139,92,246,0.08)',
                        border: '1px solid rgba(139,92,246,0.2)',
                        borderRadius: 10, padding: '10px 14px',
                        fontSize: 12, color: '#7c3aed', lineHeight: 1.5,
                      }}>
                        <strong>📬 Provider's delivery note:</strong> {order.delivery_note}
                      </div>
                    )}

                    {/* Dispute status box */}
                    {disputes.filter(d => d.order_id?.toString() === order._id?.toString()).map(d => (
                      <div key={d._id} style={{
                        marginTop: 10,
                        background: d.status === 'resolved' ? 'rgba(16,185,129,0.08)' : 'rgba(244,63,94,0.08)',
                        border: `1px solid ${d.status === 'resolved' ? 'rgba(16,185,129,0.25)' : 'rgba(244,63,94,0.25)'}`,
                        borderRadius: 10, padding: '10px 14px',
                        fontSize: 12, lineHeight: 1.5,
                        color: d.status === 'resolved' ? '#059669' : '#e11d48',
                      }}>
                        <strong>🚨 Dispute {d.status === 'open' ? 'Under Review by Admin' : 'Resolved'}:</strong> {d.reason}
                        {d.status === 'resolved' && d.resolution_note && (
                          <div style={{ marginTop: 6, color: '#059669' }}>
                            <strong>✅ Admin resolution:</strong> {d.resolution_note}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                  <span className={statusBadge(order.status)} style={{ flexShrink: 0 }}>
                    {order.status.replace(/_/g, ' ')}
                  </span>
                </div>

                {/* Action buttons */}
                <div style={{ display: 'flex', gap: 8, marginTop: 16, flexWrap: 'wrap' }}>
                  {order.status === 'placed' && (
                    <button onClick={() => setPaymentForm(f => ({ ...f, orderId: order._id }))}
                      className="af-btn-warning">
                      💳 Submit Payment
                    </button>
                  )}
                  {order.status === 'delivered' && (
                    <>
                      <button onClick={() => completeOrder(order._id)} className="af-btn-success">
                        ✅ Accept Delivery
                      </button>
                      <button onClick={() => setRevisionForm({ orderId: order._id, note: '' })}
                        className="af-btn-warning">
                        🔄 Request Revision
                      </button>
                    </>
                  )}
                  {order.status === 'completed' && !order.review_submitted && (
                    <button onClick={() => setReviewForm(f => ({ ...f, orderId: order._id }))}
                      className="af-btn-primary" style={{ fontSize: 12, padding: '7px 14px', boxShadow: 'none' }}>
                      ⭐ Leave Review
                    </button>
                  )}
                  {['in_progress', 'delivered', 'revision_requested'].includes(order.status) &&
                    !disputes.some(d => d.order_id?.toString() === order._id?.toString() && d.status === 'open') && (
                    <button onClick={() => setDisputeForm({ orderId: order._id, reason: '' })}
                      className="af-btn-danger" style={{ fontSize: 12, padding: '7px 14px', boxShadow: 'none' }}>
                      🚨 Open Dispute
                    </button>
                  )}
                </div>

                {/* ── Payment Form ── */}
                {paymentForm.orderId === order._id && (
                  <form onSubmit={submitPayment} style={{
                    marginTop: 18, borderTop: '1px solid var(--border)', paddingTop: 18,
                  }}>
                    <p style={{ fontFamily: 'Syne, sans-serif', fontSize: 14, fontWeight: 700, color: 'var(--text)', margin: '0 0 4px' }}>
                      💳 Submit Payment Proof
                    </p>
                    <p style={{ fontSize: 12, color: 'var(--text3)', margin: '0 0 14px', lineHeight: 1.5 }}>
                      Pay via bank transfer / EasyPaisa / JazzCash, then enter your transaction details below.
                    </p>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
                      <div>
                        <label className="af-label">Payment Method</label>
                        <select value={paymentForm.method}
                          onChange={e => setPaymentForm(f => ({ ...f, method: e.target.value }))}
                          className="af-select">
                          {['bank_transfer','easypaisa','jazzcash','payoneer','other'].map(m => (
                            <option key={m} value={m}>{m.replace('_', ' ')}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="af-label">Transaction Reference *</label>
                        <input required placeholder="e.g. TXN-2026-001234"
                          value={paymentForm.transaction_ref}
                          onChange={e => setPaymentForm(f => ({ ...f, transaction_ref: e.target.value }))}
                          className="af-input" />
                      </div>
                      <div style={{ gridColumn: '1 / -1' }}>
                        <label className="af-label">Sender Name *</label>
                        <input required placeholder="Name used when sending payment"
                          value={paymentForm.sender_name}
                          onChange={e => setPaymentForm(f => ({ ...f, sender_name: e.target.value }))}
                          className="af-input" />
                      </div>
                      <div style={{ gridColumn: '1 / -1' }}>
                        <label className="af-label">Screenshot URL (optional)</label>
                        <input placeholder="Paste a link to your payment screenshot"
                          value={paymentForm.screenshot_url}
                          onChange={e => setPaymentForm(f => ({ ...f, screenshot_url: e.target.value }))}
                          className="af-input" />
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button type="submit" className="af-btn-primary" style={{ fontSize: 13, padding: '9px 20px', boxShadow: 'none' }}>
                        Submit Payment
                      </button>
                      <button type="button" onClick={() => setPaymentForm(f => ({ ...f, orderId: null }))}
                        className="af-btn-neutral">Cancel</button>
                    </div>
                  </form>
                )}

                {/* ── Revision Form ── */}
                {revisionForm.orderId === order._id && (
                  <form onSubmit={submitRevision} style={{
                    marginTop: 18, borderTop: '1px solid var(--border)', paddingTop: 18,
                  }}>
                    <p style={{ fontFamily: 'Syne, sans-serif', fontSize: 14, fontWeight: 700, color: 'var(--text)', margin: '0 0 4px' }}>
                      🔄 Request Revision
                    </p>
                    <p style={{ fontSize: 12, color: 'var(--text3)', margin: '0 0 12px', lineHeight: 1.5 }}>
                      Describe clearly what changes you need. The provider will see this message.
                    </p>
                    <textarea required rows={4}
                      value={revisionForm.note}
                      onChange={e => setRevisionForm(f => ({ ...f, note: e.target.value }))}
                      placeholder="e.g. Please change the logo color to blue, make the font bigger..."
                      className="af-textarea" style={{ marginBottom: 12 }} />
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button type="submit" className="af-btn-warning">Send Revision Request</button>
                      <button type="button" onClick={() => setRevisionForm({ orderId: null, note: '' })}
                        className="af-btn-neutral">Cancel</button>
                    </div>
                  </form>
                )}

                {/* ── Review Form ── */}
                {reviewForm.orderId === order._id && (
                  <form onSubmit={submitReview} style={{
                    marginTop: 18, borderTop: '1px solid var(--border)', paddingTop: 18,
                  }}>
                    <p style={{ fontFamily: 'Syne, sans-serif', fontSize: 14, fontWeight: 700, color: 'var(--text)', margin: '0 0 12px' }}>
                      ⭐ Leave a Review
                    </p>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 12 }}>
                      {[1,2,3,4,5].map(s => (
                        <button key={s} type="button"
                          onClick={() => setReviewForm(f => ({ ...f, rating: s }))}
                          style={{
                            background: 'none', border: 'none', cursor: 'pointer',
                            fontSize: 26, color: reviewForm.rating >= s ? '#f59e0b' : 'var(--border2)',
                            transition: 'color 0.15s', padding: '0 2px',
                          }}>★</button>
                      ))}
                      <span style={{ fontSize: 13, color: 'var(--text3)', marginLeft: 6 }}>{reviewForm.rating}/5</span>
                    </div>
                    <textarea rows={3} placeholder="Share your experience with this provider..."
                      value={reviewForm.comment}
                      onChange={e => setReviewForm(f => ({ ...f, comment: e.target.value }))}
                      className="af-textarea" style={{ marginBottom: 12 }} />
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button type="submit" className="af-btn-primary" style={{ fontSize: 13, padding: '9px 20px', boxShadow: 'none' }}>
                        Submit Review
                      </button>
                      <button type="button" onClick={() => setReviewForm(f => ({ ...f, orderId: null }))}
                        className="af-btn-neutral">Cancel</button>
                    </div>
                  </form>
                )}

                {/* ── Dispute Form ── */}
                {disputeForm.orderId === order._id && (
                  <form onSubmit={submitDispute} style={{
                    marginTop: 18, borderTop: '1px solid var(--border)', paddingTop: 18,
                  }}>
                    <p style={{ fontFamily: 'Syne, sans-serif', fontSize: 14, fontWeight: 700, color: 'var(--text)', margin: '0 0 4px' }}>
                      🚨 Open a Dispute
                    </p>
                    <p style={{ fontSize: 12, color: 'var(--text3)', margin: '0 0 12px', lineHeight: 1.5 }}>
                      Use this only if there is a serious problem with your order that cannot be resolved through revision. Admin will review your case.
                    </p>
                    <textarea required rows={4}
                      value={disputeForm.reason}
                      onChange={e => setDisputeForm(f => ({ ...f, reason: e.target.value }))}
                      placeholder="e.g. Provider delivered completely different work and is not responding to revision requests..."
                      className="af-textarea" style={{ marginBottom: 12 }} />
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button type="submit" className="af-btn-danger">Submit Dispute</button>
                      <button type="button" onClick={() => setDisputeForm({ orderId: null, reason: '' })}
                        className="af-btn-neutral">Cancel</button>
                    </div>
                  </form>
                )}

              </div>
            ))}
          </div>
        )}

        {/* ── Notifications Tab ── */}
        {activeTab === 'notifications' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {notifications.length === 0 && (
              <div className="af-empty">
                <div className="af-empty-icon">🔔</div>
                <div className="af-empty-title">No notifications yet</div>
              </div>
            )}
            {notifications.map(n => (
              <div key={n._id} className="af-card" style={{
                padding: '16px 20px',
                borderLeft: n.is_read ? '3px solid transparent' : '3px solid #6366f1',
              }}>
                {!n.is_read && (
                  <span style={{
                    display: 'inline-block', width: 7, height: 7,
                    background: '#6366f1', borderRadius: '50%', marginRight: 8, marginBottom: 1,
                    verticalAlign: 'middle',
                  }} />
                )}
                <span style={{ fontFamily: 'Syne, sans-serif', fontSize: 14, fontWeight: 600, color: 'var(--text)' }}>
                  {n.title}
                </span>
                <p style={{ fontSize: 13, color: 'var(--text2)', margin: '6px 0 4px', lineHeight: 1.5 }}>{n.message}</p>
                <p style={{ fontSize: 11, color: 'var(--text3)', margin: 0 }}>
                  {new Date(n.created_at).toLocaleString()}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}