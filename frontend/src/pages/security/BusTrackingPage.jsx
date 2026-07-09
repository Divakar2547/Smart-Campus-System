import React, { useState } from 'react';
import useFetch from '../../hooks/useFetch';
import { securityAPI } from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import Modal from '../../components/common/Modal';
import { formatDateTime } from '../../utils/helpers';
import toast from 'react-hot-toast';

export default function BusTrackingPage() {
  const [logModal, setLogModal] = useState({ open: false, bus: null });
  const [logForm, setLogForm] = useState({ actualArrival: '', actualDeparture: '', passengerCount: '', notes: '' });
  const [submitting, setSubmitting] = useState(false);

  const { data, loading } = useFetch(() => securityAPI.getBuses());
  const buses = data?.data || [];

  const handleLog = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {};
      if (logForm.actualArrival) payload.actualArrival = logForm.actualArrival;
      if (logForm.actualDeparture) payload.actualDeparture = logForm.actualDeparture;
      if (logForm.passengerCount) payload.passengerCount = Number(logForm.passengerCount);
      if (logForm.notes) payload.notes = logForm.notes;

      await securityAPI.logBusActivity(logModal.bus._id, payload);
      toast.success('Bus log recorded!');
      setLogModal({ open: false, bus: null });
      setLogForm({ actualArrival: '', actualDeparture: '', passengerCount: '', notes: '' });
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setSubmitting(false); }
  };

  return (
    <div className="space-y-6">
      <div><h1 className="page-title">Bus Tracking</h1><p className="page-subtitle">Log actual arrival and departure times for campus buses</p></div>
      <div className="card">
        <div className="card-body">
          <p className="text-sm text-amber-700 bg-amber-50 px-3 py-2 rounded-lg border border-amber-100">
            ℹ️ You can log actual timings. Bus master data can only be updated by Admin.
          </p>
        </div>
      </div>
      {loading ? <LoadingSpinner /> : buses.length === 0 ? <EmptyState icon="🚌" title="No buses configured" message="Contact admin to add bus details." /> : (
        <div className="grid gap-4">
          {buses.map(bus => (
            <div key={bus._id} className="card">
              <div className="card-body">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-2 flex-1">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">🚌</span>
                      <div>
                        <p className="font-bold text-gray-900">{bus.busNo}</p>
                        <p className="text-xs text-gray-500">{bus.route}</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
                      <div><p className="text-gray-500 text-xs">Driver</p><p className="font-medium">{bus.driverName}</p></div>
                      <div><p className="text-gray-500 text-xs">Phone</p><p className="font-medium">{bus.driverPhone}</p></div>
                      <div><p className="text-gray-500 text-xs">Scheduled Arrival</p><p className="font-medium text-green-700">{bus.scheduledArrival}</p></div>
                      <div><p className="text-gray-500 text-xs">Scheduled Departure</p><p className="font-medium text-blue-700">{bus.scheduledDeparture}</p></div>
                    </div>
                    {bus.stops?.length > 0 && (
                      <div className="flex items-center gap-2 text-xs text-gray-500 flex-wrap">
                        <span>Stops:</span>
                        {bus.stops.map(s => <span key={s.stopOrder} className="bg-gray-100 px-2 py-0.5 rounded-full">{s.stopName}</span>)}
                      </div>
                    )}
                  </div>
                  <button onClick={() => setLogModal({ open: true, bus })} className="btn-primary btn-sm flex-shrink-0">📝 Log Timing</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={logModal.open} onClose={() => setLogModal({ open: false, bus: null })} title={`Log Timing — ${logModal.bus?.busNo}`}>
        <form onSubmit={handleLog} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div><label className="form-label">Actual Arrival</label><input type="datetime-local" value={logForm.actualArrival} onChange={(e) => setLogForm({ ...logForm, actualArrival: e.target.value })} className="form-input" /></div>
            <div><label className="form-label">Actual Departure</label><input type="datetime-local" value={logForm.actualDeparture} onChange={(e) => setLogForm({ ...logForm, actualDeparture: e.target.value })} className="form-input" /></div>
          </div>
          <div><label className="form-label">Passenger Count</label><input type="number" min="0" value={logForm.passengerCount} onChange={(e) => setLogForm({ ...logForm, passengerCount: e.target.value })} className="form-input" placeholder="0" /></div>
          <div><label className="form-label">Notes</label><textarea value={logForm.notes} onChange={(e) => setLogForm({ ...logForm, notes: e.target.value })} rows={2} className="form-textarea" placeholder="Any delays or notes..." /></div>
          <div className="flex gap-3">
            <button type="submit" disabled={submitting} className="btn-primary">{submitting ? '⏳' : '💾'} Save Log</button>
            <button type="button" onClick={() => setLogModal({ open: false, bus: null })} className="btn-secondary">Cancel</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
