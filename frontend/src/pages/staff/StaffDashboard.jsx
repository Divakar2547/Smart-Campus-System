import React from 'react';
import { Link } from 'react-router-dom';
import useFetch from '../../hooks/useFetch';
import { staffAPI } from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { TypeBadge, StatusBadge } from '../../components/common/StatusBadge';
import { formatDate } from '../../utils/helpers';
import { useAuth } from '../../context/AuthContext';

export default function StaffDashboard() {
  const { user } = useAuth();
  const { data: pendingData, loading: pl } = useFetch(() => staffAPI.getParentApproved());
  const { data: allData, loading: al } = useFetch(() => staffAPI.getRequests({ status: 'all', limit: 5 }));

  const pendingApproval = pendingData?.data || [];
  const allRequests = allData?.data || [];

  const stats = [
    { label: 'Awaiting Staff Approval', value: pendingApproval.length, icon: '⏳', color: 'bg-amber-50 text-amber-600' },
    { label: 'Total Processed', value: allRequests.filter(r => r.staffApproval?.approvedBy?.toString()).length, icon: '📋', color: 'bg-blue-50 text-blue-600' },
    { label: 'Approved Today', value: allRequests.filter(r => r.staffApproval?.status === 'approved').length, icon: '✅', color: 'bg-green-50 text-green-600' },
    { label: 'Rejected', value: allRequests.filter(r => r.staffApproval?.status === 'rejected').length, icon: '❌', color: 'bg-red-50 text-red-600' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">Staff Dashboard</h1>
        <p className="page-subtitle">Welcome, {user?.name} · Manage student requests</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(s => (
          <div key={s.label} className="stat-card">
            <div className={`stat-icon ${s.color}`}>{s.icon}</div>
            <div><p className="text-2xl font-bold text-gray-900">{s.value}</p><p className="text-xs text-gray-500">{s.label}</p></div>
          </div>
        ))}
      </div>

      {/* Urgent: parent-approved requests */}
      <div className="card border-l-4 border-l-amber-400">
        <div className="card-header">
          <div className="flex items-center gap-2">
            <span className="text-amber-500">⚡</span>
            <h2 className="font-semibold text-gray-900">Action Required</h2>
          </div>
          <Link to="/staff/requests" className="text-sm text-primary-600 hover:underline">View all →</Link>
        </div>
        <div className="card-body">
          {pl ? <LoadingSpinner /> : pendingApproval.length === 0 ? (
            <p className="text-center text-gray-500 py-6">No requests awaiting your approval 🎉</p>
          ) : (
            <div className="space-y-3">
              {pendingApproval.slice(0, 4).map((r) => (
                <div key={r._id} className="flex items-center justify-between p-3 rounded-lg bg-amber-50 border border-amber-100">
                  <div>
                    <div className="flex items-center gap-2"><TypeBadge type={r.type} /><span className="text-sm font-medium">{r.studentId?.userId?.name}</span></div>
                    <p className="text-xs text-gray-500 mt-0.5">{r.reason?.slice(0, 50)}...</p>
                    <p className="text-xs text-gray-400">{formatDate(r.createdAt)}</p>
                  </div>
                  <Link to="/staff/requests" className="btn-warning btn-sm">Review</Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent activity */}
      <div className="card">
        <div className="card-header"><h2 className="font-semibold">Recent Activity</h2></div>
        <div className="card-body">
          {al ? <LoadingSpinner /> : (
            <div className="table-wrapper">
              <table className="table">
                <thead><tr><th>Student</th><th>Type</th><th>Date</th><th>Status</th></tr></thead>
                <tbody>
                  {allRequests.map((r) => (
                    <tr key={r._id}>
                      <td className="font-medium">{r.studentId?.userId?.name || '—'}</td>
                      <td><TypeBadge type={r.type} /></td>
                      <td>{formatDate(r.createdAt)}</td>
                      <td><StatusBadge status={r.finalStatus} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
