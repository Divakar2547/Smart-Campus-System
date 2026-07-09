import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { studentAPI } from '../../services/api';
import toast from 'react-hot-toast';

export default function ApplyLeave() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ reason: '', fromDate: '', toDate: '' });
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.reason || !form.fromDate || !form.toDate) { toast.error('All fields are required'); return; }
    if (new Date(form.fromDate) > new Date(form.toDate)) { toast.error('From date must be before to date'); return; }

    const fd = new FormData();
    fd.append('reason', form.reason);
    fd.append('fromDate', form.fromDate);
    fd.append('toDate', form.toDate);
    if (file) fd.append('attachment', file);

    setLoading(true);
    try {
      await studentAPI.applyLeave(fd);
      toast.success('Leave application submitted successfully!');
      navigate('/student/requests');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit leave');
    } finally { setLoading(false); }
  };

  return (
    <div className="max-w-2xl">
      <div className="mb-6">
        <h1 className="page-title">Apply for Leave</h1>
        <p className="page-subtitle">Submit a leave request. Requires parent then staff approval.</p>
      </div>

      {/* Workflow info */}
      <div className="card mb-6">
        <div className="card-body">
          <p className="text-sm font-medium text-gray-700 mb-3">Approval Workflow</p>
          <div className="flex items-center gap-2 text-xs text-gray-600 flex-wrap">
            {['You Apply', 'Parent Approves', 'Staff Approves', 'Security Verifies', 'Completed'].map((step, i, arr) => (
              <React.Fragment key={step}>
                <span className="bg-primary-50 text-primary-700 px-2 py-1 rounded-full">{step}</span>
                {i < arr.length - 1 && <span className="text-gray-300">→</span>}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header"><h2 className="font-semibold text-gray-900">Leave Details</h2></div>
        <div className="card-body">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="form-label">From Date *</label>
                <input type="date" value={form.fromDate} onChange={(e) => setForm({ ...form, fromDate: e.target.value })}
                  min={new Date().toISOString().split('T')[0]} className="form-input" />
              </div>
              <div>
                <label className="form-label">To Date *</label>
                <input type="date" value={form.toDate} onChange={(e) => setForm({ ...form, toDate: e.target.value })}
                  min={form.fromDate || new Date().toISOString().split('T')[0]} className="form-input" />
              </div>
            </div>
            <div>
              <label className="form-label">Reason *</label>
              <textarea value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })}
                rows={4} className="form-textarea" placeholder="Explain the reason for your leave request..." />
            </div>
            <div>
              <label className="form-label">Attachment (optional)</label>
              <input type="file" accept=".jpg,.jpeg,.png,.pdf,.doc,.docx"
                onChange={(e) => setFile(e.target.files[0])}
                className="form-input file:mr-3 file:px-3 file:py-1 file:rounded-lg file:border-0 file:bg-primary-50 file:text-primary-700 file:text-sm cursor-pointer" />
              <p className="form-error">Upload medical certificate, proof, etc. (Max 5 MB)</p>
            </div>
            <div className="flex gap-3 pt-2">
              <button type="submit" disabled={loading} className="btn-primary">
                {loading ? '⏳ Submitting...' : '📤 Submit Leave Request'}
              </button>
              <button type="button" onClick={() => navigate('/student')} className="btn-secondary">Cancel</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
