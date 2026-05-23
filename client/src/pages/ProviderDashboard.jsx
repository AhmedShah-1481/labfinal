import React from 'react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../hooks/useAuth';

function gigStatusBadge(status) {
  const map = {
    draft: 'af-badge af-badge-draft',
    submitted: 'af-badge af-badge-submitted',
    under_review: 'af-badge af-badge-review',
    approved: 'af-badge af-badge-approved',
    active: 'af-badge af-badge-active',
    rejected: 'af-badge af-badge-rejected',
    archived: 'af-badge af-badge-archived',
  };
  return map[status] || 'af-badge af-badge-draft';
}

function orderStatusBadge(status) {
  const map = {
    placed: 'af-badge af-badge-placed',
    payment_pending: 'af-badge af-badge-pending',
    payment_verified: 'af-badge af-badge-verified',
    in_progress: 'af-badge af-badge-progress',
    delivered: 'af-badge af-badge-delivered',
    revision_requested: 'af-badge af-badge-revision',
    completed: 'af-badge af-badge-completed',
    cancelled: 'af-badge af-badge-cancelled',
    closed: 'af-badge af-badge-closed',
  };
  return map[status] || 'af-badge af-badge-closed';
}

const PKG_COLORS = { basic: '#6366f1', standard: '#8b5cf6', premium: '#d97706' };

function DeliverModal({ order, onClose, onConfirm }) {
  const [note, setNote] = useState('');
  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: 20 }}>
      <div className="af-card" style={{ width: '100%', maxWidth: 460, padding: '32px 28px' }}>
        <h3 style={{ fontFamily: 'Syne, sans-serif', fontSize: 20, fontWeight: 800, color: 'var(--text)', margin: '0 0 4px' }}>Deliver Order</h3>
        <p style={{ fontSize: 13, color: 'var(--text3)', margin: '0 0 20px' }}>For: <strong style={{ color: 'var(--text2)' }}>{order.gig_id?.title}</strong></p>
        <label className="af-label">Delivery Note</label>
        <textarea rows={4} value={note} onChange={e => setNote(e.target.value)}
          placeholder="Describe what you've delivered, include any links or instructions..."
          className="af-textarea" style={{ marginBottom: 20 }} />
        <div style={{ display: 'flex', gap: 12 }}>
          <button onClick={() => onConfirm(note)} className="af-btn-primary" style={{ flex: 1, fontSize: 14, padding: '11px', boxShadow: 'none' }}>✅ Mark as Delivered</button>
          <button onClick={onClose} className="af-btn-ghost" style={{ padding: '11px 20px', fontSize: 14 }}>Cancel</button>
        </div>
      </div>
    </div>
  );
}

function CancelOrderModal({ order, onClose, onConfirm }) {
  const [reason, setReason] = useState('');
  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: 20 }}>
      <div className="af-card" style={{ width: '100%', maxWidth: 460, padding: '32px 28px' }}>
        <h3 style={{ fontFamily: 'Syne, sans-serif', fontSize: 20, fontWeight: 800, color: 'var(--text)', margin: '0 0 4px' }}>Cancel Order</h3>
        <p style={{ fontSize: 13, color: 'var(--text3)', margin: '0 0 16px' }}>For: <strong style={{ color: 'var(--text2)' }}>{order.gig_id?.title}</strong></p>
        <div className="af-toast af-toast-error" style={{ marginBottom: 16 }}>⚠️ You can only cancel orders that haven't been paid yet.</div>
        <label className="af-label">Reason for cancellation</label>
        <textarea rows={3} value={reason} onChange={e => setReason(e.target.value)}
          placeholder="e.g. Unable to complete within the required timeline..."
          className="af-textarea" style={{ marginBottom: 20 }} />
        <div style={{ display: 'flex', gap: 12 }}>
          <button onClick={() => onConfirm(reason)} className="af-btn-danger" style={{ flex: 1, fontSize: 14, padding: '11px' }}>Cancel Order</button>
          <button onClick={onClose} className="af-btn-ghost" style={{ padding: '11px 20px', fontSize: 14 }}>Go Back</button>
        </div>
      </div>
    </div>
  );
}

// ── Edit Gig Modal ──
function EditGigModal({ gig, categories, onClose, onSave }) {
  const [form, setForm] = useState({ title: gig.title, category_id: gig.category_id?._id || gig.category_id, description: gig.description });
  const [packages, setPackages] = useState([]);
  const [mediaUrls, setMediaUrls] = useState(['']);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    // Load existing packages for this gig
    api.get(`/provider/gigs/${gig._id}/packages`)
      .then(r => {
        const pkgs = r.data || [];
        // Ensure all 3 package slots exist
        const names = ['basic', 'standard', 'premium'];
        const filled = names.map(name => {
          const existing = pkgs.find(p => p.name === name);
          return existing
            ? { ...existing, features: (existing.features || []).join(', ') }
            : { name, price: '', delivery_days: '', revisions: 1, features: '' };
        });
        setPackages(filled);
      })
      .catch(() => setPackages([
        { name: 'basic', price: '', delivery_days: '', revisions: 1, features: '' },
        { name: 'standard', price: '', delivery_days: '', revisions: 1, features: '' },
        { name: 'premium', price: '', delivery_days: '', revisions: 1, features: '' },
      ]))
      .finally(() => setLoading(false));
  }, [gig._id]);

  const updatePkg = (i, key, val) => setPackages(ps => ps.map((p, idx) => idx === i ? { ...p, [key]: val } : p));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.description.trim().length < 50) return setError(`Description needs ${50 - form.description.trim().length} more characters.`);
    const validPkgs = packages.filter(p => p.price && p.delivery_days);
    if (validPkgs.length === 0) return setError('Fill in at least one package with price and delivery days.');
    for (const p of validPkgs) {
      if (Number(p.price) < 1) return setError(`${p.name} price must be at least $1`);
      if (Number(p.delivery_days) < 1) return setError(`${p.name} delivery days must be at least 1`);
    }
    setSaving(true);
    try {
      await api.patch(`/provider/gigs/${gig._id}`, {
        title: form.title,
        category_id: form.category_id,
        description: form.description,
        packages: validPkgs.map(p => ({
          name: p.name,
          price: Number(p.price),
          delivery_days: Number(p.delivery_days),
          revisions: Number(p.revisions) || 1,
          features: typeof p.features === 'string'
            ? p.features.split(',').map(f => f.trim()).filter(Boolean)
            : (p.features || []),
        })),
        media_urls: mediaUrls.filter(u => u.trim()),
      });
      onSave();
    } catch (err) {
      const d = err.response?.data;
      setError(Array.isArray(d?.errors) ? d.errors.map(e => e.msg).join(' • ') : d?.message || 'Failed to update gig');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', zIndex: 1000, padding: '32px 20px', overflowY: 'auto' }}>
      <div className="af-card" style={{ width: '100%', maxWidth: 620, padding: '32px 28px', margin: 'auto' }}>
        <h3 style={{ fontFamily: 'Syne, sans-serif', fontSize: 22, fontWeight: 800, color: 'var(--text)', margin: '0 0 4px' }}>Edit Gig</h3>
        <p style={{ fontSize: 13, color: 'var(--text3)', margin: '0 0 24px' }}>Only draft and rejected gigs can be edited.</p>

        {error && <div className="af-toast af-toast-error" style={{ marginBottom: 16 }}>⚠️ {error}</div>}

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '40px 0' }}><div className="af-spin" /></div>
        ) : (
          <form onSubmit={handleSubmit}>
            {/* Title */}
            <div style={{ marginBottom: 16 }}>
              <label className="af-label">Gig Title</label>
              <input required value={form.title}
                onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                className="af-input" placeholder="e.g. I will design a professional logo" />
            </div>

            {/* Category */}
            <div style={{ marginBottom: 16 }}>
              <label className="af-label">Category</label>
              <select required value={form.category_id}
                onChange={e => setForm(f => ({ ...f, category_id: e.target.value }))}
                className="af-select">
                <option value="">Select a category</option>
                {categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
              </select>
            </div>

            {/* Description */}
            <div style={{ marginBottom: 20 }}>
              <label className="af-label">
                Description{' '}
                <span style={{ fontWeight: 400, textTransform: 'none', color: form.description.trim().length > 0 && form.description.trim().length < 50 ? '#e11d48' : 'var(--text3)' }}>
                  (min 50 chars — {form.description.trim().length} now)
                </span>
              </label>
              <textarea required rows={4} value={form.description}
                onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                className="af-textarea"
                style={{ borderColor: form.description.trim().length > 0 && form.description.trim().length < 50 ? '#f43f5e' : undefined }}
                placeholder="Describe your service in detail..." />
            </div>

            {/* Packages */}
            <div style={{ marginBottom: 20 }}>
              <label className="af-label" style={{ marginBottom: 12 }}>Pricing Packages</label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {packages.map((pkg, i) => (
                  <div key={pkg.name} style={{ border: `1px solid ${PKG_COLORS[pkg.name]}30`, borderRadius: 12, padding: '14px 16px', background: `${PKG_COLORS[pkg.name]}06` }}>
                    <p style={{ fontFamily: 'Syne, sans-serif', fontSize: 12, fontWeight: 800, textTransform: 'uppercase', color: PKG_COLORS[pkg.name], margin: '0 0 10px', letterSpacing: '0.8px' }}>
                      {pkg.name}
                    </p>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                      <div>
                        <label className="af-label">Price ($)</label>
                        <input type="number" min="1" value={pkg.price}
                          onChange={e => updatePkg(i, 'price', e.target.value)}
                          className="af-input" placeholder="e.g. 25" />
                      </div>
                      <div>
                        <label className="af-label">Delivery (days)</label>
                        <input type="number" min="1" value={pkg.delivery_days}
                          onChange={e => updatePkg(i, 'delivery_days', e.target.value)}
                          className="af-input" placeholder="e.g. 3" />
                      </div>
                      <div>
                        <label className="af-label">Revisions</label>
                        <input type="number" min="0" value={pkg.revisions}
                          onChange={e => updatePkg(i, 'revisions', e.target.value)}
                          className="af-input" />
                      </div>
                      <div>
                        <label className="af-label">Features (comma-separated)</label>
                        <input type="text"
                          value={typeof pkg.features === 'string' ? pkg.features : (pkg.features || []).join(', ')}
                          onChange={e => updatePkg(i, 'features', e.target.value)}
                          className="af-input" placeholder="Source file, High res" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Media URLs */}
            <div style={{ marginBottom: 24 }}>
              <label className="af-label" style={{ marginBottom: 8 }}>Media URLs (optional)</label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {mediaUrls.map((url, i) => (
                  <div key={i} style={{ display: 'flex', gap: 8 }}>
                    <input type="url" value={url}
                      onChange={e => setMediaUrls(urls => urls.map((u, j) => j === i ? e.target.value : u))}
                      placeholder="https://example.com/image.jpg"
                      className="af-input" style={{ flex: 1 }} />
                    {mediaUrls.length > 1 && (
                      <button type="button" onClick={() => setMediaUrls(urls => urls.filter((_, j) => j !== i))}
                        style={{ padding: '0 12px', color: '#e11d48', background: 'rgba(244,63,94,0.08)', border: '1px solid rgba(244,63,94,0.2)', borderRadius: 10, cursor: 'pointer', fontSize: 16 }}>✕</button>
                    )}
                  </div>
                ))}
              </div>
              <button type="button" onClick={() => setMediaUrls(u => [...u, ''])}
                style={{ marginTop: 8, fontSize: 13, color: '#6366f1', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600, padding: 0 }}>
                + Add another URL
              </button>
            </div>

            <div style={{ display: 'flex', gap: 12 }}>
              <button type="submit" disabled={saving} className="af-btn-primary" style={{ flex: 1, padding: '12px', fontSize: 14, boxShadow: 'none' }}>
                {saving ? 'Saving…' : '💾 Save Changes'}
              </button>
              <button type="button" onClick={onClose} className="af-btn-ghost" style={{ padding: '12px 20px', fontSize: 14 }}>Cancel</button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

// ── Main Dashboard ──
export default function ProviderDashboard() {
  const { user } = useAuth();
  const [gigs, setGigs] = useState([]);
  const [orders, setOrders] = useState([]);
  const [categories, setCategories] = useState([]);
  const [earnings, setEarnings] = useState({ totalEarnings: 0, completedCount: 0, rating: 0 });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('gigs');
  const [toast, setToast] = useState({ msg: '', type: 'success' });
  const [deliverModal, setDeliverModal] = useState(null);
  const [cancelModal, setCancelModal] = useState(null);
  const [editModal, setEditModal] = useState(null);

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast({ msg: '', type: 'success' }), 4000);
  };

  const load = () => {
    setLoading(true);
    Promise.all([
      api.get('/provider/dashboard'),
      api.get('/categories'),
    ]).then(([dash, cats]) => {
      setGigs(dash.data.gigs || []);
      setOrders(dash.data.orders || []);
      setEarnings(dash.data.earnings || { totalEarnings: 0, completedCount: 0, rating: 0 });
      setCategories(cats.data || []);
    }).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  // ── GIG ACTIONS ──
  const submitGig = async (id) => {
    try {
      await api.patch(`/provider/gigs/${id}/submit`);
      showToast('Gig submitted for review! A moderator will review it shortly.');
      load();
    } catch (err) { showToast(err.response?.data?.message || 'Failed to submit gig', 'error'); }
  };

  const deleteGig = async (gig) => {
    if (!window.confirm(`Delete "${gig.title}"? This cannot be undone.`)) return;
    try {
      await api.delete(`/provider/gigs/${gig._id}`);
      showToast('Gig deleted.');
      load();
    } catch (err) { showToast(err.response?.data?.message || 'Failed to delete gig', 'error'); }
  };

  const archiveGig = async (gig) => {
    if (!window.confirm(`Archive "${gig.title}"? It will be hidden from the marketplace.`)) return;
    try {
      await api.patch(`/provider/gigs/${gig._id}/archive`);
      showToast('Gig archived and removed from marketplace.');
      load();
    } catch (err) { showToast(err.response?.data?.message || 'Failed to archive gig', 'error'); }
  };

  const unarchiveGig = async (gig) => {
    if (!window.confirm(`Unarchive "${gig.title}"? It will go back to active and be visible on the marketplace.`)) return;
    try {
      await api.patch(`/provider/gigs/${gig._id}/unarchive`);
      showToast('Gig unarchived and is now live again! 🎉');
      load();
    } catch (err) { showToast(err.response?.data?.message || 'Failed to unarchive gig', 'error'); }
  };

  // ── ORDER ACTIONS ──
  const startOrder = async (id) => {
    try {
      await api.patch(`/provider/orders/${id}/start`);
      showToast('Order started! You can now begin working on it.');
      load();
    } catch (err) { showToast(err.response?.data?.message || 'Failed to start order', 'error'); }
  };

  const confirmDeliver = async (note) => {
    try {
      await api.patch(`/provider/orders/${deliverModal._id}/deliver`, { delivery_note: note });
      setDeliverModal(null);
      showToast('Order marked as delivered! Waiting for client confirmation.');
      load();
    } catch (err) { showToast(err.response?.data?.message || 'Failed to deliver order', 'error'); }
  };

  const confirmCancel = async (reason) => {
    try {
      await api.patch(`/provider/orders/${cancelModal._id}/cancel`, { reason });
      setCancelModal(null);
      showToast('Order cancelled and client notified.');
      load();
    } catch (err) { showToast(err.response?.data?.message || 'Failed to cancel order', 'error'); }
  };

  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)' }}>
      <div className="af-spin" />
    </div>
  );

  const stats = {
    totalGigs: gigs.length,
    activeGigs: gigs.filter(g => g.status === 'active').length,
    totalOrders: orders.length,
    completedOrders: orders.filter(o => o.status === 'completed').length,
  };

  return (
    <div className="af-page" style={{ minHeight: '100vh', background: 'var(--bg)', padding: '0 0 60px' }}>
      {/* Modals */}
      {deliverModal && <DeliverModal order={deliverModal} onClose={() => setDeliverModal(null)} onConfirm={confirmDeliver} />}
      {cancelModal && <CancelOrderModal order={cancelModal} onClose={() => setCancelModal(null)} onConfirm={confirmCancel} />}
      {editModal && (
        <EditGigModal
          gig={editModal}
          categories={categories}
          onClose={() => setEditModal(null)}
          onSave={() => { setEditModal(null); showToast('Gig updated successfully! ✅'); load(); }}
        />
      )}

      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '40px 20px 0' }}>

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 32, flexWrap: 'wrap', gap: 16 }}>
          <div>
            <h1 style={{ fontFamily: 'Syne, sans-serif', fontSize: 28, fontWeight: 800, color: 'var(--text)', margin: '0 0 4px' }}>Provider Dashboard</h1>
            <p style={{ fontSize: 14, color: 'var(--text3)', margin: 0 }}>Welcome back, {user?.name}</p>
          </div>
          <Link to="/provider/gigs/create" className="af-btn-primary" style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
            + New Gig
          </Link>
        </div>

        {/* Toast */}
        {toast.msg && (
          <div className={`af-toast ${toast.type === 'error' ? 'af-toast-error' : 'af-toast-success'}`}>
            {toast.type === 'error' ? '⚠️' : '✅'} {toast.msg}
          </div>
        )}

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 14, marginBottom: 16 }}>
          {[
            { label: 'Total Gigs', value: stats.totalGigs, color: '#6366f1' },
            { label: 'Active Gigs', value: stats.activeGigs, color: '#10b981' },
            { label: 'Total Orders', value: stats.totalOrders, color: '#8b5cf6' },
            { label: 'Completed', value: stats.completedOrders, color: '#10b981' },
          ].map(s => (
            <div key={s.label} className="af-stat">
              <div className="af-stat-value" style={{ color: s.color }}>{s.value}</div>
              <div className="af-stat-label">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Earnings strip */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 14, marginBottom: 32 }}>
          <div className="af-card" style={{ padding: '20px 24px' }}>
            <p style={{ fontSize: 11, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.5px', margin: '0 0 6px' }}>Total Earnings</p>
            <p style={{ fontFamily: 'Syne, sans-serif', fontSize: 26, fontWeight: 800, color: '#10b981', margin: '0 0 4px' }}>${earnings.totalEarnings.toFixed(2)}</p>
            <p style={{ fontSize: 11, color: 'var(--text3)', margin: 0 }}>From {earnings.completedCount} completed order{earnings.completedCount !== 1 ? 's' : ''}</p>
          </div>
          <div className="af-card" style={{ padding: '20px 24px' }}>
            <p style={{ fontSize: 11, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.5px', margin: '0 0 6px' }}>Average Rating</p>
            <p style={{ fontFamily: 'Syne, sans-serif', fontSize: 26, fontWeight: 800, color: '#f59e0b', margin: '0 0 4px' }}>{earnings.rating > 0 ? Number(earnings.rating).toFixed(1) : '—'} ★</p>
            <p style={{ fontSize: 11, color: 'var(--text3)', margin: 0 }}>Based on all reviews</p>
          </div>
          <div className="af-card" style={{ padding: '20px 24px' }}>
            <p style={{ fontSize: 11, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.5px', margin: '0 0 6px' }}>Active Orders</p>
            <p style={{ fontFamily: 'Syne, sans-serif', fontSize: 26, fontWeight: 800, color: '#8b5cf6', margin: '0 0 4px' }}>
              {orders.filter(o => ['in_progress', 'revision_requested'].includes(o.status)).length}
            </p>
            <p style={{ fontSize: 11, color: 'var(--text3)', margin: 0 }}>Currently in progress</p>
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 24, borderBottom: '1px solid var(--border)', marginBottom: 28 }}>
          {['gigs', 'orders'].map(t => (
            <button key={t} onClick={() => setActiveTab(t)} className={`af-tab ${activeTab === t ? 'active' : ''}`}>
              {t === 'gigs' ? `Gigs (${gigs.length})` : `Orders (${orders.length})`}
            </button>
          ))}
        </div>

        {/* ── GIGS TAB ── */}
        {activeTab === 'gigs' && (
          <div>
            <div className="af-info" style={{ marginBottom: 16 }}>
              <strong>📋 Gig Workflow:</strong> Draft → <strong>Submit for Review</strong> → Moderator approves → Admin activates → <strong>Active</strong>.
              You can <strong>✏️ edit</strong> draft/rejected gigs, <strong>📦 archive</strong> active ones, <strong>🔄 unarchive</strong> them to bring back, or <strong>🗑 delete</strong> drafts.
            </div>

            {gigs.length === 0 && (
              <div className="af-empty">
                <div className="af-empty-icon">🎨</div>
                <div className="af-empty-title">No gigs yet</div>
                <div className="af-empty-desc" style={{ marginBottom: 20 }}>Create your first service to start earning</div>
                <Link to="/provider/gigs/create" className="af-btn-primary" style={{ textDecoration: 'none', display: 'inline-flex', fontSize: 13 }}>Create Gig</Link>
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {gigs.map(gig => (
                <div key={gig._id} className="af-card" style={{ padding: '18px 22px' }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16 }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontFamily: 'Syne, sans-serif', fontSize: 15, fontWeight: 700, color: 'var(--text)', margin: '0 0 4px' }}>{gig.title}</p>
                      <p style={{ fontSize: 12, color: 'var(--text3)', margin: '0 0 8px' }}>{gig.category_id?.name}</p>
                      {gig.rejection_reason && (
                        <div className="af-toast af-toast-error" style={{ padding: '6px 12px', fontSize: 12, display: 'inline-flex', marginBottom: 8 }}>
                          ❌ Rejected: {gig.rejection_reason}
                        </div>
                      )}
                      {gig.status === 'submitted' && <p style={{ fontSize: 12, color: '#d97706' }}>⏳ Waiting for moderator review...</p>}
                      {gig.status === 'approved' && <p style={{ fontSize: 12, color: '#059669' }}>✅ Approved — waiting for admin activation</p>}
                      {gig.status === 'archived' && <p style={{ fontSize: 12, color: 'var(--text3)' }}>📦 Archived — not visible on marketplace</p>}
                    </div>
                    <span className={gigStatusBadge(gig.status)}>{gig.status.replace(/_/g, ' ')}</span>
                  </div>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 14, paddingTop: 14, borderTop: '1px solid var(--border)' }}>
                    {/* Edit — draft or rejected only */}
                    {['draft', 'rejected'].includes(gig.status) && (
                      <button onClick={() => setEditModal(gig)} className="af-btn-purple">✏️ Edit</button>
                    )}
                    {/* Submit — draft or rejected only */}
                    {['draft', 'rejected'].includes(gig.status) && (
                      <button onClick={() => submitGig(gig._id)} className="af-btn-primary" style={{ fontSize: 12, padding: '7px 14px', boxShadow: 'none' }}>
                        📤 Submit for Review
                      </button>
                    )}
                    {/* Delete — draft or rejected only */}
                    {['draft', 'rejected'].includes(gig.status) && (
                      <button onClick={() => deleteGig(gig)} className="af-btn-danger">🗑 Delete</button>
                    )}
                    {/* Archive — any status except archived and draft */}
                    {!['archived', 'draft', 'rejected'].includes(gig.status) && (
                      <button onClick={() => archiveGig(gig)} className="af-btn-neutral">📦 Archive</button>
                    )}
                    {/* Unarchive — archived only */}
                    {gig.status === 'archived' && (
                      <button onClick={() => unarchiveGig(gig)} className="af-btn-success">🔄 Unarchive</button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── ORDERS TAB ── */}
        {activeTab === 'orders' && (
          <div>
            <div className="af-info" style={{ marginBottom: 16 }}>
              <strong>📋 Order Workflow:</strong> Client pays → Admin verifies → You <strong>Start</strong> → Work → <strong>Deliver</strong> → Client accepts → Completed.
            </div>

            {orders.length === 0 && (
              <div className="af-empty">
                <div className="af-empty-icon">📦</div>
                <div className="af-empty-title">No orders yet</div>
                <div className="af-empty-desc">Once your gigs go live, orders will appear here.</div>
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {orders.map(order => (
                <div key={order._id} className="af-card" style={{ padding: '18px 22px' }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16 }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontFamily: 'Syne, sans-serif', fontSize: 15, fontWeight: 700, color: 'var(--text)', margin: '0 0 6px' }}>
                        {order.gig_id?.title || 'Gig'}
                      </p>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 14px', fontSize: 13, color: 'var(--text3)', marginBottom: 8 }}>
                        <span>👤 {order.client_id?.name}</span>
                        <span style={{ color: '#10b981', fontWeight: 600 }}>💰 ${order.amount}</span>
                        <span>📅 Due: {order.deadline ? new Date(order.deadline).toLocaleDateString() : '—'}</span>
                      </div>
                      {order.requirements && <p style={{ fontSize: 12, color: 'var(--text3)', fontStyle: 'italic', margin: '0 0 6px' }}>"{order.requirements}"</p>}
                      {order.is_delayed && <p style={{ fontSize: 12, color: '#e11d48', fontWeight: 600 }}>⚠️ This order is overdue!</p>}
                      {order.delivery_note && <p style={{ fontSize: 12, color: '#7c3aed' }}>📬 Delivery note: {order.delivery_note}</p>}
                      <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 6 }}>
                        {order.status === 'placed' && '⏳ Waiting for client to submit payment proof.'}
                        {order.status === 'payment_pending' && '⏳ Payment submitted — waiting for admin to verify.'}
                        {order.status === 'payment_verified' && '✅ Payment verified! You can now start working.'}
                        {order.status === 'in_progress' && '🔨 Work in progress. Click Deliver when done.'}
                        {order.status === 'revision_requested' && (
                          <div style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)', borderRadius: 10, padding: '10px 14px', marginTop: 6, color: '#d97706' }}>
                            <p style={{ fontWeight: 600, margin: '0 0 4px' }}>🔄 Client requested revision:</p>
                            <p style={{ margin: 0 }}>{order.revision_note || 'No details provided'}</p>
                          </div>
                        )}
                        {order.status === 'delivered' && '⏳ Delivered. Waiting for client to accept or request revision.'}
                        {order.status === 'completed' && '🎉 Order completed and earnings added to your balance.'}
                        {order.status === 'cancelled' && `❌ Cancelled. Reason: ${order.cancellation_reason || '—'}`}
                      </div>
                    </div>
                    <span className={orderStatusBadge(order.status)}>{order.status.replace(/_/g, ' ')}</span>
                  </div>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 14, paddingTop: 14, borderTop: '1px solid var(--border)' }}>
                    {order.status === 'payment_verified' && (
                      <button onClick={() => startOrder(order._id)} className="af-btn-primary" style={{ fontSize: 12, padding: '7px 14px', boxShadow: 'none' }}>
                        🚀 Start Order
                      </button>
                    )}
                    {['in_progress', 'revision_requested'].includes(order.status) && (
                      <button onClick={() => setDeliverModal(order)} className="af-btn-purple">📬 Mark as Delivered</button>
                    )}
                    {['placed', 'payment_pending'].includes(order.status) && (
                      <button onClick={() => setCancelModal(order)} className="af-btn-danger">✕ Cancel Order</button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}