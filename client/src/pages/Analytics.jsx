import { useEffect, useState } from 'react';
import { FiTrendingUp, FiUsers, FiAward, FiCalendar } from 'react-icons/fi';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import api from '../api/axios';
import StatCard from '../components/StatCard';
import ChartCard from '../components/ChartCard';
import MonthlyBarChart from '../components/charts/MonthlyBarChart';
import ConversionLineChart from '../components/charts/ConversionLineChart';
import SourceDoughnutChart from '../components/charts/SourceDoughnutChart';
import { SkeletonCard } from '../components/Skeleton';
import { toast } from 'react-toastify';

const STATUS_ORDER = ['New', 'Contacted', 'Qualified', 'Converted', 'Lost'];

const Analytics = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const { data } = await api.get('/leads/analytics');
        setAnalytics(data.data);
      } catch (err) {
        toast.error('Failed to load analytics');
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  if (loading || !analytics) {
    return (
      <div className="page">
        <div className="page-header">
          <h1>Analytics</h1>
        </div>
        <div className="stat-grid">
          {Array.from({ length: 4 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      </div>
    );
  }

  const funnelData = STATUS_ORDER.map((status) => ({
    status,
    count: analytics.statusFunnel.find((s) => s.status === status)?.count || 0,
  }));

  const weeklyData = (analytics.weeklyLeads || []).map((w) => ({ week: w.label, leads: w.count }));

  return (
    <div className="page">
      <div className="page-header">
        <h1>Analytics</h1>
      </div>

      <div className="stat-grid">
        <StatCard label="Total Leads" value={analytics.total} icon={<FiUsers />} accent="default" />
        <StatCard label="Conversion Rate" value={`${analytics.conversionRate}%`} icon={<FiTrendingUp />} accent="converted" />
        <StatCard
          label="Top Source"
          value={analytics.topSources[0]?.source || '-'}
          icon={<FiAward />}
          accent="new"
        />
        <StatCard
          label="Most Active Month"
          value={analytics.mostActiveMonth?.label || '-'}
          icon={<FiCalendar />}
          accent="qualified"
        />
      </div>

      <div className="chart-grid">
        <MonthlyBarChart data={analytics.monthlyLeads} />
        <ConversionLineChart data={analytics.monthlyConversions} />
        <SourceDoughnutChart topSources={analytics.topSources} />

        <ChartCard title="Lead Funnel" subtitle="Leads at each pipeline stage">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={funnelData} layout="vertical" margin={{ left: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis type="number" stroke="var(--text-muted)" fontSize={12} allowDecimals={false} />
              <YAxis type="category" dataKey="status" stroke="var(--text-muted)" fontSize={12} width={90} />
              <Tooltip contentStyle={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8 }} />
              <Bar dataKey="count" fill="var(--accent)" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Weekly Statistics" subtitle="Leads created per week, last 8 weeks">
          {weeklyData.length === 0 ? (
            <p className="muted chart-empty">No data yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="week" stroke="var(--text-muted)" fontSize={12} />
                <YAxis stroke="var(--text-muted)" fontSize={12} allowDecimals={false} />
                <Tooltip contentStyle={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8 }} />
                <Bar dataKey="leads" fill="var(--amber)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </ChartCard>
      </div>

      <div className="card">
        <h3>Top Lead Sources</h3>
        <ul className="ranked-list">
          {analytics.topSources.map((s, i) => (
            <li key={s.source}>
              <span className="rank-number">{i + 1}</span>
              <span className="rank-label">{s.source}</span>
              <span className="rank-value">{s.count} leads</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default Analytics;
