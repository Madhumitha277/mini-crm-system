import { Link } from 'react-router-dom';
import {
  FiUserPlus,
  FiEdit2,
  FiRefreshCw,
  FiCheckCircle,
  FiXCircle,
  FiMessageSquare,
  FiClock,
  FiTrash2,
} from 'react-icons/fi';
import EmptyState from './EmptyState';

const ICONS = {
  'Lead Created': <FiUserPlus />,
  'Lead Updated': <FiEdit2 />,
  'Status Changed': <FiRefreshCw />,
  'Note Added': <FiMessageSquare />,
  'Note Updated': <FiMessageSquare />,
  'Note Deleted': <FiMessageSquare />,
  'Follow-up Set': <FiClock />,
  'Follow-up Completed': <FiCheckCircle />,
  'Lead Converted': <FiCheckCircle />,
  'Lead Lost': <FiXCircle />,
  'Lead Deleted': <FiTrash2 />,
};

const timeAgo = (date) => {
  const diffMs = Date.now() - new Date(date).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
};

const RecentActivity = ({ activities = [] }) => {
  return (
    <div className="card activity-card">
      <h3>Recent Activity</h3>
      {activities.length === 0 ? (
        <EmptyState message="No activity yet. Actions on leads will show up here." />
      ) : (
        <ul className="activity-timeline">
          {activities.map((a) => (
            <li key={a._id} className="activity-entry">
              <span className="activity-icon">{ICONS[a.action] || <FiEdit2 />}</span>
              <div className="activity-content">
                <p>
                  <Link to={`/leads/${a.lead}`} className="activity-lead-link">
                    {a.leadName}
                  </Link>{' '}
                  — {a.description || a.action}
                </p>
                <span className="activity-time">{timeAgo(a.createdAt)} · {a.performedBy}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default RecentActivity;
