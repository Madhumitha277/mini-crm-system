import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiChevronLeft, FiChevronRight, FiClock } from 'react-icons/fi';
import { toast } from 'react-toastify';
import api from '../api/axios';
import Spinner from '../components/Spinner';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const startOfMonth = (d) => new Date(d.getFullYear(), d.getMonth(), 1);
const endOfMonth = (d) => new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59, 999);

const Calendar = () => {
  const [cursor, setCursor] = useState(() => new Date());
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);

  const monthStart = useMemo(() => startOfMonth(cursor), [cursor]);
  const monthEnd = useMemo(() => endOfMonth(cursor), [cursor]);

  useEffect(() => {
    const fetchMonthFollowUps = async () => {
      setLoading(true);
      try {
        const { data } = await api.get('/leads', {
          params: {
            followUpFrom: monthStart.toISOString().slice(0, 10),
            followUpTo: monthEnd.toISOString().slice(0, 10),
            limit: 200,
          },
        });
        setLeads(data.data);
      } catch (err) {
        toast.error('Failed to load calendar follow-ups');
      } finally {
        setLoading(false);
      }
    };
    fetchMonthFollowUps();
  }, [monthStart, monthEnd]);

  const leadsByDay = useMemo(() => {
    const map = {};
    leads.forEach((lead) => {
      if (!lead.followUpDate) return;
      const key = new Date(lead.followUpDate).toDateString();
      if (!map[key]) map[key] = [];
      map[key].push(lead);
    });
    return map;
  }, [leads]);

  const daysInMonth = monthEnd.getDate();
  const firstDayOffset = monthStart.getDay();
  const today = new Date();

  const cells = [];
  for (let i = 0; i < firstDayOffset; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(cursor.getFullYear(), cursor.getMonth(), d));

  const changeMonth = (delta) => {
    setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + delta, 1));
  };

  const upcomingList = [...leads]
    .filter((l) => l.followUpDate)
    .sort((a, b) => new Date(a.followUpDate) - new Date(b.followUpDate));

  return (
    <div className="page">
      <div className="page-header">
        <h1>Calendar</h1>
      </div>

      <div className="card calendar-card">
        <div className="calendar-toolbar">
          <button className="icon-btn" onClick={() => changeMonth(-1)} aria-label="Previous month">
            <FiChevronLeft />
          </button>
          <h3>{cursor.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</h3>
          <button className="icon-btn" onClick={() => changeMonth(1)} aria-label="Next month">
            <FiChevronRight />
          </button>
        </div>

        {loading ? (
          <div className="full-page-center">
            <Spinner label="Loading follow-ups..." />
          </div>
        ) : (
          <div className="calendar-grid">
            {WEEKDAYS.map((wd) => (
              <div key={wd} className="calendar-weekday">
                {wd}
              </div>
            ))}
            {cells.map((date, i) => {
              if (!date) return <div key={`empty-${i}`} className="calendar-cell empty" />;
              const dayLeads = leadsByDay[date.toDateString()] || [];
              const isToday = date.toDateString() === today.toDateString();
              return (
                <div key={date.toISOString()} className={`calendar-cell ${isToday ? 'today' : ''}`}>
                  <span className="calendar-date">{date.getDate()}</span>
                  {dayLeads.slice(0, 3).map((lead) => (
                    <Link
                      key={lead._id}
                      to={`/leads/${lead._id}`}
                      className={`calendar-event ${lead.isOverdue ? 'overdue' : ''} ${lead.followUpCompleted ? 'completed' : ''}`}
                      title={lead.name}
                    >
                      {lead.name}
                    </Link>
                  ))}
                  {dayLeads.length > 3 && <span className="calendar-more">+{dayLeads.length - 3} more</span>}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="card">
        <h3>Follow-ups This Month</h3>
        {upcomingList.length === 0 ? (
          <p className="muted">No follow-ups scheduled for this month.</p>
        ) : (
          <ul className="calendar-list">
            {upcomingList.map((lead) => (
              <li key={lead._id} className={lead.isOverdue ? 'overdue' : ''}>
                <FiClock />
                <Link to={`/leads/${lead._id}`}>{lead.name}</Link>
                <span className="muted">{lead.company || '-'}</span>
                <span>{new Date(lead.followUpDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}</span>
                {lead.followUpCompleted && <span className="badge badge-converted">Done</span>}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default Calendar;
