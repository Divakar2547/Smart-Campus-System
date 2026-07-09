import React, { useState } from 'react';
import useFetch from '../../hooks/useFetch';
import { securityAPI } from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import { TypeBadge } from '../../components/common/StatusBadge';
import { formatDateTime } from '../../utils/helpers';

export default function GateLogs() {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const { data, loading } = useFetch(() => securityAPI.getGateLogs({ date, limit: 50 }), [date]);
  const logs = data?.data || [];

  return (
    <div className="space-y-6">
      <div><h1 className="page-title">Gate Logs</h1><p className="page-subtitle">Student entry/exit records</p></div>
      <div className="card">
        <div className="card-body flex items-center gap-3">
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="form-input w-44" />
          <span className="text-sm text-gray-500">{data?.total || 0} records</span>
        </div>
      </div>
      {loading ? <LoadingSpinner /> : logs.length === 0 ? <EmptyState icon="📜" title="No gate logs for this date" /> : (
        <div className="card">
          <div className="table-wrapper">
            <table className="table">
              <thead><tr><th>Student</th><th>Type</th><th>Out Time</th><th>In Time</th><th>Expected Return</th><th>Status</th><th>Guard</th></tr></thead>
              <tbody>
                {logs.map(log => (
                  <tr key={log._id}>
                    <td><p className="font-medium">{log.studentId?.userId?.name}</p><p className="text-xs text-gray-400">{log.studentId?.registerNo}</p></td>
                    <td>{log.requestId ? <TypeBadge type={log.requestId.type} /> : '—'}</td>
                    <td>{formatDateTime(log.outTime)}</td>
                    <td>{log.inTime ? formatDateTime(log.inTime) : <span className="badge-pending badge">Outside</span>}</td>
                    <td>{log.expectedReturnTime ? formatDateTime(log.expectedReturnTime) : '—'}</td>
                    <td>{log.isLate ? <span className="badge-overdue badge">⚠️ Late</span> : log.inTime ? <span className="badge-completed badge">✅ On Time</span> : <span className="badge-pending badge">Pending</span>}</td>
                    <td className="text-sm">{log.verifiedBy?.name || '—'}</td>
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
