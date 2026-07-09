import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { studentAPI } from '../../services/api';
import toast from 'react-hot-toast';

export default function ApplyPermission() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ reason: '', outingDate: '', expectedReturnTime: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.reason || !form.outingDate || !form.expectedReturnTime) { toast.error('All fields required'); return; }
    setLoading(true);
    try {
      await studentAPI.applyPermission(form);
      toast.success('Permission request submitted!');
      navigate('/student/requests');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit');
    } finally { setLoading(false); }
  };

  return (
    <div className="max-w-2xl">
      <div className="mb-6">
        <h1 className="page-title">Apply for Permission</h1>
        <p className="page-subtitle">Permission to leave during college hours. Requires staff approval.</p>
      </div>
      <div className="card mb-6">
        <div className="card-body">
          <p className="text-sm font-medium text-gray-700 mb-3">Approval Workflow</p>
          <div className="flex items-center gap-2 text-xs flex-wrap">
            {['You Apply', 'Staff Approves', 'QR Generated', 'Security Exit', 'Security Entry'].map((step, i, arr) => (
              <React.Fragment key={step}>
                <span className="bg-teal-50 text-teal-700 px-2 py-1 rounded-full">{step}</span>
                {i < arr.length - 1 && <span className="text-gray-300">→</span>}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>
      <div className="card">
        <div className="card-header"><h2 className="font-semibold text-gray-900">Permission Details</h2></div>
        <div className="card-body">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="form-label">Departure Date & Time *</label>
                <input type="datetime-local" value={form.outingDate}
                  onChange={(e) => setForm({ ...form, outingDate: e.target.value })}
                  min={new Date().toISOString().slice(0, 16)} className="form-input" />
              </div>
              <div>
                <label className="form-label">Expected Return *</label>
                <input type="datetime-local" value={form.expectedReturnTime}
                  onChange={(e) => setForm({ ...form, expectedReturnTime: e.target.value })}
                  min={form.outingDate || new Date().toISOString().slice(0, 16)} className="form-input" />
              </div>
            </div>
            <div>
              <label className="form-label">Reason *</label>
              <textarea value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })}
                rows={4} className="form-textarea" placeholder="State the reason for leaving campus..." />
            </div>
            <div className="flex gap-3 pt-2">
              <button type="submit" disabled={loading} className="btn-primary">
                {loading ? '⏳ Submitting...' : '📤 Submit Permission Request'}
              </button>
              <button type="button" onClick={() => navigate('/student')} className="btn-secondary">Cancel</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
