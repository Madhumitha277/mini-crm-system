const STATUS_COLORS = {
  New: 'badge-new',
  Contacted: 'badge-contacted',
  Qualified: 'badge-qualified',
  Converted: 'badge-converted',
  Lost: 'badge-lost',
};

const StatusBadge = ({ status }) => {
  return <span className={`badge ${STATUS_COLORS[status] || 'badge-new'}`}>{status}</span>;
};

export default StatusBadge;
