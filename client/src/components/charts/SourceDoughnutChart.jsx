import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import ChartCard from '../ChartCard';

const PALETTE = ['#2dd4bf', '#60a5fa', '#f5a623', '#c084fc', '#4ade80', '#f0546b', '#94a3b8'];

const SourceDoughnutChart = ({ topSources }) => {
  const data = (topSources || []).map((s) => ({ name: s.source, value: s.count }));

  return (
    <ChartCard title="Lead Source Breakdown" subtitle="Where leads are coming from">
      {data.length === 0 ? (
        <p className="muted chart-empty">No data yet.</p>
      ) : (
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={55} outerRadius={95} paddingAngle={2}>
              {data.map((entry, i) => (
                <Cell key={entry.name} fill={PALETTE[i % PALETTE.length]} />
              ))}
            </Pie>
            <Tooltip contentStyle={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8 }} />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      )}
    </ChartCard>
  );
};

export default SourceDoughnutChart;
