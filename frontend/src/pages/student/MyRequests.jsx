import React, { useState } from 'react';
import useFetch from '../../hooks/useFetch';
import { studentAPI } from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import RequestCard from '../../components/common/RequestCard';
import EmptyState from '../../components/common/EmptyState';
import Pagination from '../../components/common/Pagination';
import toast from 'react-hot-toast';

export default function MyRequests() {
  const [filters, setFilters] = useState({ type: '', status: '', page: 1 });
  const { data, loading, refetch } = useFetch(
    () => studentAPI.getRequests({ ...filters, limit: 8 }),
    [filters.type, filters.status, filters.page]
  );

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this request?')) return;
    try {
      await studentAPI.cancelRequest(id);
      toast.success('Request cancelled');
      refetch();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to cancel'); }
  };

  const requests = data?.data || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">My Requests</h1>
        <p className="page-subtitle">Track all your leave, outing, and permission requests</p>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="card-body flex flex-wrap gap-3">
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
          </select>
          <button onClick={() => setFilters({ type: '', status: '', page: 1 })} className="btn-secondary btn-sm">Clear</button>
          <span className="text-sm text-gray-500 self-center">{data?.total || 0} total</span>
        </div>
      </div>

      {loading ? <LoadingSpinner /> : requests.length === 0 ? (
        <EmptyState icon="📋" title="No requests found" message="Adjust filters or submit a new request." />
      ) : (
        <div className="grid gap-4">
          {requests.map((r) => (
            <RequestCard key={r._id} request={r} linkTo={`/student/requests/${r._id}`}
              actions={r.finalStatus === 'pending' && (
                <button onClick={() => handleCancel(r._id)} className="btn-danger btn-sm">Cancel</button>
              )} />
          ))}
        </div>
      )}
      <Pagination page={data?.page || 1} pages={data?.pages || 1} onPage={(p) => setFilters({ ...filters, page: p })} />
    </div>
  );
}
