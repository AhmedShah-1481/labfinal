import React from 'react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

export default function AdminDashboard() {
  const [payments, setPayments] = useState([]);
  const [users, setUsers] = useState([]);
  const [disputes, setDisputes] = useState([]);
  const [approvedGigs, setApprovedGigs] = useState([]);
  const [categories, setCategories] = useState([]);
  const [activeTab, setActiveTab] = useState('payments');
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState({ text: '', type: 'success' });

  const [catForm, setCatForm] = useState({ name: '', slug: '' });
  const [catEditId, setCatEditId] = useState(null);
  const [catEditForm, setCatEditForm] = useState({ name: '', slug: '' });

  const load = () => {
    setLoading(true);
    Promise.all([
      api.get('/admin/payment-queue'),
      api.get('/admin/users'),
      api.get('/admin/disputes'),
      api.get('/admin/gigs/approved'),
      api.get('/admin/categories'),
    ]).then(([p, u, d, g, c]) => {
      setPayments(p.data || []);
      setUsers(u.data || []);
      setDisputes(d.data || []);
      setApprovedGigs(g.data || []);
      setCategories(c.data || []);
    }).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const showMsg = (text, type = 'success') => {
    setMsg({ text, type });
    setTimeout(() => setMsg({ text: '', type: 'success' }), 4000);
  };

  const verifyPayment = async (id, action) => {
    try {
      const reason = action === 'reject' ? prompt('Rejection reason:') || '' : undefined;
      await api.patch(`/admin/payments/${id}/verify`, { action, reason });
      showMsg(`Payment ${action}d!`);
      load();
    } catch (err) { showMsg(err.response?.data?.message || 'Failed', 'error'); }
  };

  const activateGig = async (id) => {
    try {
      await api.patch(`/admin/gigs/${id}/activate`);
      showMsg('Gig activated and is now live on the marketplace! 🚀');
      load();
    } catch (err) { showMsg(err.response?.data?.message || 'Failed to activate gig', 'error'); }
  };

  const updateUserStatus = async (id, status) => {
    try {
      await api.patch(`/admin/users/${id}/status`, { status });
      showMsg('User status updated!');
      load();
    } catch (err) { showMsg(err.response?.data?.message || 'Failed', 'error'); }
  };

  const resolveDispute = async (id) => {
    const note = prompt('Resolution note:') || 'Resolved by admin';
    try {
      await api.patch(`/admin/disputes/${id}/resolve`, { resolution_note: note });
      showMsg('Dispute resolved!');
      load();
    } catch (err) { showMsg(err.response?.data?.message || 'Failed', 'error'); }
  };

  const slugify = (str) => str.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  const createCategory = async () => {
    if (!catForm.name.trim()) return showMsg('Name is required', 'error');
    const slug = catForm.slug.trim() || slugify(catForm.name);
    try {
      await api.post('/admin/categories', { name: catForm.name.trim(), slug });
      showMsg('Category created!');
      setCatForm({ name: '', slug: '' });
      load();
    } catch (err) { showMsg(err.response?.data?.message || 'Failed to create category', 'error'); }
  };

  const startEditCat = (cat) => {
    setCatEditId(cat._id);
    setCatEditForm({ name: cat.name, slug: cat.slug });
  };

  const saveEditCat = async (id) => {
    if (!catEditForm.name.trim()) return showMsg('Name is required', 'error');
    const slug = catEditForm.slug.trim() || slugify(catEditForm.name);
    try {
      await api.patch(`/admin/categories/${id}`, { name: catEditForm.name.trim(), slug });
      showMsg('Category updated!');
      setCatEditId(null);
      load();
    } catch (err) { showMsg(err.response?.data?.message || 'Failed to update category', 'error'); }
  };

  const deleteCategory = async (id) => {
    if (!window.confirm('Delete this category? This cannot be undone.')) return;
    try {
      await api.delete(`/admin/categories/${id}`);
      showMsg('Category deleted!');
      load();
    } catch (err) { showMsg(err.response?.data?.message || 'Failed to delete category', 'error'); }
  };

  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)' }}>
      <div className="af-spin" />
    </div>
  );

  const tabs = [
    { key: 'payments', label: `Payments${payments.length > 0 ? ` (${payments.length})` : ''}` },
    { key: 'gigs', label: `Gig Activation${approvedGigs.length > 0 ? ` (${approvedGigs.length})` : ''}` },
    { key: 'users', label: 'Users' },
    { key: 'disputes', label: `Disputes${disputes.filter(d => d.status === 'open').length > 0 ? ` (${disputes.filter(d => d.status === 'open').length})` : ''}` },
    { key: 'categories', label: `Categories (${categories.length})` },
  ];

  return (
    <div className="af-page" style={{ minHeight: '100vh', background: 'var(--bg)', padding: '0 0 60px' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '40px 20px 0' }}>

        {}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 32, flexWrap: 'wrap', gap: 16 }}>
          <h1 style={{ fontFamily: 'Syne, sans-serif', fontSize: 28, fontWeight: 800, color: 'var(--text)', margin: 0 }}>
            Admin Dashboard
          </h1>
          <div style={{ display: 'flex', gap: 10 }}>
            <Link to="/admin/analytics" className="af-btn-ghost" style={{ textDecoration: 'none', fontSize: 13, padding: '9px 18px', display: 'inline-flex', alignItems: 'center' }}>
              📊 Analytics
            </Link>
            <Link to="/admin/system-health" className="af-btn-ghost" style={{ textDecoration: 'none', fontSize: 13, padding: '9px 18px', display: 'inline-flex', alignItems: 'center' }}>
              🖥 System Health
            </Link>
          </div>
        </div>

        {}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 14, marginBottom: 32 }}>
          {[
            { label: 'Pending Payments', value: payments.length, color: '#d97706' },
            { label: 'Gigs to Activate', value: approvedGigs.length, color: '#8b5cf6' },
            { label: 'Open Disputes', value: disputes.filter(d => d.status === 'open').length, color: '#e11d48' },
            { label: 'Total Users', value: users.length, color: '#6366f1' },
          ].map(s => (
            <div key={s.label} className="af-stat">
              <div className="af-stat-value" style={{ color: s.color }}>{s.value}</div>
              <div className="af-stat-label">{s.label}</div>
            </div>
          ))}
        </div>

        {}
        {msg.text && (
          <div className={`af-toast ${msg.type === 'error' ? 'af-toast-error' : 'af-toast-success'}`} style={{ marginBottom: 20 }}>
            {msg.type === 'error' ? '⚠️' : '✅'} {msg.text}
          </div>
        )}

        {}
        <div style={{ display: 'flex', gap: 24, borderBottom: '1px solid var(--border)', marginBottom: 28, flexWrap: 'wrap' }}>
          {tabs.map(t => (
            <button key={t.key} onClick={() => setActiveTab(t.key)}
              className={`af-tab ${activeTab === t.key ? 'active' : ''}`}>
              {t.label}
            </button>
          ))}
        </div>

        {}
        {activeTab === 'payments' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {payments.length === 0 && (
              <div className="af-empty">
                <div className="af-empty-icon">✅</div>
                <div className="af-empty-title">No pending payments</div>
                <div className="af-empty-desc">All payments are verified.</div>
              </div>
            )}
            {payments.map(pay => (
              <div key={pay._id} className="af-card" style={{ padding: '18px 22px' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16 }}>
                  <div>
                    <p style={{ fontFamily: 'Syne, sans-serif', fontSize: 14, fontWeight: 700, color: 'var(--text)', margin: '0 0 6px' }}>
                      Ref: {pay.transaction_ref}
                    </p>
                    <p style={{ fontSize: 13, color: 'var(--text2)', margin: '0 0 4px' }}>
                      Method: <strong>{pay.method.replace('_', ' ')}</strong> · Sender: {pay.sender_name} · Amount: <span style={{ color: '#10b981', fontWeight: 600 }}>${pay.amount}</span>
                    </p>
                    <p style={{ fontSize: 13, color: 'var(--text3)', margin: 0 }}>
                      Order: {pay.order_id?.gig_id?.title || '—'} · Client: {pay.order_id?.client_id?.name}
                    </p>
                  </div>
                  <span className="af-badge af-badge-pending">Pending</span>
                </div>
                <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
                  <button onClick={() => verifyPayment(pay._id, 'verify')} className="af-btn-success">✓ Verify</button>
                  <button onClick={() => verifyPayment(pay._id, 'reject')} className="af-btn-danger">✕ Reject</button>
                </div>
              </div>
            ))}
          </div>
        )}

        {}
        {activeTab === 'gigs' && (
          <div>
            <div className="af-info" style={{ marginBottom: 20 }}>
              <strong>📋 Your role here:</strong> Moderators review and approve gig content.
              Once approved, <strong>you activate it</strong> to make it live on the marketplace.
            </div>

            {approvedGigs.length === 0 && (
              <div className="af-empty">
                <div className="af-empty-icon">✅</div>
                <div className="af-empty-title">No gigs awaiting activation</div>
                <div className="af-empty-desc">When moderators approve gigs, they will appear here.</div>
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {approvedGigs.map(gig => (
                <div key={gig._id} className="af-card" style={{ padding: '20px 24px' }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16 }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontFamily: 'Syne, sans-serif', fontSize: 15, fontWeight: 700, color: 'var(--text)', margin: '0 0 6px' }}>
                        {gig.title}
                      </p>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 16px', fontSize: 13, color: 'var(--text3)', marginBottom: 8 }}>
                        <span>👤 <strong style={{ color: 'var(--text2)' }}>{gig.provider_id?.name}</strong></span>
                        <span>📧 {gig.provider_id?.email}</span>
                        <span>🏷 {gig.category_id?.name}</span>
                      </div>
                      {gig.packages?.length > 0 && (
                        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
                          {gig.packages.map(pkg => (
                            <span key={pkg._id} style={{
                              background: 'var(--surface2)', border: '1px solid var(--border)',
                              borderRadius: 8, padding: '3px 10px', fontSize: 12, color: 'var(--text2)',
                            }}>
                              <strong style={{ textTransform: 'capitalize' }}>{pkg.name}</strong>: ${pkg.price} · {pkg.delivery_days}d
                            </span>
                          ))}
                        </div>
                      )}
                      {gig.description && (
                        <p style={{
                          fontSize: 12, color: 'var(--text3)', margin: 0, lineHeight: 1.5,
                          display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden',
                        }}>
                          {gig.description}
                        </p>
                      )}
                    </div>
                    <span className="af-badge af-badge-approved" style={{ flexShrink: 0 }}>approved</span>
                  </div>
                  <div style={{ display: 'flex', gap: 8, marginTop: 16, paddingTop: 16, borderTop: '1px solid var(--border)' }}>
                    <button onClick={() => activateGig(gig._id)} className="af-btn-primary" style={{ fontSize: 13, padding: '8px 20px', boxShadow: 'none' }}>
                      🚀 Activate Gig
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {}
        {activeTab === 'users' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {users.map(u => (
              <div key={u._id} className="af-card" style={{
                padding: '14px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16,
              }}>
                <div>
                  <p style={{ fontFamily: 'Syne, sans-serif', fontSize: 14, fontWeight: 700, color: 'var(--text)', margin: '0 0 3px' }}>
                    {u.name}
                  </p>
                  <p style={{ fontSize: 12, color: 'var(--text3)', margin: 0 }}>
                    {u.email} · <span style={{ textTransform: 'capitalize', color: 'var(--text2)' }}>{u.role}</span>
                  </p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span className={`af-badge ${u.status === 'active' ? 'af-badge-active' : u.status === 'suspended' ? 'af-badge-suspended' : 'af-badge-draft'}`}>
                    {u.status}
                  </span>
                  {u.status === 'active' && u.role !== 'admin' && u.role !== 'superadmin' && (
                    <button onClick={() => updateUserStatus(u._id, 'suspended')}
                      style={{ fontSize: 12, color: '#e11d48', cursor: 'pointer', background: 'none', border: 'none', fontWeight: 600, textDecoration: 'underline' }}>
                      Suspend
                    </button>
                  )}
                  {u.status === 'suspended' && (
                    <button onClick={() => updateUserStatus(u._id, 'active')}
                      style={{ fontSize: 12, color: '#10b981', cursor: 'pointer', background: 'none', border: 'none', fontWeight: 600, textDecoration: 'underline' }}>
                      Activate
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {}
        {activeTab === 'disputes' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {disputes.length === 0 && (
              <div className="af-empty">
                <div className="af-empty-icon">✅</div>
                <div className="af-empty-title">No disputes</div>
              </div>
            )}
            {disputes.map(d => (
              <div key={d._id} className="af-card" style={{ padding: '18px 22px' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16 }}>
                  <div>
                    <p style={{ fontFamily: 'Syne, sans-serif', fontSize: 14, fontWeight: 700, color: 'var(--text)', margin: '0 0 6px' }}>
                      Opened by: {d.opened_by?.name}
                    </p>
                    <p style={{ fontSize: 13, color: 'var(--text2)', margin: '0 0 4px' }}>Reason: {d.reason}</p>
                    {d.resolution_note && (
                      <p style={{ fontSize: 12, color: 'var(--text3)', margin: 0 }}>Resolution: {d.resolution_note}</p>
                    )}
                  </div>
                  <span className={`af-badge ${d.status === 'open' ? 'af-badge-open' : d.status === 'resolved' ? 'af-badge-resolved' : 'af-badge-draft'}`}>
                    {d.status}
                  </span>
                </div>
                {d.status === 'open' && (
                  <div style={{ marginTop: 14 }}>
                    <button onClick={() => resolveDispute(d._id)} className="af-btn-primary" style={{ fontSize: 12, padding: '7px 16px', boxShadow: 'none' }}>
                      Resolve
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {}
        {activeTab === 'categories' && (
          <div>
            {}
            <div className="af-card" style={{ padding: '20px 24px', marginBottom: 20 }}>
              <p style={{ fontFamily: 'Syne, sans-serif', fontSize: 14, fontWeight: 700, color: 'var(--text)', margin: '0 0 14px' }}>
                ➕ New Category
              </p>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'flex-end' }}>
                <div style={{ flex: '1 1 180px' }}>
                  <label style={{ fontSize: 11, color: 'var(--text3)', display: 'block', marginBottom: 4 }}>Name *</label>
                  <input
                    value={catForm.name}
                    onChange={e => setCatForm(f => ({ ...f, name: e.target.value, slug: slugify(e.target.value) }))}
                    placeholder="e.g. Web Design"
                    className="af-input"
                    style={{ width: '100%' }}
                  />
                </div>
                <div style={{ flex: '1 1 180px' }}>
                  <label style={{ fontSize: 11, color: 'var(--text3)', display: 'block', marginBottom: 4 }}>Slug (auto-filled)</label>
                  <input
                    value={catForm.slug}
                    onChange={e => setCatForm(f => ({ ...f, slug: e.target.value }))}
                    placeholder="e.g. web-design"
                    className="af-input"
                    style={{ width: '100%' }}
                  />
                </div>
                <button onClick={createCategory} className="af-btn-primary" style={{ fontSize: 13, padding: '9px 22px', boxShadow: 'none', flexShrink: 0 }}>
                  Create
                </button>
              </div>
            </div>

            {}
            {categories.length === 0 && (
              <div className="af-empty">
                <div className="af-empty-icon">🗂</div>
                <div className="af-empty-title">No categories yet</div>
                <div className="af-empty-desc">Create the first one above.</div>
              </div>
            )}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {categories.map(cat => (
                <div key={cat._id} className="af-card" style={{ padding: '14px 20px' }}>
                  {catEditId === cat._id ? (
                    
                    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'flex-end' }}>
                      <div style={{ flex: '1 1 160px' }}>
                        <label style={{ fontSize: 11, color: 'var(--text3)', display: 'block', marginBottom: 3 }}>Name</label>
                        <input
                          value={catEditForm.name}
                          onChange={e => setCatEditForm(f => ({ ...f, name: e.target.value }))}
                          className="af-input"
                          style={{ width: '100%' }}
                          autoFocus
                        />
                      </div>
                      <div style={{ flex: '1 1 160px' }}>
                        <label style={{ fontSize: 11, color: 'var(--text3)', display: 'block', marginBottom: 3 }}>Slug</label>
                        <input
                          value={catEditForm.slug}
                          onChange={e => setCatEditForm(f => ({ ...f, slug: e.target.value }))}
                          className="af-input"
                          style={{ width: '100%' }}
                        />
                      </div>
                      <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
                        <button onClick={() => saveEditCat(cat._id)} className="af-btn-success" style={{ fontSize: 12, padding: '7px 16px' }}>Save</button>
                        <button onClick={() => setCatEditId(null)} className="af-btn-ghost" style={{ fontSize: 12, padding: '7px 14px' }}>Cancel</button>
                      </div>
                    </div>
                  ) : (
                    
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
                      <div>
                        <p style={{ fontFamily: 'Syne, sans-serif', fontSize: 14, fontWeight: 700, color: 'var(--text)', margin: '0 0 2px' }}>
                          {cat.name}
                        </p>
                        <p style={{ fontSize: 12, color: 'var(--text3)', margin: 0 }}>
                          slug: <code style={{ background: 'var(--surface2)', borderRadius: 4, padding: '1px 5px' }}>{cat.slug}</code>
                        </p>
                      </div>
                      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                        <span className={`af-badge ${cat.is_active !== false ? 'af-badge-active' : 'af-badge-draft'}`}>
                          {cat.is_active !== false ? 'active' : 'inactive'}
                        </span>
                        <button onClick={() => startEditCat(cat)}
                          style={{ fontSize: 12, color: 'var(--accent)', cursor: 'pointer', background: 'none', border: 'none', fontWeight: 600, textDecoration: 'underline' }}>
                          Edit
                        </button>
                        <button onClick={() => deleteCategory(cat._id)}
                          style={{ fontSize: 12, color: '#e11d48', cursor: 'pointer', background: 'none', border: 'none', fontWeight: 600, textDecoration: 'underline' }}>
                          Delete
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}