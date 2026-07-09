import React from 'react';
import { Link } from 'react-router-dom';
import { StatusBadge, TypeBadge, ApprovalBadge } from './StatusBadge';
import { formatDate, formatDateTime, truncate } from '../../utils/helpers';

export default function RequestCard({ request, linkTo, actions }) {
  const s = request;
  return (
    <div className="card hover:shadow-card-hover transition-shadow">
      <div className="card-body space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2 flex-wrap">
            <TypeBadge type={s.type} />
            <StatusBadge status={s.finalStatus} />
          </div>
          <span className="text-xs text-gray-400 flex-shrink-0">{formatDate(s.createdAt)}</span>
        </div>

        <p className="text-sm text-gray-700">{truncate(s.reason, 80)}</p>

        {s.type === 'leave' && (
          <p className="text-xs text-gray-500">📅 {formatDate(s.fromDate)} → {formatDate(s.toDate)}</p>
        )}
        {(s.type === 'outing' || s.type === 'permission') && (
          <p className="text-xs text-gray-500">🕐 {formatDateTime(s.outingDate)} · Return by {formatDateTime(s.expectedReturnTime)}</p>
        )}

        {/* Approval chain */}
        <div className="flex flex-wrap gap-2 pt-1 border-t border-gray-50">
          {s.parentApproval?.status !== 'not_required' && (
            <ApprovalBadge status={s.parentApproval?.status} label="Parent" />
          )}
          {s.staffApproval?.status !== 'not_required' && (
            <ApprovalBadge status={s.staffApproval?.status} label="Staff" />
          )}
          <span className={`badge ${s.securityStatus === 'pending' ? 'badge-pending' : s.securityStatus === 'verified_out' ? 'badge-approved' : s.securityStatus === 'verified_in' ? 'badge-completed' : 'badge-info'}`}>
            🛡️ {s.securityStatus === 'pending' ? 'Security Pending' : s.securityStatus === 'verified_out' ? 'Exited' : s.securityStatus === 'verified_in' ? 'Returned' : '—'}
          </span>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between pt-1">
          {linkTo ? (
            <Link to={linkTo} className="text-xs text-primary-600 hover:underline font-medium">View Details →</Link>
          ) : <span />}
          {actions && <div className="flex gap-2">{actions}</div>}
        </div>
      </div>
    </div>
  );
}
