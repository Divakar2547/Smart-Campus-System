import React, { useState } from 'react';
import useFetch from '../../hooks/useFetch';
import { adminAPI } from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import Pagination from '../../components/common/Pagination';
import { TypeBadge, StatusBadge } from '../../components/common/StatusBadge';
import { formatDate, formatDateTime } from '../../utils/helpers';

export default function AdminRequests() {
  const [filters, setFilters] = useState({ type: '', status: '', page: 1 });
  const { data, loading } = useFetch(
    () => adminAPI.getRequests({ ...filters, limit: 20 }),
    [filters.type, filters.status, filters.page]
  );
  const requests = data?.data || [];

  return (
    <div className="space-y-6">
      <div><h1 className="page-title">All Requests</h1><p className="page-subtitle">Monitor all student leave, outing, and permission requests</p></div>
      <div className="card">
        <div className="card-body flex gap-3 flex-wrap">
          <select value={filters.type} onChange={(e) => setFilters({ ...filters, type: e.target.value, page: 1 })} className="form-select w-36">
            <option value="">All Types</option>
            <option value="leave">Leave</option>
            <option value="outing">Outing</option>
            <option value="permission">Permission</option>
          </select>
          <select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value, page: 1 })} className="form-select w-44">
            <option value="">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="parent_approved">Parent Approved</option>
            <option value="staff_approved">Staff Approved</option>
            <option value="security_verified">Security Verified</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
            <option value="overdue">Overdue</option>
          </select>
          <button onClick={() => setFilters({ type: '', status: '', page: 1 })} className="btn-secondary btn-sm">Clear</button>
          <span className="text-sm text-gray-500 self-center">{data?.total || 0} total</span>
        </div>
      </div>
      {loading ? <LoadingSpinner /> : requests.length === 0 ? <EmptyState icon="📋" title="No requests found" /> : (
        <div className="card">
          <div className="table-wrapper">
            <table className="table">
              <thead><tr><th>Student</th><th>Type</th><th>Reason</th><th>Date</th><th>Parent</th><th>Staff</th><th>Status</th></tr></thead>
              <tbody>
                {requests.map(r => (
                  <tr key={r._id}>
                    <td><p className="font-medium">{r.studentId?.userId?.name || '—'}</p></td>
                    <td><TypeBadge type={r.type} /></td>
                    <td className="max-w-xs"><p className="truncate text-sm">{r.reason}</p></td>
                    <td>{r.type === 'leave' ? `${formatDate(r.fromDate)} → ${formatDate(r.toDate)}` : formatDateTime(r.outingDate)}</td>
                    <td><span className={`badge ${r.parentApproval?.status === 'approved' ? 'badge-approved' : r.parentApproval?.status === 'rejected' ? 'badge-rejected' : r.parentApproval?.status === 'not_required' ? 'badge-info' : 'badge-pending'}`}>{r.parentApproval?.status || '—'}</span></td>
                    <td><span className={`badge ${r.staffApproval?.status === 'approved' ? 'badge-approved' : r.staffApproval?.status === 'rejected' ? 'badge-rejected' : r.staffApproval?.status === 'not_required' ? 'badge-info' : 'badge-pending'}`}>{r.staffApproval?.status || '—'}</span></td>
                    <td><StatusBadge status={r.finalStatus} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      <Pagination page={data?.page || 1} pages={data?.pages || 1} onPage={(p) => setFilters({ ...filters, page: p })} />
    </div>
  );
}
