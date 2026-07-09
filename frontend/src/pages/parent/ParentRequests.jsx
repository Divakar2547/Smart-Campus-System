import React, { useState } from 'react';
import useFetch from '../../hooks/useFetch';
import { parentAPI } from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import Modal from '../../components/common/Modal';
import { TypeBadge, StatusBadge } from '../../components/common/StatusBadge';
import { formatDate, formatDateTime } from '../../utils/helpers';
import toast from 'react-hot-toast';

export default function ParentRequests() {
  const [statusFilter, setStatusFilter] = useState('pending');
  const [rejectModal, setRejectModal] = useState({ open: false, id: null });
  const [rejectReason, setRejectReason] = useState('');
  const [actionLoading, setActionLoading] = useState('');

  const { data, loading, refetch } = useFetch(
    () => parentAPI.getRequests({ status: statusFilter }),
    [statusFilter]
  );
  const requests = data?.data || [];

  const handleApprove = async (id) => {
    setActionLoading(id + 'approve');
    try {
      await parentAPI.approveRequest(id, { remarks: 'Approved' });
      toast.success('Request approved!');
      refetch();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setActionLoading(''); }
  };

  const handleReject = async () => {
    if (!rejectReason.trim()) { toast.error('Please enter a rejection reason'); return; }
    setActionLoading(rejectModal.id + 'reject');
    try {
      await parentAPI.rejectRequest(rejectModal.id, { reason: rejectReason });
      toast.success('Request rejected');
      setRejectModal({ open: false, id: null });
      setRejectReason('');
      refetch();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setActionLoading(''); }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">Children's Requests</h1>
        <p className="page-subtitle">Review and approve leave and outing requests</p>
      </div>

      <div className="card">
        <div className="card-body flex gap-2 flex-wrap">
          {['pending', 'approved', 'rejected', 'all'].map((s) => (
            <button key={s} onClick={() => setStatusFilter(s)}
              className={`btn btn-sm capitalize ${statusFilter === s ? 'btn-primary' : 'btn-secondary'}`}>{s}</button>
          ))}
          <span className="text-sm text-gray-500 self-center">{requests.length} requests</span>
        </div>
      </div>

      {loading ? <LoadingSpinner /> : requests.length === 0 ? (
        <EmptyState icon="✅" title="No requests" message="No requests in this category." />
      ) : (
        <div className="space-y-4">
          {requests.map((r) => (
            <div key={r._id} className="card">
              <div className="card-body space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <TypeBadge type={r.type} />
                      <StatusBadge status={r.finalStatus} />
                      <span className="text-sm font-semibold text-gray-900">{r.studentId?.userId?.name}</span>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">{r.studentId?.registerNo} · {r.studentId?.department}</p>
                  </div>
                  <span className="text-xs text-gray-400">{formatDate(r.createdAt)}</span>
                </div>
                <p className="text-sm text-gray-700">{r.reason}</p>
                {r.type === 'leave' && <p className="text-xs text-gray-500">📅 {formatDate(r.fromDate)} → {formatDate(r.toDate)}</p>}
                {(r.type === 'outing' || r.type === 'permission') && (
                  <p className="text-xs text-gray-500">🕐 {formatDateTime(r.outingDate)} · Return by {formatDateTime(r.expectedReturnTime)}</p>
                )}
                {r.attachmentUrl && (
                  <a href={r.attachmentUrl} target="_blank" rel="noreferrer" className="text-xs text-primary-600 hover:underline">📎 View Attachment</a>
                )}
                {r.parentApproval?.status === 'pending' && (
                  <div className="flex gap-2 pt-2 border-t border-gray-50">
                    <button onClick={() => handleApprove(r._id)} disabled={!!actionLoading}
                      className="btn-success btn-sm">{actionLoading === r._id + 'approve' ? '⏳' : '✅'} Approve</button>
                    <button onClick={() => setRejectModal({ open: true, id: r._id })}
                      className="btn-danger btn-sm">❌ Reject</button>
                  </div>
                )}
                {r.parentApproval?.status !== 'pending' && (
                  <div className="pt-2 border-t border-gray-50">
                    <span className={`badge ${r.parentApproval?.status === 'approved' ? 'badge-approved' : 'badge-rejected'}`}>
                      Your decision: {r.parentApproval?.status}
                    </span>
                    {r.parentApproval?.remarks && <p className="text-xs text-gray-500 mt-1">"{r.parentApproval.remarks}"</p>}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={rejectModal.open} onClose={() => setRejectModal({ open: false, id: null })} title="Reject Request">
        <div className="space-y-4">
          <p className="text-sm text-gray-600">Please provide a reason for rejecting this request.</p>
          <textarea value={rejectReason} onChange={(e) => setRejectReason(e.target.value)}
            rows={3} className="form-textarea" placeholder="Enter rejection reason..." />
          <div className="flex gap-3">
            <button onClick={handleReject} disabled={!!actionLoading} className="btn-danger">Confirm Reject</button>
            <button onClick={() => setRejectModal({ open: false, id: null })} className="btn-secondary">Cancel</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
