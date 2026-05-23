import React from 'react';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../services/api';
import GigCard from '../components/GigCard';

export default function Explore() {
  const [searchParams] = useSearchParams();
  const [gigs, setGigs] = useState([]);
  const [categories, setCategories] = useState([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    category: searchParams.get('category') || '',
    minPrice: '',
    maxPrice: '',
    delivery: '',
    rating: '',
    page: 1,
    sort: '-created_at',
  });

  useEffect(() => { api.get('/categories').then(r => setCategories(r.data || [])); }, []);

  useEffect(() => {
    setLoading(true);
    const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v !== ''));
    api.get('/gigs', { params }).then(r => {
      setGigs(r.data.gigs || []);
      setTotal(r.data.total || 0);
      setPages(r.data.pages || 1);
    }).finally(() => setLoading(false));
  }, [filters]);

  const update = (key, val) => setFilters(f => ({ ...f, [key]: val, page: 1 }));

  const FilterSection = ({ title, children }) => (
    <div style={{ marginBottom: 28 }}>
      <p style={{ fontSize: 11, fontWeight: 700, color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: '0.6px', marginBottom: 10 }}>
        {title}
      </p>
      {children}
    </div>
  );

  const FilterBtn = ({ active, onClick, children }) => (
    <button onClick={onClick} style={{
      display: 'block', width: '100%', textAlign: 'left',
      fontSize: 13, padding: '8px 12px', borderRadius: 8, marginBottom: 2,
      background: active ? 'rgba(99,102,241,0.1)' : 'transparent',
      color: active ? '#6366f1' : 'var(--text2)',
      border: active ? '1px solid rgba(99,102,241,0.2)' : '1px solid transparent',
      fontWeight: active ? 600 : 400,
      cursor: 'pointer', transition: 'all 0.15s',
    }}
      onMouseEnter={e => { if (!active) { e.currentTarget.style.background = 'var(--surface2)'; e.currentTarget.style.color = 'var(--text)'; } }}
      onMouseLeave={e => { if (!active) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text2)'; } }}
    >
      {children}
    </button>
  );

  return (
    <div className="af-page" style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      {}
      <div style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border)', padding: '16px 20px' }}>
        <div style={{ maxWidth: 1280, margin: '0 auto' }}>
          <div style={{
            display: 'flex', alignItems: 'center',
            background: 'var(--bg)', border: '1px solid var(--border2)',
            borderRadius: 12, overflow: 'hidden', maxWidth: 560,
            transition: 'border-color 0.2s',
          }}>
            <span style={{ padding: '0 14px', fontSize: 16, color: 'var(--text3)' }}>🔍</span>
            <input
              type="text"
              placeholder="Search services..."
              value={filters.search}
              onChange={e => update('search', e.target.value)}
              style={{
                flex: 1, padding: '11px 0', fontSize: 14,
                background: 'transparent', border: 'none', outline: 'none',
                color: 'var(--text)', fontFamily: 'DM Sans, sans-serif',
              }}
            />
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 1280, margin: '0 auto', padding: '32px 20px', display: 'flex', gap: 32 }}>
        {}
        <aside style={{
          width: 220, flexShrink: 0,
          position: 'sticky', top: 88, alignSelf: 'flex-start',
          maxHeight: 'calc(100vh - 100px)', overflowY: 'auto',
        }}>
          <FilterSection title="Category">
            <FilterBtn active={!filters.category} onClick={() => update('category', '')}>All Categories</FilterBtn>
            {categories.map(cat => (
              <FilterBtn key={cat._id} active={filters.category === cat._id} onClick={() => update('category', cat._id)}>
                {cat.name}
              </FilterBtn>
            ))}
          </FilterSection>

          <FilterSection title="Price Range">
            <div style={{ display: 'flex', gap: 8 }}>
              <input type="number" placeholder="Min" value={filters.minPrice}
                onChange={e => update('minPrice', e.target.value)}
                style={{ width: '50%', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8, padding: '8px 10px', fontSize: 13, color: 'var(--text)', outline: 'none', fontFamily: 'DM Sans, sans-serif' }} />
              <input type="number" placeholder="Max" value={filters.maxPrice}
                onChange={e => update('maxPrice', e.target.value)}
                style={{ width: '50%', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8, padding: '8px 10px', fontSize: 13, color: 'var(--text)', outline: 'none', fontFamily: 'DM Sans, sans-serif' }} />
            </div>
          </FilterSection>

          <FilterSection title="Min Rating">
            {[4, 3, 2].map(r => (
              <FilterBtn key={r} active={filters.rating == r} onClick={() => update('rating', filters.rating == r ? '' : r)}>
                {'★'.repeat(r)}{'☆'.repeat(5 - r)} & up
              </FilterBtn>
            ))}
          </FilterSection>

          <FilterSection title="Sort By">
            {[{ value: '-created_at', label: '🕐 Newest First' }, { value: '-rating_avg', label: '⭐ Top Rated' }].map(s => (
              <FilterBtn key={s.value} active={filters.sort === s.value} onClick={() => update('sort', s.value)}>
                {s.label}
              </FilterBtn>
            ))}
          </FilterSection>
        </aside>

        {}
        <main style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
            <p style={{ fontSize: 13, color: 'var(--text3)' }}>
              <strong style={{ color: 'var(--text)', fontFamily: 'Syne, sans-serif' }}>{total}</strong> services found
            </p>
          </div>

          {loading ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 18 }}>
              {Array(6).fill(0).map((_, i) => (
                <div key={i} style={{
                  height: 260, background: 'var(--surface2)', borderRadius: 16,
                  animation: 'pulse 1.5s infinite',
                  border: '1px solid var(--border)',
                }} />
              ))}
            </div>
          ) : gigs.length === 0 ? (
            <div className="af-empty">
              <div className="af-empty-icon">🔍</div>
              <div className="af-empty-title">No services found</div>
              <div className="af-empty-desc">Try adjusting your filters or search terms</div>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 18 }}>
              {gigs.map(gig => <GigCard key={gig._id} gig={gig} />)}
            </div>
          )}

          {}
          {pages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 40 }}>
              {Array.from({ length: pages }, (_, i) => i + 1).map(p => (
                <button key={p}
                  onClick={() => setFilters(f => ({ ...f, page: p }))}
                  style={{
                    width: 38, height: 38, borderRadius: 10, fontSize: 13, fontWeight: 600,
                    background: filters.page === p ? '#6366f1' : 'var(--surface)',
                    color: filters.page === p ? '#fff' : 'var(--text2)',
                    border: `1px solid ${filters.page === p ? '#6366f1' : 'var(--border)'}`,
                    cursor: 'pointer', transition: 'all 0.15s',
                    fontFamily: 'Syne, sans-serif',
                  }}
                >{p}</button>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}