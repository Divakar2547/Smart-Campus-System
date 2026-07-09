import React from 'react';
import { Link } from 'react-router-dom';
import useFetch from '../../hooks/useFetch';
import { adminAPI } from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { TypeBadge, StatusBadge } from '../../components/common/StatusBadge';
import { formatDate, formatDateTime } from '../../utils/helpers';

export default function AdminDashboard() {
  const { data, loading } = useFetch(() => adminAPI.getDashboard());
  const d = data?.data;

  if (loading) return <LoadingSpinner />;

  const stats = [
    { label: 'Total Students', value: d?.totalStudents || 0, icon: '👩‍🎓', color: 'bg-blue-50 text-blue-600', sub: `${d?.hostellers || 0} hostellers · ${d?.dayScholars || 0} day scholars` },
    { label: 'Active Leaves', value: d?.activeLeaves || 0, icon: '📅', color: 'bg-purple-50 text-purple-600', sub: 'Approved leaves' },
    { label: 'Currently Outside', value: d?.studentsOutside || 0, icon: '🚶', color: 'bg-orange-50 text-orange-600', sub: 'On outing/leave' },
    { label: 'Pending Requests', value: d?.pendingRequests || 0, icon: '⏳', color: 'bg-amber-50 text-amber-600', sub: 'Need attention' },
    { label: "Today's Guests", value: d?.todayGuestEntries || 0, icon: '👥', color: 'bg-green-50 text-green-600', sub: 'Visitor entries' },
    { label: 'Overdue Returns', value: d?.overdueStudents?.length || 0, icon: '⚠️', color: 'bg-red-50 text-red-600', sub: 'Late alerts' },
  ];

  return (
    <div className="space-y-6">
      <div><h1 className="page-title">Admin Dashboard</h1><p className="page-subtitle">Campus overview and management</p></div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {stats.map(s => (
          <div key={s.label} className="stat-card">
            <div className={`stat-icon ${s.color}`}>{s.icon}</div>
            <div><p className="text-2xl font-bold text-gray-900">{s.value}</p><p className="text-sm text-gray-700">{s.label}</p><p className="text-xs text-gray-400">{s.sub}</p></div>
          </div>
        ))}
      </div>

      {/* Overdue alerts */}
      {d?.overdueStudents?.length > 0 && (
        <div className="card border-l-4 border-l-red-500">
          <div className="card-header bg-red-50">
            <div className="flex items-center gap-2"><span className="text-red-500 text-lg">🚨</span><h2 className="font-semibold text-red-700">Late Return Alerts</h2></div>
          </div>
          <div className="card-body space-y-2">
            {d.overdueStudents.map(log => (
              <div key={log._id} className="flex items-center justify-between p-3 bg-red-50 rounded-lg border border-red-100">
                <div>
                  <p className="font-medium text-red-900">{log.studentId?.userId?.name}</p>
                  <p className="text-xs text-red-600">{log.studentId?.registerNo} · Expected: {formatDateTime(log.expectedReturnTime)}</p>
                </div>
                <span className="badge-overdue badge">Overdue</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent requests */}
        <div className="card">
          <div className="card-header">
            <h2 className="font-semibold">Recent Requests</h2>
            <Link to="/admin/requests" className="text-sm text-primary-600 hover:underline">View all →</Link>
          </div>
          <div className="card-body space-y-2">
            {(d?.recentRequests || []).map(r => (
              <div key={r._id} className="flex items-center justify-between p-2 rounded-lg hover:bg-gray-50">
                <div className="flex items-center gap-2"><TypeBadge type={r.type} /><span className="text-sm text-gray-700">{r.studentId?.userId?.name}</span></div>
                <div className="flex items-center gap-2"><span className="text-xs text-gray-400">{formatDate(r.createdAt)}</span><StatusBadge status={r.finalStatus} /></div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick links */}
        <div className="card">
          <div className="card-header"><h2 className="font-semibold">Management</h2></div>
          <div className="card-body grid grid-cols-2 gap-3">
            {[
              { to: '/admin/users', icon: '👥', label: 'Users', desc: 'Manage all users' },
              { to: '/admin/students', icon: '👩‍🎓', label: 'Students', desc: 'Student profiles' },
              { to: '/admin/buses', icon: '🚌', label: 'Buses', desc: 'Transport fleet' },
              { to: '/admin/audit-logs', icon: '🔍', label: 'Audit Logs', desc: 'System activity' },
              { to: '/admin/gate-logs', icon: '📜', label: 'Gate Logs', desc: 'Entry/exit records' },
              { to: '/admin/guest-entries', icon: '🧾', label: 'Guests', desc: 'Visitor records' },
            ].map(l => (
              <Link key={l.to} to={l.to} className="p-3 rounded-xl border border-gray-100 hover:border-primary-200 hover:bg-primary-50 transition-all">
                <span className="text-xl">{l.icon}</span>
                <p className="font-medium text-gray-900 text-sm mt-1">{l.label}</p>
                <p className="text-xs text-gray-400">{l.desc}</p>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
