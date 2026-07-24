import { useState, useRef, useEffect } from 'react';
import { FiMenu, FiChevronDown, FiLogOut, FiUser, FiSun, FiMoon, FiSettings } from 'react-icons/fi';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { toast } from 'react-toastify';
import NotificationBell from './NotificationBell';
import GlobalSearch from './GlobalSearch';

const Navbar = ({ onMenuClick }) => {
  const { admin, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    await logout();
    toast.success('Logged out successfully');
    navigate('/login');
  };

  const initials = admin?.name
    ? admin.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : 'A';

  return (
    <header className="navbar">
      <button className="icon-btn menu-btn" onClick={onMenuClick} aria-label="Open menu">
        <FiMenu />
      </button>

      <GlobalSearch />

      <div className="navbar-spacer" />

      <button
        className="icon-btn"
        onClick={toggleTheme}
        aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
      >
        {theme === 'dark' ? <FiSun /> : <FiMoon />}
      </button>

      <NotificationBell />

      <div className="profile-menu" ref={menuRef}>
        <button className="profile-trigger" onClick={() => setMenuOpen((o) => !o)}>
          <span className="avatar">{initials}</span>
          <span className="profile-name">{admin?.name || 'Admin'}</span>
          <FiChevronDown className={`chev ${menuOpen ? 'rotated' : ''}`} />
        </button>

        {menuOpen && (
          <div className="profile-dropdown">
            <div className="profile-dropdown-header">
              <FiUser />
              <div>
                <p className="dropdown-name">{admin?.name}</p>
                <p className="dropdown-email">{admin?.email}</p>
              </div>
            </div>
            <Link to="/settings" className="dropdown-item" onClick={() => setMenuOpen(false)}>
              <FiSettings /> Settings
            </Link>
            <button className="dropdown-item" onClick={handleLogout}>
              <FiLogOut /> Logout
            </button>
          </div>
        )}
      </div>
    </header>
  );
};

export default Navbar;
