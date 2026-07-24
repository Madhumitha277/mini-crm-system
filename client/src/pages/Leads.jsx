import { useEffect, useState, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { FiDownload, FiFileText, FiGrid } from 'react-icons/fi';
import api from '../api/axios';
import SearchFilterBar from '../components/SearchFilterBar';
import LeadTable from '../components/LeadTable';
import Pagination from '../components/Pagination';
import ConfirmDialog from '../components/ConfirmDialog';
import { SkeletonTableRows } from '../components/Skeleton';
import { exportToCSV, exportToExcel, exportToPDF } from '../utils/exportUtils';

const Leads = () => {
  const [searchParams] = useSearchParams();
  const initialSearch = searchParams.get('q') || '';

  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [meta, setMeta] = useState({ page: 1, pages: 1, total: 0 });
  const [filters, setFilters] = useState({
    search: initialSearch,
    status: '',
    source: '',
    sort: 'newest',
    page: 1,
    priority: '',
    assignedTo: '',
    company: '',
    dateFrom: '',
    dateTo: '',
    followUpFrom: '',
    followUpTo: '',
  });
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);

  const fetchLeads = useCallback(async () => {
    setLoading(true);
    try {
      const params = { ...filters, limit: 10 };
      const { data } = await api.get('/leads', { params });
      setLeads(data.data);
      setMeta({ page: data.page, pages: data.pages, total: data.total });
    } catch (err) {
      toast.error('Failed to load leads');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    const debounce = setTimeout(fetchLeads, filters.search ? 400 : 0);
    return () => clearTimeout(debounce);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters]);

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/leads/${deleteTarget._id}`);
      toast.success('Lead deleted');
      setDeleteTarget(null);
      fetchLeads();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to delete lead');
    } finally {
      setDeleting(false);
    }
  };

  const handleExport = (type) => {
    if (leads.length === 0) {
      toast.info('No leads to export on this page');
      return;
    }
    if (type === 'csv') exportToCSV(leads, 'mini-crm-leads.csv');
    if (type === 'excel') exportToExcel(leads, 'mini-crm-leads.xlsx');
    if (type === 'pdf') exportToPDF(leads, 'mini-crm-leads.pdf');
    setExportOpen(false);
    toast.success(`Exported ${leads.length} leads as ${type.toUpperCase()}`);
  };

  return (
    <div className="page">
      <div className="page-header">
        <h1>Leads</h1>
        <div className="header-actions">
          <div className="export-menu">
            <button className="btn btn-secondary" onClick={() => setExportOpen((o) => !o)}>
              <FiDownload /> Export
            </button>
            {exportOpen && (
              <div className="export-dropdown">
                <button onClick={() => handleExport('csv')}>
                  <FiFileText /> CSV
                </button>
                <button onClick={() => handleExport('excel')}>
                  <FiGrid /> Excel
                </button>
                <button onClick={() => handleExport('pdf')}>
                  <FiFileText /> PDF
                </button>
              </div>
            )}
          </div>
          <Link to="/leads/new" className="btn btn-primary">
            + Add Lead
          </Link>
        </div>
      </div>

      <SearchFilterBar filters={filters} onChange={setFilters} />

      {loading ? (
        <SkeletonTableRows rows={6} cols={11} />
      ) : (
        <>
          <LeadTable leads={leads} onDelete={setDeleteTarget} />
          <div className="table-footer">
            <span className="muted">Showing {leads.length} of {meta.total} leads</span>
            <Pagination
              page={meta.page}
              pages={meta.pages}
              onPageChange={(p) => setFilters((f) => ({ ...f, page: p }))}
            />
          </div>
        </>
      )}

      <ConfirmDialog
        isOpen={!!deleteTarget}
        title="Delete Lead"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? This action cannot be undone.`}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
        loading={deleting}
      />
    </div>
  );
};

export default Leads;
