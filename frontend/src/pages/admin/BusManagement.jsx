import React, { useState, useEffect } from 'react';
import useFetch from '../../hooks/useFetch';
import { adminAPI } from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import Modal from '../../components/common/Modal';
import { formatDateTime } from '../../utils/helpers';
import toast from 'react-hot-toast';

const EMPTY = { busNo: '', driverName: '', driverPhone: '', route: '', scheduledArrival: '', scheduledDeparture: '', capacity: 50 };

export default function BusManagement() {
  const [modal, setModal] = useState({ open: false, bus: null });
  const [form, setForm] = useState(EMPTY);
  const [submitting, setSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState('buses');

  const { data, loading, refetch } = useFetch(() => adminAPI.getBuses());
  const buses = data?.data || [];

  const { data: logsData, loading: logsLoading, refetch: refetchLogs } = useFetch(() => adminAPI.getBusLogs({ limit: 50 }), [], false);
  const busLogs = logsData?.data || [];

  useEffect(() => { if (activeTab === 'logs') refetchLogs(); }, [activeTab]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (modal.bus) { await adminAPI.updateBus(modal.bus._id, form); toast.success('Bus updated!'); }
      else { await adminAPI.addBus(form); toast.success('Bus added!'); }
      setModal({ open: false, bus: null }); setForm(EMPTY); refetch();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setSubmitting(false); }
  };

  const handleDelete = async (id, busNo) => {
    if (!window.confirm(`Delete bus "${busNo}"? This cannot be undone.`)) return;
    try { await adminAPI.deleteBus(id); toast.success('Bus deleted'); refetch(); }
    catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const openEdit = (bus) => {
    setForm({ busNo: bus.busNo, driverName: bus.driverName, driverPhone: bus.driverPhone, route: bus.route, scheduledArrival: bus.scheduledArrival, scheduledDeparture: bus.scheduledDeparture, capacity: bus.capacity });
    setModal({ open: true, bus });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="page-title">Bus Management</h1><p className="page-subtitle">Manage campus transport fleet</p></div>
        <button onClick={() => { setForm(EMPTY); setModal({ open: true, bus: null }); }} className="btn-primary">➕ Add Bus</button>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-gray-200">
        {[{ key: 'buses', label: '🚌 Buses' }, { key: 'logs', label: '📋 Bus Records' }].map(t => (
          <button key={t.key} onClick={() => setActiveTab(t.key)}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
              activeTab === t.key ? 'border-primary-600 text-primary-600' : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}>{t.label}</button>
        ))}
      </div>

      {/* Buses Tab */}
      {activeTab === 'buses' && (
        loading ? <LoadingSpinner /> : buses.length === 0 ? <EmptyState icon="🚌" title="No buses added" action={<button onClick={() => setModal({ open: true, bus: null })} className="btn-primary">Add First Bus</button>} /> : (
          <div className="grid gap-4">
            {buses.map(bus => (
              <div key={bus._id} className="card">
                <div className="card-body">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-4 flex-1">
                      <span className="text-3xl">🚌</span>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 flex-1 text-sm">
                        <div><p className="text-gray-400 text-xs">Bus No</p><p className="font-bold">{bus.busNo}</p></div>
                        <div><p className="text-gray-400 text-xs">Driver</p><p className="font-medium">{bus.driverName}</p><p className="text-xs text-gray-500">{bus.driverPhone}</p></div>
                        <div><p className="text-gray-400 text-xs">Route</p><p className="font-medium">{bus.route}</p></div>
                        <div><p className="text-gray-400 text-xs">Schedule</p><p className="text-green-700">▲ {bus.scheduledArrival}</p><p className="text-blue-700">▼ {bus.scheduledDeparture}</p></div>
                      </div>
                    </div>
                    <button onClick={() => openEdit(bus)} className="btn-secondary btn-sm flex-shrink-0">✏️ Edit</button>
                  <button onClick={() => handleDelete(bus._id, bus.busNo)} className="btn-danger btn-sm flex-shrink-0">🗑️ Del</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {/* Bus Records Tab */}
      {activeTab === 'logs' && (
        logsLoading ? <LoadingSpinner /> : busLogs.length === 0 ? <EmptyState icon="📋" title="No bus records yet" message="Security logs bus timings from the Bus Tracking page." /> : (
          <div className="card">
            <div className="table-wrapper">
              <table className="table">
                <thead>
                  <tr><th>Bus No</th><th>Route</th><th>Date</th><th>Entry Time</th><th>Exit Time</th><th>Arrival Status</th><th>Departure Status</th><th>Passengers</th><th>Notes / Reason</th><th>Logged By</th></tr>
                </thead>
                <tbody>
                  {busLogs.map(log => (
                    <tr key={log._id}>
                      <td className="font-medium">{log.busId?.busNo || '—'}</td>
                      <td className="text-xs text-gray-500">{log.busId?.route || '—'}</td>
                      <td>{log.logDate ? new Date(log.logDate).toLocaleDateString() : '—'}</td>
                      <td>{log.actualArrival ? formatDateTime(log.actualArrival) : '—'}</td>
                      <td>{log.actualDeparture ? formatDateTime(log.actualDeparture) : '—'}</td>
                      <td>{log.actualArrival ? (log.isArrivalLate ? <span className="badge bg-red-100 text-red-700">🔴 Late {log.arrivalDelay}min</span> : <span className="badge bg-green-100 text-green-700">✅ On Time</span>) : '—'}</td>
                      <td>{log.actualDeparture ? (log.isEarlyDeparture ? <span className="badge bg-orange-100 text-orange-700">⚠️ Early {Math.abs(log.departureDelay)}min</span> : log.departureDelay > 0 ? <span className="badge bg-red-100 text-red-700">🔴 Late {log.departureDelay}min</span> : <span className="badge bg-green-100 text-green-700">✅ On Time</span>) : '—'}</td>
                      <td>{log.passengerCount || 0}</td>
                      <td className="max-w-48 text-xs text-gray-500">
                        {log.earlyDepartureReason && <p className="text-orange-600">⚠️ {log.earlyDepartureReason}</p>}
                        {log.notes && <p>{log.notes}</p>}
                        {!log.earlyDepartureReason && !log.notes && '—'}
                      </td>
                      <td className="text-xs text-gray-500">{log.loggedBy?.name || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )
      )}

      <Modal open={modal.open} onClose={() => { setModal({ open: false, bus: null }); setForm(EMPTY); }} title={modal.bus ? 'Edit Bus' : 'Add Bus'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div><label className="form-label">Bus No *</label><input value={form.busNo} onChange={(e) => setForm({ ...form, busNo: e.target.value })} className="form-input" placeholder="TN01AB1234" disabled={!!modal.bus} /></div>
            <div><label className="form-label">Capacity</label><input type="number" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: Number(e.target.value) })} className="form-input" /></div>
            <div><label className="form-label">Driver Name *</label><input value={form.driverName} onChange={(e) => setForm({ ...form, driverName: e.target.value })} className="form-input" /></div>
            <div><label className="form-label">Driver Phone *</label><input value={form.driverPhone} onChange={(e) => setForm({ ...form, driverPhone: e.target.value })} className="form-input" /></div>
            <div className="col-span-2"><label className="form-label">Route *</label><input value={form.route} onChange={(e) => setForm({ ...form, route: e.target.value })} className="form-input" placeholder="Route 1 - City Center via Main Road" /></div>
            <div><label className="form-label">Scheduled Arrival (HH:MM) *</label><input type="time" value={form.scheduledArrival} onChange={(e) => setForm({ ...form, scheduledArrival: e.target.value })} className="form-input" /></div>
            <div><label className="form-label">Scheduled Departure (HH:MM) *</label><input type="time" value={form.scheduledDeparture} onChange={(e) => setForm({ ...form, scheduledDeparture: e.target.value })} className="form-input" /></div>
          </div>
          <div className="flex gap-3">
            <button type="submit" disabled={submitting} className="btn-primary">{submitting ? '⏳' : modal.bus ? '💾 Update' : '➕ Add'} Bus</button>
            <button type="button" onClick={() => { setModal({ open: false, bus: null }); setForm(EMPTY); }} className="btn-secondary">Cancel</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
