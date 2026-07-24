import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import ChartCard from '../ChartCard';

const ConversionLineChart = ({ data }) => {
  const chartData = (data || []).map((d) => ({ month: d.label, conversions: d.count }));

  return (
    <ChartCard title="Monthly Conversion Trend" subtitle="Leads converted per month">
      {chartData.length === 0 ? (
        <p className="muted chart-empty">No conversions yet.</p>
      ) : (
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
            <XAxis dataKey="month" stroke="var(--text-muted)" fontSize={12} />
            <YAxis stroke="var(--text-muted)" fontSize={12} allowDecimals={false} />
            <Tooltip contentStyle={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8 }} />
            <Line type="monotone" dataKey="conversions" stroke="var(--success)" strokeWidth={3} dot={{ r: 4 }} />
          </LineChart>
        </ResponsiveContainer>
      )}
    </ChartCard>
  );
};

export default ConversionLineChart;
