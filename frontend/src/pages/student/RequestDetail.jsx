import React from 'react';
import { useParams, Link } from 'react-router-dom';
import useFetch from '../../hooks/useFetch';
import { studentAPI } from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { StatusBadge, TypeBadge, ApprovalBadge } from '../../components/common/StatusBadge';
import { formatDate, formatDateTime } from '../../utils/helpers';

export default function RequestDetail() {
  const { id } = useParams();
  const { data, loading } = useFetch(() => studentAPI.getRequestById(id), [id]);

  if (loading) return <LoadingSpinner />;
  if (!data) return <div className="text-center py-16 text-gray-500">Request not found</div>;

  const { data: req, gateLog } = data;

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center gap-3">
        <Link to="/student/requests" className="text-gray-400 hover:text-gray-600">←</Link>
        <div>
          <h1 className="page-title">Request Details</h1>
          <p className="page-subtitle">#{req._id?.slice(-8).toUpperCase()}</p>
        </div>
      </div>

      {/* Status banner */}
      <div className="card">
        <div className="card-body flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <TypeBadge type={req.type} />
            <StatusBadge status={req.finalStatus} />
          </div>
          {['staff_approved', 'parent_approved', 'security_verified', 'completed'].includes(req.finalStatus) && req.qrCode && (
            <Link to={`/student/gate-pass/${req._id}`} className="btn-primary btn-sm">🎟️ View Gate Pass</Link>
          )}
        </div>
      </div>

      {/* Details */}
      <div className="card">
        <div className="card-header"><h2 className="font-semibold">Request Info</h2></div>
        <div className="card-body space-y-3 text-sm">
          <div><span className="text-gray-500">Reason: </span><span className="text-gray-900">{req.reason}</span></div>
          {req.type === 'leave' && <>
            <div><span className="text-gray-500">From: </span><span>{formatDate(req.fromDate)}</span></div>
            <div><span className="text-gray-500">To: </span><span>{formatDate(req.toDate)}</span></div>
          </>}
          {(req.type === 'outing' || req.type === 'permission') && <>
            <div><span className="text-gray-500">Date/Time: </span><span>{formatDateTime(req.outingDate)}</span></div>
            <div><span className="text-gray-500">Expected Return: </span><span>{formatDateTime(req.expectedReturnTime)}</span></div>
          </>}
          <div><span className="text-gray-500">Applied: </span><span>{formatDateTime(req.createdAt)}</span></div>
          {req.attachmentUrl && (
            <div><span className="text-gray-500">Attachment: </span>
              <a href={req.attachmentUrl} target="_blank" rel="noreferrer" className="text-primary-600 hover:underline">View file</a>
            </div>
          )}
        </div>
      </div>

      {/* Approval chain */}
      <div className="card">
        <div className="card-header"><h2 className="font-semibold">Approval Status</h2></div>
        <div className="card-body space-y-4">
          {req.parentApproval?.status !== 'not_required' && (
            <div className="flex items-start justify-between gap-4 pb-3 border-b border-gray-50">
              <div>
                <p className="font-medium text-sm text-gray-900">👨‍👩‍👧 Parent Approval</p>
                {req.parentApproval?.remarks && <p className="text-xs text-gray-500 mt-1">"{req.parentApproval.remarks}"</p>}
                {req.parentApproval?.approvedAt && <p className="text-xs text-gray-400">{formatDateTime(req.parentApproval.approvedAt)}</p>}
              </div>
              <ApprovalBadge status={req.parentApproval?.status} />
            </div>
          )}
          {req.staffApproval?.status !== 'not_required' && (
            <div className="flex items-start justify-between gap-4 pb-3 border-b border-gray-50">
              <div>
                <p className="font-medium text-sm text-gray-900">👨‍🏫 Staff Approval</p>
                {req.staffApproval?.remarks && <p className="text-xs text-gray-500 mt-1">"{req.staffApproval.remarks}"</p>}
                {req.staffApproval?.approvedAt && <p className="text-xs text-gray-400">{formatDateTime(req.staffApproval.approvedAt)}</p>}
              </div>
              <ApprovalBadge status={req.staffApproval?.status} />
            </div>
          )}
          <div className="flex items-center justify-between">
            <p className="font-medium text-sm text-gray-900">🛡️ Security Verification</p>
            <span className={`badge ${req.securityStatus === 'pending' ? 'badge-pending' : req.securityStatus === 'verified_out' ? 'badge-approved' : 'badge-completed'}`}>
              {req.securityStatus === 'pending' ? '⏳ Pending' : req.securityStatus === 'verified_out' ? '🚶 Exited' : '✅ Returned'}
            </span>
          </div>
        </div>
      </div>

      {/* Gate log */}
      {gateLog && (
        <div className="card">
          <div className="card-header"><h2 className="font-semibold">Gate Log</h2></div>
          <div className="card-body grid grid-cols-2 gap-4 text-sm">
            <div><p className="text-gray-500">Out Time</p><p className="font-medium">{formatDateTime(gateLog.outTime)}</p></div>
            <div><p className="text-gray-500">In Time</p><p className="font-medium">{gateLog.inTime ? formatDateTime(gateLog.inTime) : '—'}</p></div>
            <div><p className="text-gray-500">Verified by</p><p className="font-medium">{gateLog.verifiedBy?.name || '—'}</p></div>
            <div><p className="text-gray-500">Status</p>
              {gateLog.isLate ? <span className="badge-overdue badge">⚠️ Late Return</span> : <span className="badge-completed badge">✅ On Time</span>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
