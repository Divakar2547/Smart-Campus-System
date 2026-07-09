import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import useFetch from '../../hooks/useFetch';
import { studentAPI } from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import RequestCard from '../../components/common/RequestCard';
import EmptyState from '../../components/common/EmptyState';

export default function StudentDashboard() {
  const { user, studentProfile } = useAuth();
  const { data, loading } = useFetch(() => studentAPI.getRequests({ limit: 5 }));

  const requests = data?.data || [];
  const isHosteller = studentProfile?.type === 'hosteller';

  const stats = [
    { label: 'Total Requests', value: data?.total || 0, icon: '📋', color: 'bg-blue-50 text-blue-600' },
    { label: 'Pending', value: requests.filter(r => r.finalStatus === 'pending').length, icon: '⏳', color: 'bg-amber-50 text-amber-600' },
    { label: 'Approved', value: requests.filter(r => ['staff_approved','parent_approved'].includes(r.finalStatus)).length, icon: '✅', color: 'bg-green-50 text-green-600' },
    { label: 'Completed', value: requests.filter(r => r.finalStatus === 'completed').length, icon: '🏁', color: 'bg-purple-50 text-purple-600' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="page-title">Hello, {user?.name?.split(' ')[0]} 👋</h1>
          <p className="page-subtitle">
            {studentProfile ? `${studentProfile.registerNo} · ${studentProfile.department} · Year ${studentProfile.year}` : 'Student Dashboard'}
          </p>
        </div>
        {studentProfile?.isCurrentlyOutside && (
          <span className="badge bg-orange-100 text-orange-700 text-sm px-3 py-1 animate-pulse">🟠 Currently Outside</span>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <div key={s.label} className="stat-card">
            <div className={`stat-icon ${s.color}`}>{s.icon}</div>
            <div><p className="text-2xl font-bold text-gray-900">{s.value}</p><p className="text-sm text-gray-500">{s.label}</p></div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="card">
        <div className="card-header"><h2 className="font-semibold text-gray-900">Quick Actions</h2></div>
        <div className="card-body">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Link to="/student/apply-leave"
              className="flex items-center gap-3 p-4 rounded-xl border-2 border-dashed border-blue-200 hover:border-blue-400 hover:bg-blue-50 transition-all group">
              <span className="text-2xl">📅</span>
              <div><p className="font-medium text-gray-900 group-hover:text-blue-700">Apply Leave</p><p className="text-xs text-gray-500">Request days off</p></div>
            </Link>
            {isHosteller && (
              <Link to="/student/apply-outing"
                className="flex items-center gap-3 p-4 rounded-xl border-2 border-dashed border-purple-200 hover:border-purple-400 hover:bg-purple-50 transition-all group">
                <span className="text-2xl">🚶</span>
                <div><p className="font-medium text-gray-900 group-hover:text-purple-700">Apply Outing</p><p className="text-xs text-gray-500">Hosteller outing pass</p></div>
              </Link>
            )}
            <Link to="/student/apply-permission"
              className="flex items-center gap-3 p-4 rounded-xl border-2 border-dashed border-teal-200 hover:border-teal-400 hover:bg-teal-50 transition-all group">
              <span className="text-2xl">🔓</span>
              <div><p className="font-medium text-gray-900 group-hover:text-teal-700">Permission</p><p className="text-xs text-gray-500">During college hours</p></div>
            </Link>
          </div>
        </div>
      </div>

      {/* Profile info */}
      {studentProfile && (
        <div className="card">
          <div className="card-header"><h2 className="font-semibold text-gray-900">My Profile</h2></div>
          <div className="card-body grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            {[
              { label: 'Register No', value: studentProfile.registerNo },
              { label: 'Department', value: studentProfile.department },
              { label: 'Type', value: isHosteller ? '🏨 Hosteller' : '🏠 Day Scholar' },
              { label: 'Room', value: studentProfile.hostelRoom || '—' },
              { label: 'Parent', value: studentProfile.parentId?.name || 'Not linked' },
              { label: 'Blood Group', value: studentProfile.bloodGroup || '—' },
              { label: 'Year', value: `Year ${studentProfile.year}` },
              { label: 'Section', value: studentProfile.section || '—' },
            ].map(({ label, value }) => (
              <div key={label}><p className="text-gray-500 text-xs">{label}</p><p className="font-medium text-gray-900">{value}</p></div>
            ))}
          </div>
        </div>
      )}

      {/* Recent requests */}
      <div className="card">
        <div className="card-header">
          <h2 className="font-semibold text-gray-900">Recent Requests</h2>
          <Link to="/student/requests" className="text-sm text-primary-600 hover:underline">View all →</Link>
        </div>
        <div className="card-body">
          {loading ? <LoadingSpinner /> : requests.length === 0 ? (
            <EmptyState icon="📭" title="No requests yet" message="Apply for leave, outing, or permission to get started." />
          ) : (
            <div className="grid gap-3">
              {requests.map((r) => (
                <RequestCard key={r._id} request={r} linkTo={`/student/requests/${r._id}`} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
