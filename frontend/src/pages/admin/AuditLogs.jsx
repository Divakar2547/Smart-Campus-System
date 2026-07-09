import React, { useState } from 'react';
import useFetch from '../../hooks/useFetch';
import { adminAPI } from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import Pagination from '../../components/common/Pagination';
import { timeAgo } from '../../utils/helpers';

const roleBadge = { admin: 'bg-red-100 text-red-700', student: 'bg-blue-100 text-blue-700', parent: 'bg-green-100 text-green-700', staff: 'bg-indigo-100 text-indigo-700', security: 'bg-orange-100 text-orange-700' };

export default function AuditLogs() {
  const [page, setPage] = useState(1);
  const { data, loading } = useFetch(() => adminAPI.getAuditLogs({ page, limit: 25 }), [page]);
  const logs = data?.data || [];

  return (
    <div className="space-y-6">
      <div><h1 className="page-title">Audit Logs</h1><p className="page-subtitle">Full system activity trail</p></div>
      <div className="card"><div className="card-body"><p className="text-sm text-gray-500">{data?.total || 0} total audit entries</p></div></div>
      {loading ? <LoadingSpinner /> : logs.length === 0 ? <EmptyState icon="🔍" title="No audit logs" /> : (
        <div className="card">
          <div className="table-wrapper">
            <table className="table">
              <thead><tr><th>Time</th><th>User</th><th>Role</th><th>Action</th><th>Target</th><th>IP</th></tr></thead>
              <tbody>
                {logs.map(log => (
                  <tr key={log._id}>
                    <td className="text-xs text-gray-500 whitespace-nowrap">{timeAgo(log.createdAt)}</td>
                    <td><p className="font-medium text-sm">{log.performedBy?.name || '—'}</p><p className="text-xs text-gray-400">{log.performedBy?.email}</p></td>
                    <td>{log.performedBy?.role && <span className={`badge ${roleBadge[log.performedBy.role] || 'badge-info'}`}>{log.performedBy.role}</span>}</td>
                    <td><span className="bg-gray-100 text-gray-700 badge">{log.action}</span></td>
                    <td className="text-xs text-gray-500">{log.targetModel || '—'}</td>
                    <td className="text-xs text-gray-400">{log.ipAddress || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      <Pagination page={page} pages={Math.ceil((data?.total || 0) / 25)} onPage={setPage} />
    </div>
  );
}
