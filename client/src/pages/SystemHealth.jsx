import React from 'react';
import { useEffect, useState } from 'react';
import api from '../services/api';

export default function SystemHealth() {
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/system-health').then(r => setHealth(r.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)' }}>
      <div className="af-spin" />
    </div>
  );
  if (!health) return null;

  const statColor = (val) => val > 0 ? '#d97706' : '#10b981';

  return (
    <div className="af-page" style={{ minHeight: '100vh', background: 'var(--bg)', padding: '0 0 60px' }}>
      <div style={{ maxWidth: 900, margin: '0 auto', padding: '40px 20px 0' }}>
        <h1 style={{ fontFamily: 'Syne, sans-serif', fontSize: 28, fontWeight: 800, color: 'var(--text)', margin: '0 0 32px' }}>
          System Health
        </h1>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14, marginBottom: 32 }}>
          {[
            { label: 'Pending Payments', value: health.pendingPayments },
            { label: 'Pending Gig Reviews', value: health.pendingGigs },
            { label: 'Open Disputes', value: health.openDisputes },
          ].map(s => (
            <div key={s.label} className="af-stat">
              <div className="af-stat-value" style={{ color: statColor(s.value) }}>{s.value}</div>
              <div className="af-stat-label">{s.label}</div>
              <div style={{ marginTop: 8, fontSize: 11, color: s.value > 0 ? '#d97706' : '#10b981', fontWeight: 600 }}>
                {s.value > 0 ? '⚠️ Needs attention' : '✅ All clear'}
              </div>
            </div>
          ))}
        </div>

        <div className="af-card" style={{ padding: '24px 28px' }}>
          <h2 style={{ fontFamily: 'Syne, sans-serif', fontSize: 16, fontWeight: 700, color: 'var(--text)', margin: '0 0 20px' }}>
            Recent Audit Logs
          </h2>

          {health.recentLogs?.length === 0 && (
            <p style={{ fontSize: 13, color: 'var(--text3)' }}>No logs yet</p>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
            {health.recentLogs?.map((log, i) => (
              <div key={log._id} style={{
                display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16,
                padding: '12px 0',
                borderBottom: i < health.recentLogs.length - 1 ? '1px solid var(--border)' : 'none',
              }}>
                <p style={{ fontSize: 13, color: 'var(--text2)', margin: 0, lineHeight: 1.5 }}>
                  <span style={{ fontWeight: 700, color: '#6366f1' }}>{log.action_type.replace(/_/g, ' ')}</span>
                  {' on '}
                  <span style={{ fontWeight: 600, color: 'var(--text)' }}>{log.target_type}</span>
                  {log.actor_id && (
                    <span style={{ color: 'var(--text3)' }}> by {log.actor_id.name} ({log.actor_id.role})</span>
                  )}
                </p>
                <p style={{ fontSize: 11, color: 'var(--text3)', flexShrink: 0, margin: 0 }}>
                  {new Date(log.created_at).toLocaleString()}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}