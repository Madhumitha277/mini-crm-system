import { useState } from 'react';
import { FiSearch, FiSliders, FiX } from 'react-icons/fi';

const STATUS_OPTIONS = ['All', 'New', 'Contacted', 'Qualified', 'Converted', 'Lost'];
const SOURCE_OPTIONS = [
  'All',
  'Website',
  'Referral',
  'Social Media',
  'Facebook',
  'Instagram',
  'LinkedIn',
  'Email',
  'Cold Call',
  'Event',
  'Advertisement',
  'Other',
];
const PRIORITY_OPTIONS = ['All', 'Low', 'Medium', 'High'];

const SearchFilterBar = ({ filters, onChange }) => {
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const handle = (key, value) => onChange({ ...filters, [key]: value, page: 1 });

  const activeAdvancedCount = ['priority', 'assignedTo', 'company', 'dateFrom', 'dateTo', 'followUpFrom', 'followUpTo'].filter(
    (k) => filters[k]
  ).length;

  const clearAdvanced = () => {
    onChange({
      ...filters,
      priority: '',
      assignedTo: '',
      company: '',
      dateFrom: '',
      dateTo: '',
      followUpFrom: '',
      followUpTo: '',
      page: 1,
    });
  };

  return (
    <div className="filter-bar-wrap">
      <div className="filter-bar">
        <div className="search-input">
          <FiSearch />
          <input
            type="text"
            placeholder="Search by name, email, company or phone..."
            value={filters.search}
            onChange={(e) => handle('search', e.target.value)}
          />
        </div>

        <select value={filters.status} onChange={(e) => handle('status', e.target.value)}>
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s === 'All' ? '' : s}>
              {s === 'All' ? 'All Statuses' : s}
            </option>
          ))}
        </select>

        <select value={filters.source} onChange={(e) => handle('source', e.target.value)}>
          {SOURCE_OPTIONS.map((s) => (
            <option key={s} value={s === 'All' ? '' : s}>
              {s === 'All' ? 'All Sources' : s}
            </option>
          ))}
        </select>

        <select value={filters.sort} onChange={(e) => handle('sort', e.target.value)}>
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
        </select>

        <button
          className={`btn btn-ghost advanced-toggle-btn ${activeAdvancedCount > 0 ? 'has-active' : ''}`}
          onClick={() => setAdvancedOpen((o) => !o)}
        >
          <FiSliders /> Advanced {activeAdvancedCount > 0 && <span className="filter-count">{activeAdvancedCount}</span>}
        </button>
      </div>

      {advancedOpen && (
        <div className="advanced-filter-panel">
          <label>
            <span>Priority</span>
            <select value={filters.priority || ''} onChange={(e) => handle('priority', e.target.value)}>
              {PRIORITY_OPTIONS.map((p) => (
                <option key={p} value={p === 'All' ? '' : p}>
                  {p === 'All' ? 'All Priorities' : p}
                </option>
              ))}
            </select>
          </label>

          <label>
            <span>Assigned To</span>
            <input
              type="text"
              placeholder="Admin name"
              value={filters.assignedTo || ''}
              onChange={(e) => handle('assignedTo', e.target.value)}
            />
          </label>

          <label>
            <span>Company</span>
            <input
              type="text"
              placeholder="Company name"
              value={filters.company || ''}
              onChange={(e) => handle('company', e.target.value)}
            />
          </label>

          <label>
            <span>Created From</span>
            <input type="date" value={filters.dateFrom || ''} onChange={(e) => handle('dateFrom', e.target.value)} />
          </label>

          <label>
            <span>Created To</span>
            <input type="date" value={filters.dateTo || ''} onChange={(e) => handle('dateTo', e.target.value)} />
          </label>

          <label>
            <span>Follow-up From</span>
            <input
              type="date"
              value={filters.followUpFrom || ''}
              onChange={(e) => handle('followUpFrom', e.target.value)}
            />
          </label>

          <label>
            <span>Follow-up To</span>
            <input type="date" value={filters.followUpTo || ''} onChange={(e) => handle('followUpTo', e.target.value)} />
          </label>

          <button className="btn btn-ghost btn-sm clear-advanced-btn" onClick={clearAdvanced}>
            <FiX /> Clear
          </button>
        </div>
      )}
    </div>
  );
};

export default SearchFilterBar;
