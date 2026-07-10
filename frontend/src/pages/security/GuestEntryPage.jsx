import React, { useState } from 'react';
import useFetch from '../../hooks/useFetch';
import { securityAPI } from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import Modal from '../../components/common/Modal';
import { formatDateTime } from '../../utils/helpers';
import toast from 'react-hot-toast';

const EMPTY_FORM = { name: '', phone: '', address: '', vehicleNo: '', vehicleType: 'none', purpose: '', visitingPerson: '', department: '', entryTime: new Date().toISOString().slice(0, 16) };

export default function GuestEntryPage() {
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [statusFilter, setStatusFilter] = useState('inside');
  const [exitLoading, setExitLoading] = useState('');

  const { data, loading, refetch } = useFetch(
    () => securityAPI.getGuestEntries({ status: statusFilter, limit: 30 }),
    [statusFilter]
  );
  const entries = data?.data || [];

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.phone || !form.address || !form.purpose) { toast.error('Name, phone, address and purpose required'); return; }
    setSubmitting(true);
    try {
      await securityAPI.addGuestEntry(form);
      toast.success('Guest entry logged!');
      setForm(EMPTY_FORM); setShowModal(false); refetch();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setSubmitting(false); }
  };

  const handleExit = async (id) => {
    setExitLoading(id);
    try {
      await securityAPI.markGuestExit(id);
      toast.success('Guest exit recorded');
      refetch();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setExitLoading(''); }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="page-title">Guest Entry</h1><p className="page-subtitle">Log and manage campus visitors</p></div>
        <button onClick={() => setShowModal(true)} className="btn-primary">➕ New Guest Entry</button>
      </div>

      <div className="card">
        <div className="card-body flex gap-2">
          {['inside', 'exited', ''].map((s) => (
            <button key={s || 'all'} onClick={() => setStatusFilter(s)}
              className={`btn btn-sm ${statusFilter === s ? 'btn-primary' : 'btn-secondary'}`}>
              {s === 'inside' ? '🟢 Inside' : s === 'exited' ? '🔴 Exited' : 'All'}
            </button>
          ))}
          <span className="self-center text-sm text-gray-500">{data?.total || 0} records</span>
        </div>
      </div>

      {loading ? <LoadingSpinner /> : entries.length === 0 ? <EmptyState icon="🧾" title="No guest entries" /> : (
        <div className="card">
          <div className="table-wrapper">
            <table className="table">
              <thead><tr><th>Name</th><th>Phone</th><th>Vehicle</th><th>Purpose</th><th>Entry</th><th>Exit</th><th>Status</th><th></th></tr></thead>
              <tbody>
                {entries.map(e => (
                  <tr key={e._id}>
                    <td><p className="font-medium">{e.name}</p><p className="text-xs text-gray-400">{e.visitingPerson || ''}</p></td>
                    <td>{e.phone}</td>
                    <td>{e.vehicleNo || '—'}<p className="text-xs text-gray-400">{e.vehicleType !== 'none' ? e.vehicleType : ''}</p></td>
                    <td className="max-w-32"><p className="truncate">{e.purpose}</p></td>
                    <td>{formatDateTime(e.entryTime)}</td>
                    <td>{e.exitTime ? formatDateTime(e.exitTime) : '—'}</td>
                    <td><span className={`badge ${e.status === 'inside' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>{e.status}</span></td>
                    <td>{e.status === 'inside' && (
                      <button onClick={() => handleExit(e._id)} disabled={exitLoading === e._id} className="btn-secondary btn-sm">
                        {exitLoading === e._id ? '⏳' : '🚪 Exit'}
                      </button>
                    )}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal open={showModal} onClose={() => setShowModal(false)} title="New Guest Entry" size="lg">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div><label className="form-label">Name *</label><input name="name" value={form.name} onChange={handleChange} className="form-input" placeholder="Guest name" /></div>
            <div><label className="form-label">Phone *</label><input name="phone" value={form.phone} onChange={handleChange} className="form-input" placeholder="10-digit number" /></div>
            <div className="col-span-2"><label className="form-label">Address *</label><textarea name="address" value={form.address} onChange={handleChange} rows={2} className="form-textarea" placeholder="Full address" /></div>
            <div><label className="form-label">Vehicle No</label><input name="vehicleNo" value={form.vehicleNo} onChange={handleChange} className="form-input" placeholder="TN01AB1234" /></div>
            <div><label className="form-label">Vehicle Type</label>
              <select name="vehicleType" value={form.vehicleType} onChange={handleChange} className="form-select">
                {['none','car','bike','auto','truck','van','other'].map(v => <option key={v} value={v}>{v}</option>)}
              </select>
            </div>
            <div className="col-span-2"><label className="form-label">Purpose *</label><input name="purpose" value={form.purpose} onChange={handleChange} className="form-input" placeholder="Purpose of visit" /></div>
            <div><label className="form-label">Visiting Person</label><input name="visitingPerson" value={form.visitingPerson} onChange={handleChange} className="form-input" placeholder="Who are they meeting?" /></div>
            <div><label className="form-label">Department</label><input name="department" value={form.department} onChange={handleChange} className="form-input" placeholder="Department" /></div>
            <div><label className="form-label">Entry Time *</label><input type="datetime-local" name="entryTime" value={form.entryTime} onChange={handleChange} className="form-input" /></div>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={submitting} className="btn-primary">{submitting ? '⏳' : '✅'} Log Guest Entry</button>
            <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
