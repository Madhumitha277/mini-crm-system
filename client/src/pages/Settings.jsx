import { useState } from 'react';
import { toast } from 'react-toastify';
import { FiSun, FiMoon, FiSave, FiLock, FiUser } from 'react-icons/fi';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const PREF_KEY = 'crm_notification_prefs';

const defaultPrefs = {
  newLead: true,
  overdueFollowup: true,
  todayFollowup: true,
  leadConverted: true,
};

const Settings = () => {
  const { admin } = useAuth();
  const { theme, setTheme } = useTheme();

  const [name, setName] = useState(admin?.name || '');
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  const [prefs, setPrefs] = useState(() => {
    try {
      return { ...defaultPrefs, ...JSON.parse(localStorage.getItem(PREF_KEY) || '{}') };
    } catch {
      return defaultPrefs;
    }
  });

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await api.put('/auth/profile', { name });
      const stored = JSON.parse(localStorage.getItem('crm_admin') || '{}');
      localStorage.setItem('crm_admin', JSON.stringify({ ...stored, name }));
      toast.success('Profile updated. Refresh to see the change everywhere.');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to update profile');
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSave = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error('New password and confirmation do not match');
      return;
    }
    if (newPassword.length < 6) {
      toast.error('New password must be at least 6 characters');
      return;
    }
    setSavingPassword(true);
    try {
      await api.put('/auth/change-password', { currentPassword, newPassword });
      toast.success('Password changed successfully');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to change password');
    } finally {
      setSavingPassword(false);
    }
  };

  const togglePref = (key) => {
    const updated = { ...prefs, [key]: !prefs[key] };
    setPrefs(updated);
    localStorage.setItem(PREF_KEY, JSON.stringify(updated));
    toast.success('Notification preferences saved');
  };

  return (
    <div className="page">
      <div className="page-header">
        <h1>Settings</h1>
      </div>

      <div className="details-grid">
        <form className="card" onSubmit={handleProfileSave}>
          <h3>
            <FiUser /> Profile
          </h3>
          <label>
            <span>Name</span>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
          </label>
          <label>
            <span>Email</span>
            <input value={admin?.email || ''} disabled />
          </label>
          <div className="form-actions">
            <button type="submit" className="btn btn-primary" disabled={savingProfile}>
              <FiSave /> {savingProfile ? 'Saving...' : 'Save Profile'}
            </button>
          </div>
        </form>

        <form className="card" onSubmit={handlePasswordSave}>
          <h3>
            <FiLock /> Change Password
          </h3>
          <label>
            <span>Current Password</span>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="••••••••"
            />
          </label>
          <label>
            <span>New Password</span>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="At least 6 characters"
            />
          </label>
          <label>
            <span>Confirm New Password</span>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Repeat new password"
            />
          </label>
          <div className="form-actions">
            <button type="submit" className="btn btn-primary" disabled={savingPassword}>
              {savingPassword ? 'Updating...' : 'Update Password'}
            </button>
          </div>
        </form>
      </div>

      <div className="card">
        <h3>Theme</h3>
        <div className="theme-toggle-row">
          <button className={`theme-option ${theme === 'dark' ? 'active' : ''}`} onClick={() => setTheme('dark')}>
            <FiMoon /> Dark
          </button>
          <button className={`theme-option ${theme === 'light' ? 'active' : ''}`} onClick={() => setTheme('light')}>
            <FiSun /> Light
          </button>
        </div>
      </div>

      <div className="card">
        <h3>Notification Preferences</h3>
        <div className="pref-list">
          {[
            { key: 'newLead', label: 'New lead created' },
            { key: 'overdueFollowup', label: 'Overdue follow-up alerts' },
            { key: 'todayFollowup', label: "Today's follow-up reminders" },
            { key: 'leadConverted', label: 'Lead converted celebrations' },
          ].map((p) => (
            <label key={p.key} className="pref-row">
              <span>{p.label}</span>
              <input type="checkbox" checked={prefs[p.key]} onChange={() => togglePref(p.key)} />
            </label>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Settings;
