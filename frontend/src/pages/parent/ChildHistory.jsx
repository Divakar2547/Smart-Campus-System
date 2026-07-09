import React from 'react';
import { useParams, Link } from 'react-router-dom';
import useFetch from '../../hooks/useFetch';
import { parentAPI } from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import { TypeBadge, StatusBadge } from '../../components/common/StatusBadge';
import { formatDate, formatDateTime } from '../../utils/helpers';

export default function ChildHistory() {
  const { studentId } = useParams();
  const { data, loading } = useFetch(() => parentAPI.getChildHistory(studentId), [studentId]);
  const requests = data?.data || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link to="/parent" className="text-gray-400 hover:text-gray-600">←</Link>
        <div><h1 className="page-title">Child Request History</h1><p className="page-subtitle">{requests.length} total requests</p></div>
      </div>

      {loading ? <LoadingSpinner /> : requests.length === 0 ? (
        <EmptyState icon="📋" title="No history yet" />
      ) : (
        <div className="card">
          <div className="table-wrapper">
            <table className="table">
              <thead><tr><th>Type</th><th>Reason</th><th>Date</th><th>Status</th></tr></thead>
              <tbody>
                {requests.map((r) => (
                  <tr key={r._id}>
                    <td><TypeBadge type={r.type} /></td>
                    <td className="max-w-xs"><p className="truncate">{r.reason}</p></td>
                    <td>{r.type === 'leave' ? `${formatDate(r.fromDate)} → ${formatDate(r.toDate)}` : formatDateTime(r.outingDate)}</td>
                    <td><StatusBadge status={r.finalStatus} /></td>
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
