import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import ChartCard from '../ChartCard';

const COLORS = {
  New: '#60a5fa',
  Contacted: '#f5a623',
  Qualified: '#c084fc',
  Converted: '#4ade80',
  Lost: '#f0546b',
};

const LeadStatusPieChart = ({ stats }) => {
  if (!stats) return null;

  const data = [
    { name: 'New', value: stats.new || 0 },
    { name: 'Contacted', value: stats.contacted || 0 },
    { name: 'Qualified', value: stats.qualified || 0 },
    { name: 'Converted', value: stats.converted || 0 },
    { name: 'Lost', value: stats.lost || 0 },
  ].filter((d) => d.value > 0);

  return (
    <ChartCard title="Lead Status Breakdown" subtitle="Current pipeline distribution">
      {data.length === 0 ? (
        <p className="muted chart-empty">No lead data yet.</p>
      ) : (
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={0}
              outerRadius={95}
              paddingAngle={2}
            >
              {data.map((entry) => (
                <Cell key={entry.name} fill={COLORS[entry.name]} />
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

export default LeadStatusPieChart;
