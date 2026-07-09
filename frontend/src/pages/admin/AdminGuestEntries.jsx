import React, { useState } from 'react';
import useFetch from '../../hooks/useFetch';
import { adminAPI } from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import { formatDateTime } from '../../utils/helpers';

export default function AdminGuestEntries() {
  const [statusFilter, setStatusFilter] = useState('');
  const { data, loading } = useFetch(() => adminAPI.getGuestEntries({ status: statusFilter, limit: 50 }), [statusFilter]);
  const entries = data?.data || [];

  return (
    <div className="space-y-6">
      <div><h1 className="page-title">Guest Entries</h1><p className="page-subtitle">All campus visitor records</p></div>
      <div className="card"><div className="card-body flex gap-2">
        {['', 'inside', 'exited'].map(s => (
          <button key={s || 'all'} onClick={() => setStatusFilter(s)} className={`btn btn-sm ${statusFilter === s ? 'btn-primary' : 'btn-secondary'}`}>
            {s === 'inside' ? '🟢 Inside' : s === 'exited' ? '🔴 Exited' : 'All'}
          </button>
        ))}
        <span className="self-center text-sm text-gray-500">{data?.total || 0} entries</span>
      </div></div>
      {loading ? <LoadingSpinner /> : entries.length === 0 ? <EmptyState icon="🧾" title="No guest entries" /> : (
        <div className="card">
          <div className="table-wrapper">
            <table className="table">
              <thead><tr><th>Guest</th><th>Phone</th><th>Vehicle</th><th>Purpose</th><th>Visiting</th><th>Entry</th><th>Exit</th><th>Status</th><th>Logged By</th></tr></thead>
              <tbody>
                {entries.map(e => (
                  <tr key={e._id}>
                    <td className="font-medium">{e.name}</td>
                    <td>{e.phone}</td>
                    <td>{e.vehicleNo ? <><p>{e.vehicleNo}</p><p className="text-xs text-gray-400">{e.vehicleType}</p></> : '—'}</td>
                    <td className="max-w-32"><p className="truncate">{e.purpose}</p></td>
                    <td>{e.visitingPerson || '—'}</td>
                    <td>{formatDateTime(e.entryTime)}</td>
                    <td>{e.exitTime ? formatDateTime(e.exitTime) : '—'}</td>
                    <td><span className={`badge ${e.status === 'inside' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>{e.status}</span></td>
                    <td>{e.loggedBy?.name || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
