import React, { useState } from 'react';
import useFetch from '../../hooks/useFetch';
import { staffAPI } from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import Modal from '../../components/common/Modal';
import { TypeBadge, StatusBadge, ApprovalBadge } from '../../components/common/StatusBadge';
import { formatDate, formatDateTime } from '../../utils/helpers';
import toast from 'react-hot-toast';

export default function StaffRequests() {
  const [tab, setTab] = useState('action');
  const [rejectModal, setRejectModal] = useState({ open: false, id: null });
  const [rejectReason, setRejectReason] = useState('');
  const [actionLoading, setActionLoading] = useState('');
  const [remarksModal, setRemarksModal] = useState({ open: false, id: null });
  const [remarks, setRemarks] = useState('');

  const { data: actionData, loading: al, refetch: refetchAction } = useFetch(() => staffAPI.getParentApproved());
  const { data: allData, loading: ll, refetch: refetchAll } = useFetch(() => staffAPI.getRequests({ status: 'all', limit: 30 }));

  const actionRequests = actionData?.data || [];
  const allRequests = allData?.data || [];

  const handleApprove = async (id) => {
    setActionLoading(id);
    try {
      await staffAPI.approveRequest(id, { remarks: remarks || 'Approved' });
      toast.success('Request approved!');
      setRemarksModal({ open: false, id: null });
      setRemarks('');
      refetchAction(); refetchAll();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setActionLoading(''); }
  };

  const handleReject = async () => {
    if (!rejectReason.trim()) { toast.error('Rejection reason required'); return; }
    setActionLoading(rejectModal.id);
    try {
      await staffAPI.rejectRequest(rejectModal.id, { reason: rejectReason });
      toast.success('Request rejected');
      setRejectModal({ open: false, id: null });
      setRejectReason('');
      refetchAction(); refetchAll();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setActionLoading(''); }
  };

  const RequestRow = ({ r, showActions }) => (
    <div className="card mb-3">
      <div className="card-body space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <TypeBadge type={r.type} />
              <StatusBadge status={r.finalStatus} />
              <span className="text-sm font-semibold">{r.studentId?.userId?.name}</span>
            </div>
            <p className="text-xs text-gray-500 mt-0.5">{r.studentId?.registerNo} · {r.studentId?.department}</p>
          </div>
          <span className="text-xs text-gray-400">{formatDate(r.createdAt)}</span>
        </div>
        <p className="text-sm text-gray-700">{r.reason}</p>
        {r.type === 'leave' && <p className="text-xs text-gray-500">📅 {formatDate(r.fromDate)} → {formatDate(r.toDate)}</p>}
        {r.type === 'permission' && <p className="text-xs text-gray-500">🕐 {formatDateTime(r.outingDate)}</p>}
        <div className="flex gap-2 flex-wrap">
          <ApprovalBadge status={r.parentApproval?.status} label="Parent" />
          <ApprovalBadge status={r.staffApproval?.status} label="Staff" />
        </div>
        {showActions && r.staffApproval?.status === 'pending' && (
          <div className="flex gap-2 pt-2 border-t border-gray-50">
            <button onClick={() => setRemarksModal({ open: true, id: r._id })} className="btn-success btn-sm">✅ Approve</button>
            <button onClick={() => setRejectModal({ open: true, id: r._id })} className="btn-danger btn-sm">❌ Reject</button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div><h1 className="page-title">Student Requests</h1><p className="page-subtitle">Review and approve leave & permission requests</p></div>

      <div className="flex gap-2">
        <button onClick={() => setTab('action')} className={`btn btn-sm ${tab === 'action' ? 'btn-primary' : 'btn-secondary'}`}>
          Action Required {actionRequests.length > 0 && <span className="bg-red-500 text-white rounded-full text-xs px-1.5 ml-1">{actionRequests.length}</span>}
        </button>
        <button onClick={() => setTab('all')} className={`btn btn-sm ${tab === 'all' ? 'btn-primary' : 'btn-secondary'}`}>All Requests</button>
      </div>

      {tab === 'action' && (al ? <LoadingSpinner /> : actionRequests.length === 0 ? (
        <EmptyState icon="✅" title="All caught up!" message="No requests awaiting your approval." />
      ) : actionRequests.map(r => <RequestRow key={r._id} r={r} showActions />))}

      {tab === 'all' && (ll ? <LoadingSpinner /> : allRequests.length === 0 ? (
        <EmptyState icon="📋" title="No requests" />
      ) : allRequests.map(r => <RequestRow key={r._id} r={r} showActions={false} />))}

      <Modal open={remarksModal.open} onClose={() => setRemarksModal({ open: false, id: null })} title="Approve Request">
        <div className="space-y-4">
          <p className="text-sm text-gray-600">Add optional remarks before approving.</p>
          <textarea value={remarks} onChange={(e) => setRemarks(e.target.value)} rows={3} className="form-textarea" placeholder="Remarks (optional)..." />
          <div className="flex gap-3">
            <button onClick={() => handleApprove(remarksModal.id)} disabled={!!actionLoading} className="btn-success">✅ Confirm Approve</button>
            <button onClick={() => setRemarksModal({ open: false, id: null })} className="btn-secondary">Cancel</button>
          </div>
        </div>
      </Modal>

      <Modal open={rejectModal.open} onClose={() => setRejectModal({ open: false, id: null })} title="Reject Request">
        <div className="space-y-4">
          <textarea value={rejectReason} onChange={(e) => setRejectReason(e.target.value)} rows={3} className="form-textarea" placeholder="Rejection reason *" />
          <div className="flex gap-3">
            <button onClick={handleReject} disabled={!!actionLoading} className="btn-danger">Confirm Reject</button>
            <button onClick={() => setRejectModal({ open: false, id: null })} className="btn-secondary">Cancel</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
