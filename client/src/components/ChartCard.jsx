const ChartCard = ({ title, subtitle, children, height = 280 }) => (
  <div className="card chart-card">
    <div className="chart-card-header">
      <h3>{title}</h3>
      {subtitle && <p className="muted">{subtitle}</p>}
    </div>
    <div style={{ width: '100%', height }}>{children}</div>
  </div>
);

export default ChartCard;
