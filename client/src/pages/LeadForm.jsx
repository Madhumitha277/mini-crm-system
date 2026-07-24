import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../api/axios';
import Spinner from '../components/Spinner';

const SOURCES = [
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
const PRIORITIES = ['Low', 'Medium', 'High'];

const emptyForm = {
  name: '',
  email: '',
  phone: '',
  company: '',
  source: 'Website',
  message: '',
  priority: 'Medium',
  assignedTo: '',
};

const LeadForm = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isEdit) return;
    const fetchLead = async () => {
      try {
        const { data } = await api.get(`/leads/${id}`);
        const lead = data.data;
        setForm({
          name: lead.name || '',
          email: lead.email || '',
          phone: lead.phone || '',
          company: lead.company || '',
          source: lead.source || 'Website',
          message: lead.message || '',
          priority: lead.priority || 'Medium',
          assignedTo: lead.assignedTo || '',
        });
      } catch (err) {
        toast.error('Failed to load lead');
        navigate('/leads');
      } finally {
        setLoading(false);
      }
    };
    fetchLead();
  }, [id, isEdit, navigate]);

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Name is required';
    if (!form.email.trim()) {
      errs.email = 'Email is required';
    } else if (!/^\S+@\S+\.\S+$/.test(form.email)) {
      errs.email = 'Enter a valid email address';
    }
    if (form.phone && !/^[0-9+\-\s()]{7,15}$/.test(form.phone)) {
      errs.phone = 'Enter a valid phone number';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSaving(true);
    try {
      if (isEdit) {
        await api.put(`/leads/${id}`, form);
        toast.success('Lead updated successfully');
        navigate(`/leads/${id}`);
      } else {
        const { data } = await api.post('/leads', form);
        toast.success('Lead created successfully');
        navigate(`/leads/${data.data._id}`);
      }
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to save lead');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="full-page-center">
        <Spinner label="Loading lead..." />
      </div>
    );
  }

  return (
    <div className="page">
      <div className="page-header">
        <h1>{isEdit ? 'Edit Lead' : 'Add Lead'}</h1>
      </div>

      <form className="card form-card" onSubmit={handleSubmit}>
        <div className="form-grid">
          <label>
            <span>Name *</span>
            <input name="name" value={form.name} onChange={handleChange} placeholder="Full name" />
            {errors.name && <small className="field-error">{errors.name}</small>}
          </label>

          <label>
            <span>Email *</span>
            <input name="email" type="email" value={form.email} onChange={handleChange} placeholder="name@example.com" />
            {errors.email && <small className="field-error">{errors.email}</small>}
          </label>

          <label>
            <span>Phone</span>
            <input name="phone" value={form.phone} onChange={handleChange} placeholder="9876543210" />
            {errors.phone && <small className="field-error">{errors.phone}</small>}
          </label>

          <label>
            <span>Company</span>
            <input name="company" value={form.company} onChange={handleChange} placeholder="Company name" />
          </label>

          <label>
            <span>Source</span>
            <select name="source" value={form.source} onChange={handleChange}>
              {SOURCES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>

          <label>
            <span>Priority</span>
            <select name="priority" value={form.priority} onChange={handleChange}>
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </label>

          <label>
            <span>Assigned To</span>
            <input name="assignedTo" value={form.assignedTo} onChange={handleChange} placeholder="e.g. Admin" />
          </label>

          <label className="full-width">
            <span>Message</span>
            <textarea name="message" value={form.message} onChange={handleChange} rows={4} placeholder="Notes from initial inquiry..." />
          </label>
        </div>

        <div className="form-actions">
          <button type="button" className="btn btn-ghost" onClick={() => navigate(-1)}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Lead'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default LeadForm;
