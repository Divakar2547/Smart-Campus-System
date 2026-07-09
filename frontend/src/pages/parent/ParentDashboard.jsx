import React from 'react';
import { Link } from 'react-router-dom';
import useFetch from '../../hooks/useFetch';
import { parentAPI } from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { StatusBadge, TypeBadge } from '../../components/common/StatusBadge';
import { formatDate } from '../../utils/helpers';
import { useAuth } from '../../context/AuthContext';

export default function ParentDashboard() {
  const { user } = useAuth();
  const { data: childrenData, loading: childLoading } = useFetch(() => parentAPI.getChildren());
  const { data: requestsData, loading: reqLoading } = useFetch(() => parentAPI.getRequests({ status: 'pending' }));

  const children = childrenData?.data || [];
  const pendingRequests = requestsData?.data || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">Parent Dashboard</h1>
        <p className="page-subtitle">Manage your children's campus access requests</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="stat-card"><div className="stat-icon bg-blue-50 text-blue-600">👨‍👩‍👧</div><div><p className="text-2xl font-bold">{children.length}</p><p className="text-sm text-gray-500">Children</p></div></div>
        <div className="stat-card"><div className="stat-icon bg-amber-50 text-amber-600">⏳</div><div><p className="text-2xl font-bold">{pendingRequests.length}</p><p className="text-sm text-gray-500">Pending Approval</p></div></div>
        <div className="stat-card"><div className="stat-icon bg-orange-50 text-orange-600">🟠</div><div><p className="text-2xl font-bold">{children.filter(c => c.isCurrentlyOutside).length}</p><p className="text-sm text-gray-500">Currently Outside</p></div></div>
      </div>

      {/* Children */}
      <div className="card">
        <div className="card-header"><h2 className="font-semibold">My Children</h2></div>
        <div className="card-body">
          {childLoading ? <LoadingSpinner /> : children.length === 0 ? (
            <p className="text-gray-500 text-sm text-center py-8">No children linked. Contact admin.</p>
          ) : (
            <div className="grid gap-4">
              {children.map((s) => (
                <div key={s._id} className="flex items-center justify-between p-4 rounded-xl bg-gray-50 border border-gray-100">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-semibold">
                      {s.userId?.name?.charAt(0)}
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">{s.userId?.name}</p>
                      <p className="text-xs text-gray-500">{s.registerNo} · {s.department} · {s.type === 'hosteller' ? '🏨 Hosteller' : '🏠 Day Scholar'}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {s.isCurrentlyOutside && <span className="badge bg-orange-100 text-orange-700 animate-pulse">🟠 Outside</span>}
                    <Link to={`/parent/children/${s._id}/history`} className="btn-secondary btn-sm">History</Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Pending approvals */}
      <div className="card">
        <div className="card-header">
          <h2 className="font-semibold">Pending Approvals</h2>
          <Link to="/parent/requests" className="text-sm text-primary-600 hover:underline">View all →</Link>
        </div>
        <div className="card-body">
          {reqLoading ? <LoadingSpinner /> : pendingRequests.length === 0 ? (
            <p className="text-gray-500 text-sm text-center py-8">No pending approvals 🎉</p>
          ) : (
            <div className="space-y-3">
              {pendingRequests.slice(0, 4).map((r) => (
                <div key={r._id} className="flex items-center justify-between p-3 rounded-lg border border-amber-100 bg-amber-50">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <TypeBadge type={r.type} />
                      <span className="text-sm font-medium text-gray-900">{r.studentId?.userId?.name}</span>
                    </div>
                    <p className="text-xs text-gray-600">{r.reason?.slice(0, 60)}...</p>
                    <p className="text-xs text-gray-400 mt-0.5">{formatDate(r.createdAt)}</p>
                  </div>
                  <Link to="/parent/requests" className="btn-warning btn-sm flex-shrink-0">Review</Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
