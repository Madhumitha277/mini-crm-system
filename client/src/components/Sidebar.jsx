import { NavLink } from 'react-router-dom';
import {
  FiGrid,
  FiUsers,
  FiUserPlus,
  FiX,
  FiBarChart2,
  FiCalendar,
  FiSettings,
  FiChevronsLeft,
  FiChevronsRight,
} from 'react-icons/fi';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: <FiGrid />, end: true },
  { to: '/leads', label: 'Leads', icon: <FiUsers />, end: true },
  { to: '/leads/new', label: 'Add Lead', icon: <FiUserPlus />, end: true },
  { to: '/analytics', label: 'Analytics', icon: <FiBarChart2 />, end: true },
  { to: '/calendar', label: 'Calendar', icon: <FiCalendar />, end: true },
  { to: '/settings', label: 'Settings', icon: <FiSettings />, end: true },
];

// isOpen -> mobile overlay visibility. collapsed -> desktop icon-only mode.
const Sidebar = ({ isOpen, onClose, collapsed, onToggleCollapse }) => {
  const linkClass = ({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`;

  return (
    <>
      <aside className={`sidebar ${isOpen ? 'open' : ''} ${collapsed ? 'collapsed' : ''}`}>
        <div className="sidebar-header">
          <span className="logo-mark">CRM</span>
          {!collapsed && <span className="logo-text">Mini CRM</span>}
          <button className="icon-btn sidebar-close" onClick={onClose} aria-label="Close menu">
            <FiX />
          </button>
        </div>

        <nav className="sidebar-nav">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={linkClass}
              onClick={onClose}
              end={item.end}
              title={collapsed ? item.label : undefined}
            >
              {item.icon} {!collapsed && <span>{item.label}</span>}
            </NavLink>
          ))}
        </nav>

        <button
          className="sidebar-collapse-btn"
          onClick={onToggleCollapse}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <FiChevronsRight /> : <FiChevronsLeft />}
          {!collapsed && <span>Collapse</span>}
        </button>

        <div className="sidebar-footer">{!collapsed && <p>Mini CRM v2.0</p>}</div>
      </aside>
      {isOpen && <div className="sidebar-backdrop" onClick={onClose} />}
    </>
  );
};

export default Sidebar;
