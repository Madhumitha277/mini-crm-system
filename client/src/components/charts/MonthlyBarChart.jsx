import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import ChartCard from '../ChartCard';

const MonthlyBarChart = ({ data }) => {
  const chartData = (data || []).map((d) => ({ month: d.label, leads: d.count }));

  return (
    <ChartCard title="Monthly Lead Creation" subtitle="Leads added over the last 12 months">
      {chartData.length === 0 ? (
        <p className="muted chart-empty">No data yet.</p>
      ) : (
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
            <XAxis dataKey="month" stroke="var(--text-muted)" fontSize={12} />
            <YAxis stroke="var(--text-muted)" fontSize={12} allowDecimals={false} />
            <Tooltip contentStyle={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8 }} />
            <Bar dataKey="leads" fill="var(--accent)" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      )}
    </ChartCard>
  );
};

export default MonthlyBarChart;
