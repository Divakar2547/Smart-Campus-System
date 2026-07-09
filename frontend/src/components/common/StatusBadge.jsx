import React from 'react';
import { statusClass, statusLabel, typeClass, typeLabel } from '../../utils/helpers';

export const StatusBadge = ({ status }) => (
  <span className={statusClass(status)}>{statusLabel(status)}</span>
);

export const TypeBadge = ({ type }) => (
  <span className={typeClass(type)}>{typeLabel(type)}</span>
);

export const ApprovalBadge = ({ status, label }) => {
  const cls = {
    pending:      'badge-pending',
    approved:     'badge-approved',
    rejected:     'badge-rejected',
    not_required: 'badge-info',
  }[status] || 'badge-info';
  const icon = { pending: '⏳', approved: '✅', rejected: '❌', not_required: '—' }[status] || '';
  return <span className={`badge ${cls}`}>{icon} {label || status}</span>;
};
