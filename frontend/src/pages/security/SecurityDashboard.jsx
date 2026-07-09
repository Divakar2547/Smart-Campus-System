import React from 'react';
import { Link } from 'react-router-dom';
import useFetch from '../../hooks/useFetch';
import { securityAPI } from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { TypeBadge } from '../../components/common/StatusBadge';
import { formatDateTime } from '../../utils/helpers';

export default function SecurityDashboard() {
  const { data: pendingData, loading: pl } = useFetch(() => securityAPI.getPendingVerifications());
  const { data: outsideData, loading: ol } = useFetch(() => securityAPI.getStudentsOutside());
  const { data: guestData, loading: gl } = useFetch(() => securityAPI.getGuestEntries({ status: 'inside' }));

  const pending = pendingData?.data || [];
  const outside = outsideData?.data || [];
  const insideGuests = guestData?.data || [];

  const stats = [
    { label: 'Pending Verifications', value: pending.length, icon: '🔍', color: 'bg-amber-50 text-amber-600', to: '/security/gate' },
    { label: 'Students Outside', value: outside.length, icon: '🚶', color: 'bg-orange-50 text-orange-600', to: '/security/gate' },
    { label: 'Guests Inside', value: insideGuests.length, icon: '👥', color: 'bg-blue-50 text-blue-600', to: '/security/guests' },
  ];

  return (
    <div className="space-y-6">
      <div><h1 className="page-title">Security Dashboard</h1><p className="page-subtitle">Gate management, guest entries, and bus tracking</p></div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {stats.map(s => (
          <Link key={s.label} to={s.to} className="stat-card hover:shadow-card-hover transition-shadow">
            <div className={`stat-icon ${s.color}`}>{s.icon}</div>
            <div><p className="text-2xl font-bold text-gray-900">{s.value}</p><p className="text-sm text-gray-500">{s.label}</p></div>
          </Link>
        ))}
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { to: '/security/gate', icon: '🔍', label: 'Verify Gate', desc: 'Approve exit/entry', color: 'border-amber-200 hover:border-amber-400 hover:bg-amber-50' },
          { to: '/security/gate-logs', icon: '📜', label: 'Gate Logs', desc: 'View all logs', color: 'border-blue-200 hover:border-blue-400 hover:bg-blue-50' },
          { to: '/security/guests', icon: '🧾', label: 'Guest Entry', desc: 'Log visitors', color: 'border-green-200 hover:border-green-400 hover:bg-green-50' },
          { to: '/security/buses', icon: '🚌', label: 'Bus Tracking', desc: 'Log timings', color: 'border-purple-200 hover:border-purple-400 hover:bg-purple-50' },
        ].map(a => (
          <Link key={a.to} to={a.to} className={`p-4 rounded-xl border-2 border-dashed ${a.color} transition-all`}>
            <div className="text-2xl mb-2">{a.icon}</div>
            <p className="font-medium text-gray-900 text-sm">{a.label}</p>
            <p className="text-xs text-gray-500">{a.desc}</p>
          </Link>
        ))}
      </div>

      {/* Pending verifications */}
      <div className="card border-l-4 border-l-amber-400">
        <div className="card-header">
          <div className="flex items-center gap-2"><span className="text-amber-500">⚡</span><h2 className="font-semibold">Pending Gate Verifications</h2></div>
          <Link to="/security/gate" className="text-sm text-primary-600 hover:underline">Open Gate →</Link>
        </div>
        <div className="card-body">
          {pl ? <LoadingSpinner /> : pending.length === 0 ? (
            <p className="text-center text-gray-500 py-4">No pending verifications</p>
          ) : (
            <div className="space-y-2">
              {pending.slice(0, 4).map(r => (
                <div key={r._id} className="flex items-center justify-between p-3 bg-amber-50 rounded-lg border border-amber-100">
                  <div>
                    <div className="flex items-center gap-2"><TypeBadge type={r.type} /><span className="text-sm font-medium">{r.studentId?.userId?.name}</span></div>
                    <p className="text-xs text-gray-500">{r.studentId?.registerNo}</p>
                  </div>
                  <Link to="/security/gate" className="btn-warning btn-sm">Verify</Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Students outside */}
      {outside.length > 0 && (
        <div className="card">
          <div className="card-header"><h2 className="font-semibold text-orange-600">🚶 Students Currently Outside</h2></div>
          <div className="card-body">
            <div className="table-wrapper">
              <table className="table">
                <thead><tr><th>Name</th><th>Reg No</th><th>Request Type</th><th>Return By</th></tr></thead>
                <tbody>
                  {outside.map(s => (
                    <tr key={s._id}>
                      <td className="font-medium">{s.userId?.name}</td>
                      <td>{s.registerNo}</td>
                      <td>{s.activeRequestId ? <TypeBadge type={s.activeRequestId.type} /> : '—'}</td>
                      <td>{s.activeRequestId?.expectedReturnTime ? formatDateTime(s.activeRequestId.expectedReturnTime) : '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
