import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiSearch, FiCommand } from 'react-icons/fi';
import Modal from './Modal';

const GlobalSearch = () => {
  const [open, setOpen] = useState(false);
  const [term, setTerm] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen(true);
      }
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!term.trim()) return;
    navigate(`/leads?q=${encodeURIComponent(term.trim())}`);
    setOpen(false);
    setTerm('');
  };

  return (
    <>
      <button className="search-shortcut-btn" onClick={() => setOpen(true)} aria-label="Search leads">
        <FiSearch />
        <span className="search-shortcut-label">Search leads...</span>
        <span className="search-shortcut-key">
          <FiCommand /> K
        </span>
      </button>

      <Modal isOpen={open} onClose={() => setOpen(false)} title="Quick Search" width="480px">
        <form onSubmit={handleSubmit} className="quick-search-form">
          <div className="input-with-icon">
            <FiSearch />
            <input
              autoFocus
              type="text"
              placeholder="Search leads by name, email, company..."
              value={term}
              onChange={(e) => setTerm(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-primary btn-block">
            Search
          </button>
        </form>
      </Modal>
    </>
  );
};

export default GlobalSearch;
