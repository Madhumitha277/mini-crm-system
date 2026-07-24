import { useNavigate } from 'react-router-dom';
import { FiEye, FiEdit2, FiTrash2, FiClock } from 'react-icons/fi';
import StatusBadge from './StatusBadge';
import EmptyState from './EmptyState';

const formatDate = (d) => {
  if (!d) return '-';
  return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};

const initials = (name) =>
  (name || '')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase() || '?';

const PRIORITY_CLASS = {
  High: 'priority-high',
  Medium: 'priority-medium',
  Low: 'priority-low',
};

const LeadTable = ({ leads, onDelete }) => {
  const navigate = useNavigate();

  if (!leads.length) {
    return <EmptyState title="No leads found" message="Try adjusting your search or filters." />;
  }

  return (
    <div className="table-wrap">
      <table className="lead-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Company</th>
            <th>Phone</th>
            <th>Email</th>
            <th>Status</th>
            <th>Priority</th>
            <th>Source</th>
            <th>Assigned To</th>
            <th>Follow-up</th>
            <th>Last Updated</th>
            <th className="actions-col">Actions</th>
          </tr>
        </thead>
        <tbody>
          {leads.map((lead) => (
            <tr key={lead._id} onClick={() => navigate(`/leads/${lead._id}`)} className="clickable-row">
              <td>
                <div className="lead-name-cell">
                  <span className="table-avatar">{initials(lead.name)}</span>
                  <span className="lead-name">{lead.name}</span>
                </div>
              </td>
              <td>{lead.company || '-'}</td>
              <td>{lead.phone || '-'}</td>
              <td className="lead-email-cell">{lead.email}</td>
              <td>
                <StatusBadge status={lead.status} />
              </td>
              <td>
                <span className={`priority-badge ${PRIORITY_CLASS[lead.priority] || 'priority-medium'}`}>
                  {lead.priority || 'Medium'}
                </span>
              </td>
              <td>{lead.source}</td>
              <td>{lead.assignedTo || 'Unassigned'}</td>
              <td>
                {lead.followUpDate ? (
                  <span className={`followup-tag ${lead.isOverdue ? 'overdue' : ''}`}>
                    <FiClock /> {formatDate(lead.followUpDate)}
                  </span>
                ) : (
                  '-'
                )}
              </td>
              <td>{formatDate(lead.updatedAt || lead.createdAt)}</td>
              <td className="actions-col" onClick={(e) => e.stopPropagation()}>
                <button className="icon-btn" title="View" onClick={() => navigate(`/leads/${lead._id}`)}>
                  <FiEye />
                </button>
                <button
                  className="icon-btn"
                  title="Edit"
                  onClick={() => navigate(`/leads/${lead._id}/edit`)}
                >
                  <FiEdit2 />
                </button>
                <button className="icon-btn danger" title="Delete" onClick={() => onDelete(lead)}>
                  <FiTrash2 />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default LeadTable;
