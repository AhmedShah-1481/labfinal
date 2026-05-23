import React from 'react';
import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, PieChart, Pie, Cell, ResponsiveContainer, Legend } from 'recharts';
import api from '../services/api';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#f43f5e', '#8b5cf6', '#0ea5e9'];

export default function Analytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/analytics').then(r => setData(r.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)' }}>
      <div className="af-spin" />
    </div>
  );
  if (!data) return null;

  const orderStatusData = [
    { name: 'Active', value: data.orders.activeOrders },
    { name: 'Completed', value: data.orders.completedOrders },
    { name: 'Cancelled', value: data.orders.cancelledOrders },
  ].filter(d => d.value > 0);

  const moderationData = [
    { name: 'Approved', value: data.moderation.approvedGigs },
    { name: 'Active', value: data.moderation.activeGigs },
    { name: 'Rejected', value: data.moderation.rejectedGigs },
    { name: 'Flagged', value: data.moderation.flaggedGigs || 0 },
  ];

  const ChartCard = ({ title, children }) => (
    <div className="af-card" style={{ padding: '24px 24px 20px' }}>
      <h2 style={{ fontFamily: 'Syne, sans-serif', fontSize: 15, fontWeight: 700, color: 'var(--text)', margin: '0 0 20px' }}>{title}</h2>
      {children}
    </div>
  );

  const tooltipStyle = {
    contentStyle: { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, fontSize: 12, color: 'var(--text)' },
    itemStyle: { color: 'var(--text2)' },
    labelStyle: { color: 'var(--text)', fontWeight: 600 },
  };

  return (
    <div className="af-page" style={{ minHeight: '100vh', background: 'var(--bg)', padding: '0 0 60px' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '40px 20px 0' }}>
        <h1 style={{ fontFamily: 'Syne, sans-serif', fontSize: 28, fontWeight: 800, color: 'var(--text)', margin: '0 0 32px' }}>
          Platform Analytics
        </h1>

        {}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 14, marginBottom: 32 }}>
          {[
            { label: 'Total Orders', value: data.orders.totalOrders, color: '#6366f1' },
            { label: 'Completed Orders', value: data.orders.completedOrders, color: '#10b981' },
            { label: 'Total Revenue', value: `$${data.revenue.totalRevenue.toFixed(2)}`, color: '#10b981' },
            { label: 'Active Gigs', value: data.moderation.activeGigs, color: '#8b5cf6' },
          ].map(s => (
            <div key={s.label} className="af-stat">
              <div className="af-stat-value" style={{ color: s.color, fontSize: 24 }}>{s.value}</div>
              <div className="af-stat-label">{s.label}</div>
            </div>
          ))}
        </div>

        {}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
          <ChartCard title="Order Status Breakdown">
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={orderStatusData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80}
                  label={({ name, value }) => `${name}: ${value}`} labelLine={false}>
                  {orderStatusData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip {...tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: 12, color: 'var(--text2)' }} />
              </PieChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="Gigs by Category">
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={data.gigsByCategory} layout="vertical">
                <XAxis type="number" tick={{ fontSize: 11, fill: 'var(--text3)' }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: 'var(--text2)' }} width={90} axisLine={false} tickLine={false} />
                <Tooltip {...tooltipStyle} />
                <Bar dataKey="count" fill="#6366f1" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>

        {}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
          <ChartCard title="Revenue by Category">
            {data.revenue.revenueByCategory?.length > 0 ? (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={data.revenue.revenueByCategory}>
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'var(--text3)' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: 'var(--text3)' }} axisLine={false} tickLine={false} />
                  <Tooltip {...tooltipStyle} formatter={(v) => `$${v.toFixed(2)}`} />
                  <Bar dataKey="revenue" fill="#10b981" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ height: 160, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text3)', fontSize: 13 }}>
                No completed orders yet
              </div>
            )}
          </ChartCard>

          <ChartCard title="Moderation Overview">
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={moderationData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={50} outerRadius={80}>
                  {moderationData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip {...tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: 12, color: 'var(--text2)' }} />
              </PieChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>

        {}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 24 }}>
          {[
            { label: 'Approved Gigs', value: data.moderation.approvedGigs, color: '#10b981' },
            { label: 'Active Gigs', value: data.moderation.activeGigs, color: '#6366f1' },
            { label: 'Rejected Gigs', value: data.moderation.rejectedGigs, color: '#f43f5e' },
            { label: 'Flagged Gigs', value: data.moderation.flaggedGigs || 0, color: '#f59e0b' },
          ].map(s => (
            <div key={s.label} className="af-stat">
              <div className="af-stat-value" style={{ color: s.color, fontSize: 24 }}>{s.value}</div>
              <div className="af-stat-label">{s.label}</div>
            </div>
          ))}
        </div>

        {}
        {data.topProviders?.length > 0 && (
          <div className="af-card" style={{ padding: '24px 28px' }}>
            <h2 style={{ fontFamily: 'Syne, sans-serif', fontSize: 15, fontWeight: 700, color: 'var(--text)', margin: '0 0 20px' }}>
              Top Providers by Revenue
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
              {data.topProviders.map((p, i) => (
                <div key={p._id} style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '12px 0', borderBottom: i < data.topProviders.length - 1 ? '1px solid var(--border)' : 'none',
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{
                      width: 30, height: 30, borderRadius: '50%',
                      background: i === 0 ? 'linear-gradient(135deg,#f59e0b,#d97706)' : i === 1 ? 'linear-gradient(135deg,#9ca3af,#6b7280)' : 'linear-gradient(135deg,#6366f1,#8b5cf6)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 12, fontWeight: 800, color: '#fff', fontFamily: 'Syne, sans-serif',
                    }}>{i + 1}</div>
                    <p style={{ fontSize: 14, fontWeight: 600, color: 'var(--text)', margin: 0 }}>{p.name}</p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <p style={{ fontSize: 15, fontWeight: 800, color: '#10b981', margin: '0 0 2px', fontFamily: 'Syne, sans-serif' }}>
                      ${p.revenue.toFixed(0)}
                    </p>
                    <p style={{ fontSize: 11, color: 'var(--text3)', margin: 0 }}>{p.completed} completed</p>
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