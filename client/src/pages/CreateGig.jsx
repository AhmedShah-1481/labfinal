import React from 'react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const emptyPackage = (name) => ({ name, price: '', delivery_days: '', revisions: 1, features: '' });

const PKG_COLORS = { basic: '#6366f1', standard: '#8b5cf6', premium: '#d97706' };

function Section({ title, children }) {
  return (
    <div className="af-card" style={{ padding: '24px 28px', marginBottom: 20 }}>
      <h2 style={{ fontFamily: 'Syne, sans-serif', fontSize: 16, fontWeight: 700, color: 'var(--text)', margin: '0 0 20px' }}>{title}</h2>
      {children}
    </div>
  );
}

export default function CreateGig() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({ title: '', category_id: '', description: '' });
  const [packages, setPackages] = useState([
    emptyPackage('basic'),
    emptyPackage('standard'),
    emptyPackage('premium'),
  ]);
  const [mediaUrls, setMediaUrls] = useState(['']);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/categories').then(r => setCategories(r.data || []));
  }, []);

  const updatePackage = (index, key, value) => {
    setPackages(pkgs => pkgs.map((p, i) => i === index ? { ...p, [key]: value } : p));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.description.trim().length < 50) {
      return setError('Description must be at least 50 characters. Currently: ' + form.description.trim().length);
    }
    for (const pkg of packages) {
      if (!pkg.price || Number(pkg.price) < 1) return setError(`${pkg.name} package price must be at least $1`);
      if (!pkg.delivery_days || Number(pkg.delivery_days) < 1) return setError(`${pkg.name} package delivery days must be at least 1`);
    }

    setLoading(true);
    try {
      const payload = {
        ...form,
        packages: packages.map(p => ({
          name: p.name,
          price: Number(p.price),
          delivery_days: Number(p.delivery_days),
          revisions: Number(p.revisions) || 0,
          features: p.features ? p.features.split(',').map(f => f.trim()).filter(Boolean) : [],
        })),
        media_urls: mediaUrls.filter(u => u.trim()),
      };
      await api.post('/provider/gigs', payload);
      navigate('/provider/dashboard');
    } catch (err) {
      const data = err.response?.data;
      if (data?.errors && Array.isArray(data.errors)) {
        setError(data.errors.map(e => e.msg).join(' • '));
      } else {
        setError(data?.message || 'Failed to create gig');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="af-page" style={{ minHeight: '100vh', background: 'var(--bg)', padding: '0 0 60px' }}>
      <div style={{ maxWidth: 780, margin: '0 auto', padding: '40px 20px 0' }}>
        <h1 style={{ fontFamily: 'Syne, sans-serif', fontSize: 28, fontWeight: 800, color: 'var(--text)', margin: '0 0 8px' }}>
          Create a New Gig
        </h1>
        <p style={{ fontSize: 14, color: 'var(--text3)', margin: '0 0 32px' }}>
          Fill in the details below. Your gig will be saved as a draft first.
        </p>

        {error && (
          <div className="af-toast af-toast-error" style={{ marginBottom: 20 }}>⚠️ {error}</div>
        )}

        <form onSubmit={handleSubmit}>
          {}
          <Section title="Basic Info">
            <div style={{ marginBottom: 16 }}>
              <label className="af-label">Gig Title <span style={{ color: 'var(--text3)', fontWeight: 400, textTransform: 'none' }}>(min 10 characters)</span></label>
              <input required value={form.title}
                onChange={e => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. I will design a professional logo for your brand"
                className="af-input" />
            </div>

            <div style={{ marginBottom: 16 }}>
              <label className="af-label">Category</label>
              <select required value={form.category_id}
                onChange={e => setForm({ ...form, category_id: e.target.value })}
                className="af-select">
                <option value="">Select a category</option>
                {categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
              </select>
            </div>

            <div>
              <label className="af-label">
                Description{' '}
                <span style={{
                  color: form.description.trim().length > 0 && form.description.trim().length < 50 ? '#e11d48' : 'var(--text3)',
                  fontWeight: 400, textTransform: 'none',
                }}>
                  (min 50 chars — {form.description.trim().length} now)
                </span>
              </label>
              <textarea required rows={5} value={form.description}
                onChange={e => setForm({ ...form, description: e.target.value })}
                placeholder="Describe your service in detail. What will you deliver? What makes you the best choice? (At least 50 characters)"
                className="af-textarea"
                style={{ borderColor: form.description.trim().length > 0 && form.description.trim().length < 50 ? '#f43f5e' : undefined }} />
              {form.description.trim().length > 0 && form.description.trim().length < 50 && (
                <p style={{ fontSize: 12, color: '#e11d48', marginTop: 6 }}>
                  Need {50 - form.description.trim().length} more characters
                </p>
              )}
            </div>
          </Section>

          {}
          <Section title="Pricing Packages">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {packages.map((pkg, i) => (
                <div key={pkg.name} style={{
                  border: `1px solid ${PKG_COLORS[pkg.name]}30`,
                  borderRadius: 12, padding: '18px 20px',
                  background: `${PKG_COLORS[pkg.name]}05`,
                }}>
                  <p style={{
                    fontFamily: 'Syne, sans-serif', fontSize: 13, fontWeight: 800,
                    textTransform: 'uppercase', letterSpacing: '0.8px',
                    color: PKG_COLORS[pkg.name], margin: '0 0 14px',
                  }}>{pkg.name}</p>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                    <div>
                      <label className="af-label">Price ($) *</label>
                      <input type="number" min="1" required value={pkg.price}
                        onChange={e => updatePackage(i, 'price', e.target.value)}
                        className="af-input" placeholder="e.g. 25" />
                    </div>
                    <div>
                      <label className="af-label">Delivery (days) *</label>
                      <input type="number" min="1" required value={pkg.delivery_days}
                        onChange={e => updatePackage(i, 'delivery_days', e.target.value)}
                        className="af-input" placeholder="e.g. 3" />
                    </div>
                    <div>
                      <label className="af-label">Revisions</label>
                      <input type="number" min="0" value={pkg.revisions}
                        onChange={e => updatePackage(i, 'revisions', e.target.value)}
                        className="af-input" />
                    </div>
                    <div>
                      <label className="af-label">Features (comma-separated)</label>
                      <input type="text" value={pkg.features}
                        onChange={e => updatePackage(i, 'features', e.target.value)}
                        className="af-input" placeholder="Source file, High res" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Section>

          {}
          <Section title="Media (Image URLs)">
            <p style={{ fontSize: 13, color: 'var(--text3)', margin: '0 0 14px', lineHeight: 1.5 }}>
              Paste direct image URLs (e.g. from Imgur, Cloudinary, etc.)
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {mediaUrls.map((url, i) => (
                <div key={i} style={{ display: 'flex', gap: 8 }}>
                  <input type="url" value={url}
                    onChange={e => setMediaUrls(urls => urls.map((u, j) => j === i ? e.target.value : u))}
                    placeholder="https://example.com/image.jpg"
                    className="af-input" style={{ flex: 1 }} />
                  {mediaUrls.length > 1 && (
                    <button type="button"
                      onClick={() => setMediaUrls(urls => urls.filter((_, j) => j !== i))}
                      style={{ padding: '0 14px', color: '#e11d48', background: 'rgba(244,63,94,0.08)', border: '1px solid rgba(244,63,94,0.2)', borderRadius: 10, cursor: 'pointer', fontSize: 16 }}>
                      ✕
                    </button>
                  )}
                </div>
              ))}
            </div>
            <button type="button" onClick={() => setMediaUrls(u => [...u, ''])}
              style={{ marginTop: 10, fontSize: 13, color: '#6366f1', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600, padding: 0 }}>
              + Add another URL
            </button>
          </Section>

          {}
          <div style={{ display: 'flex', gap: 12 }}>
            <button type="submit" disabled={loading} className="af-btn-primary" style={{ flex: 1, padding: '13px', fontSize: 15 }}>
              {loading ? 'Creating…' : '💾 Create Gig (Save as Draft)'}
            </button>
            <button type="button" onClick={() => navigate('/provider/dashboard')} className="af-btn-ghost" style={{ padding: '13px 24px', fontSize: 14 }}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}