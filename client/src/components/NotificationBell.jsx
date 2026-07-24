import { useEffect, useRef, useState } from 'react';
import { FiBell, FiAlertTriangle, FiClock, FiUserPlus, FiCheckCircle } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

const READ_KEY = 'crm_notifications_read';

const buildNotifications = (stats) => {
  if (!stats) return [];
  const list = [];

  if (stats.overdueFollowUps > 0) {
    list.push({
      id: 'overdue',
      icon: <FiAlertTriangle />,
      tone: 'danger',
      title: `${stats.overdueFollowUps} overdue follow-up${stats.overdueFollowUps > 1 ? 's' : ''}`,
      subtitle: 'These leads need attention now',
      link: '/leads',
    });
  }

  if (stats.todayFollowUps?.length > 0) {
    list.push({
      id: 'today',
      icon: <FiClock />,
      tone: 'warning',
      title: `${stats.todayFollowUps.length} follow-up${stats.todayFollowUps.length > 1 ? 's' : ''} due today`,
      subtitle: stats.todayFollowUps.slice(0, 2).map((l) => l.name).join(', '),
      link: '/calendar',
    });
  }

  if (stats.new > 0) {
    list.push({
      id: 'new',
      icon: <FiUserPlus />,
      tone: 'info',
      title: `${stats.new} new lead${stats.new > 1 ? 's' : ''} awaiting first contact`,
      subtitle: 'Reach out before they go cold',
      link: '/leads',
    });
  }

  if (stats.converted > 0) {
    list.push({
      id: 'converted',
      icon: <FiCheckCircle />,
      tone: 'success',
      title: `${stats.converted} lead${stats.converted > 1 ? 's' : ''} converted so far`,
      subtitle: 'Nice work closing deals',
      link: '/analytics',
    });
  }

  return list;
};

const NotificationBell = () => {
  const [open, setOpen] = useState(false);
  const [stats, setStats] = useState(null);
  const [readIds, setReadIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(READ_KEY) || '[]');
    } catch {
      return [];
    }
  });
  const ref = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data } = await api.get('/leads/stats');
        setStats(data.data);
      } catch {
        // silently ignore - notifications are non-critical
      }
    };
    fetchStats();
    const interval = setInterval(fetchStats, 60000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const notifications = buildNotifications(stats);
  const unreadCount = notifications.filter((n) => !readIds.includes(n.id)).length;

  const markAllRead = () => {
    const ids = notifications.map((n) => n.id);
    setReadIds(ids);
    localStorage.setItem(READ_KEY, JSON.stringify(ids));
  };

  const handleClick = (notif) => {
    setOpen(false);
    navigate(notif.link);
  };

  return (
    <div className="notification-menu" ref={ref}>
      <button
        className="icon-btn notification-trigger"
        onClick={() => setOpen((o) => !o)}
        aria-label="Notifications"
      >
        <FiBell />
        {unreadCount > 0 && <span className="notification-badge">{unreadCount > 9 ? '9+' : unreadCount}</span>}
      </button>

      {open && (
        <div className="notification-dropdown">
          <div className="notification-dropdown-header">
            <h4>Notifications</h4>
            {notifications.length > 0 && (
              <button className="link-btn" onClick={markAllRead}>
                Mark all read
              </button>
            )}
          </div>
          <div className="notification-list">
            {notifications.length === 0 && <p className="muted notification-empty">You're all caught up.</p>}
            {notifications.map((n) => (
              <button key={n.id} className={`notification-item tone-${n.tone}`} onClick={() => handleClick(n)}>
                <span className="notification-icon">{n.icon}</span>
                <span className="notification-text">
                  <span className="notification-title">{n.title}</span>
                  <span className="notification-subtitle">{n.subtitle}</span>
                </span>
                {!readIds.includes(n.id) && <span className="unread-dot" />}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
