import { Link } from 'react-router-dom';
import { FiClock } from 'react-icons/fi';
import EmptyState from './EmptyState';

const formatDate = (d) =>
  new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });

const Section = ({ label, tone, leads }) => {
  if (!leads || leads.length === 0) return null;
  return (
    <div className="followup-section">
      <p className={`followup-section-label tone-${tone}`}>{label}</p>
      {leads.map((lead) => (
        <Link key={lead._id} to={`/leads/${lead._id}`} className={`followup-widget-item tone-${tone}`}>
          <FiClock />
          <span className="followup-widget-name">{lead.name}</span>
          <span className="followup-widget-company muted">{lead.company || '-'}</span>
          <span className="followup-widget-date">{formatDate(lead.followUpDate)}</span>
        </Link>
      ))}
    </div>
  );
};

const UpcomingFollowups = ({ stats }) => {
  if (!stats) return null;

  const hasAny =
    (stats.todayFollowUps?.length || 0) > 0 ||
    (stats.tomorrowFollowUps?.length || 0) > 0 ||
    (stats.overdueFollowUps || 0) > 0;

  return (
    <div className="card">
      <h3>Upcoming Follow-ups</h3>
      {!hasAny ? (
        <EmptyState message="No follow-ups scheduled. You're all clear!" />
      ) : (
        <>
          {stats.overdueFollowUps > 0 && (
            <div className="followup-section">
              <p className="followup-section-label tone-danger">
                Overdue ({stats.overdueFollowUps})
              </p>
              <Link to="/leads" className="followup-widget-item tone-danger">
                <FiClock />
                <span className="followup-widget-name">View overdue leads</span>
              </Link>
            </div>
          )}
          <Section label={`Today (${stats.todayFollowUps?.length || 0})`} tone="warning" leads={stats.todayFollowUps} />
          <Section label={`Tomorrow (${stats.tomorrowFollowUps?.length || 0})`} tone="success" leads={stats.tomorrowFollowUps} />
        </>
      )}
    </div>
  );
};

export default UpcomingFollowups;
