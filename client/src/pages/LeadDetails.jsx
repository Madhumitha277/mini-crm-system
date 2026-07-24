import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import {
  FiEdit2,
  FiTrash2,
  FiMail,
  FiPhone,
  FiBriefcase,
  FiTag,
  FiArrowLeft,
  FiFile,
  FiPlus,
  FiUser,
  FiFlag,
} from 'react-icons/fi';
import api from '../api/axios';
import Spinner from '../components/Spinner';
import StatusBadge from '../components/StatusBadge';
import NoteList from '../components/NoteList';
import ConfirmDialog from '../components/ConfirmDialog';
import RecentActivity from '../components/RecentActivity';
import EmptyState from '../components/EmptyState';

const STATUS_OPTIONS = ['New', 'Contacted', 'Qualified', 'Converted', 'Lost'];
const PRIORITY_OPTIONS = ['Low', 'Medium', 'High'];

const formatDate = (d) => (d ? new Date(d).toISOString().slice(0, 10) : '');
const formatDisplayDate = (d) =>
  d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '-';

const LeadDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [lead, setLead] = useState(null);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [followUpDate, setFollowUpDate] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [fileName, setFileName] = useState('');
  const [fileUrl, setFileUrl] = useState('');

  const fetchLead = async () => {
    try {
      const [leadRes, activityRes] = await Promise.all([
        api.get(`/leads/${id}`),
        api.get(`/leads/${id}/activities`),
      ]);
      setLead(leadRes.data.data);
      setFollowUpDate(formatDate(leadRes.data.data.followUpDate));
      setActivities(activityRes.data.data);
    } catch (err) {
      toast.error('Failed to load lead');
      navigate('/leads');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLead();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const refreshActivities = async () => {
    try {
      const { data } = await api.get(`/leads/${id}/activities`);
      setActivities(data.data);
    } catch {
      // non-critical
    }
  };

  const handleStatusChange = async (status) => {
    setUpdatingStatus(true);
    try {
      const { data } = await api.patch(`/leads/${id}/status`, { status });
      setLead(data.data);
      toast.success(`Status updated to ${status}`);
      refreshActivities();
    } catch (err) {
      toast.error('Failed to update status');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handlePriorityChange = async (priority) => {
    try {
      const { data } = await api.put(`/leads/${id}`, { priority });
      setLead(data.data);
      toast.success(`Priority set to ${priority}`);
      refreshActivities();
    } catch (err) {
      toast.error('Failed to update priority');
    }
  };

  const handleFollowUpSave = async () => {
    try {
      const { data } = await api.patch(`/leads/${id}/followup`, {
        followUpDate: followUpDate || null,
        followUpCompleted: false,
      });
      setLead(data.data);
      toast.success('Follow-up date updated');
      refreshActivities();
    } catch (err) {
      toast.error('Failed to update follow-up');
    }
  };

  const handleMarkComplete = async () => {
    try {
      const { data } = await api.patch(`/leads/${id}/followup`, { followUpCompleted: true });
      setLead(data.data);
      toast.success('Follow-up marked complete');
      refreshActivities();
    } catch (err) {
      toast.error('Failed to update follow-up');
    }
  };

  const handleAddNote = async (text) => {
    try {
      const { data } = await api.post(`/leads/${id}/notes`, { text });
      setLead(data.data);
      toast.success('Note added');
      refreshActivities();
    } catch (err) {
      toast.error('Failed to add note');
    }
  };

  const handleUpdateNote = async (noteId, text) => {
    try {
      const { data } = await api.put(`/leads/${id}/notes/${noteId}`, { text });
      setLead(data.data);
      toast.success('Note updated');
      refreshActivities();
    } catch (err) {
      toast.error('Failed to update note');
    }
  };

  const handleDeleteNote = async (noteId) => {
    try {
      const { data } = await api.delete(`/leads/${id}/notes/${noteId}`);
      setLead(data.data);
      toast.success('Note deleted');
      refreshActivities();
    } catch (err) {
      toast.error('Failed to delete note');
    }
  };

  const handleAddFile = async (e) => {
    e.preventDefault();
    if (!fileName.trim() || !fileUrl.trim()) return;
    try {
      const { data } = await api.post(`/leads/${id}/files`, { name: fileName, url: fileUrl });
      setLead(data.data);
      setFileName('');
      setFileUrl('');
      toast.success('File attached');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to attach file');
    }
  };

  const handleDeleteFile = async (fileId) => {
    try {
      const { data } = await api.delete(`/leads/${id}/files/${fileId}`);
      setLead(data.data);
      toast.success('File removed');
    } catch (err) {
      toast.error('Failed to remove file');
    }
  };

  const handleDeleteLead = async () => {
    setDeleting(true);
    try {
      await api.delete(`/leads/${id}`);
      toast.success('Lead deleted');
      navigate('/leads');
    } catch (err) {
      toast.error('Failed to delete lead');
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="full-page-center">
        <Spinner label="Loading lead details..." />
      </div>
    );
  }

  if (!lead) return null;

  return (
    <div className="page">
      <button className="back-link" onClick={() => navigate('/leads')}>
        <FiArrowLeft /> Back to Leads
      </button>

      <div className="page-header">
        <div>
          <h1>{lead.name}</h1>
          <StatusBadge status={lead.status} />
        </div>
        <div className="header-actions">
          <Link to={`/leads/${id}/edit`} className="btn btn-ghost">
            <FiEdit2 /> Edit
          </Link>
          <button className="btn btn-danger" onClick={() => setShowDeleteConfirm(true)}>
            <FiTrash2 /> Delete
          </button>
        </div>
      </div>

      <div className="details-grid">
        {/* Lead Profile */}
        <div className="card">
          <h3>Lead Profile</h3>
          <div className="info-row">
            <FiMail /> <span>{lead.email}</span>
          </div>
          <div className="info-row">
            <FiPhone /> <span>{lead.phone || 'Not provided'}</span>
          </div>
          <div className="info-row">
            <FiTag /> <span>{lead.source}</span>
          </div>
          <div className="info-row">
            <FiUser /> <span>Assigned to {lead.assignedTo || 'Unassigned'}</span>
          </div>
          {lead.message && (
            <div className="lead-message">
              <p className="label">Original Message</p>
              <p>{lead.message}</p>
            </div>
          )}
        </div>

        {/* Company Information */}
        <div className="card">
          <h3>Company Information</h3>
          <div className="info-row">
            <FiBriefcase /> <span>{lead.company || 'Not provided'}</span>
          </div>
          <div className="info-row">
            <span className="muted">Lead created {formatDisplayDate(lead.createdAt)}</span>
          </div>
          <div className="info-row">
            <span className="muted">Last updated {formatDisplayDate(lead.updatedAt)}</span>
          </div>

          <h3 className="section-spacing">Priority</h3>
          <div className="status-select-row">
            {PRIORITY_OPTIONS.map((p) => (
              <button
                key={p}
                className={`status-chip ${lead.priority === p ? 'active' : ''}`}
                onClick={() => handlePriorityChange(p)}
              >
                <FiFlag /> {p}
              </button>
            ))}
          </div>
        </div>

        {/* Status */}
        <div className="card">
          <h3>Status</h3>
          <div className="status-select-row">
            {STATUS_OPTIONS.map((s) => (
              <button
                key={s}
                className={`status-chip ${lead.status === s ? 'active' : ''}`}
                onClick={() => handleStatusChange(s)}
                disabled={updatingStatus}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Follow-ups */}
        <div className="card">
          <h3>Follow-ups</h3>
          <div className="followup-row">
            <input type="date" value={followUpDate} onChange={(e) => setFollowUpDate(e.target.value)} />
            <button className="btn btn-secondary" onClick={handleFollowUpSave}>
              Save
            </button>
          </div>
          {lead.followUpDate && (
            <div className="followup-status">
              {lead.followUpCompleted ? (
                <span className="badge badge-converted">Completed</span>
              ) : lead.isOverdue ? (
                <span className="badge badge-lost">Overdue</span>
              ) : (
                <span className="badge badge-new">Pending</span>
              )}
              {!lead.followUpCompleted && (
                <button className="btn btn-ghost btn-sm" onClick={handleMarkComplete}>
                  Mark Complete
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Communication History / Notes */}
      <div className="card">
        <h3>Communication History &amp; Notes</h3>
        <NoteList notes={lead.notes} onAdd={handleAddNote} onUpdate={handleUpdateNote} onDelete={handleDeleteNote} />
      </div>

      {/* Files */}
      <div className="card">
        <h3>Files</h3>
        <form className="file-form" onSubmit={handleAddFile}>
          <input
            type="text"
            placeholder="File name (e.g. Proposal.pdf)"
            value={fileName}
            onChange={(e) => setFileName(e.target.value)}
          />
          <input
            type="text"
            placeholder="File URL (Google Drive, Dropbox, etc.)"
            value={fileUrl}
            onChange={(e) => setFileUrl(e.target.value)}
          />
          <button type="submit" className="btn btn-primary btn-sm">
            <FiPlus /> Attach
          </button>
        </form>

        {(!lead.files || lead.files.length === 0) ? (
          <EmptyState message="No files attached yet. Add a link to a proposal, contract, or document above." />
        ) : (
          <ul className="file-list">
            {lead.files.map((f) => (
              <li key={f._id} className="file-item">
                <FiFile />
                <a href={f.url} target="_blank" rel="noreferrer" className="file-link">
                  {f.name}
                </a>
                <span className="muted">{formatDisplayDate(f.uploadedAt)}</span>
                <button className="icon-btn danger" onClick={() => handleDeleteFile(f._id)} title="Remove file">
                  <FiTrash2 />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Timeline / Activity History */}
      <RecentActivity activities={activities} />

      <ConfirmDialog
        isOpen={showDeleteConfirm}
        title="Delete Lead"
        message={`Are you sure you want to delete "${lead.name}"? This action cannot be undone.`}
        onConfirm={handleDeleteLead}
        onCancel={() => setShowDeleteConfirm(false)}
        loading={deleting}
      />
    </div>
  );
};

export default LeadDetails;
