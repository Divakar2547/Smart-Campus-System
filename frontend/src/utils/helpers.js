import { format, formatDistanceToNow, parseISO } from 'date-fns';

export const formatDate = (date) => {
  if (!date) return '—';
  try { return format(typeof date === 'string' ? parseISO(date) : date, 'dd MMM yyyy'); }
  catch { return '—'; }
};

export const formatDateTime = (date) => {
  if (!date) return '—';
  try { return format(typeof date === 'string' ? parseISO(date) : date, 'dd MMM yyyy, hh:mm a'); }
  catch { return '—'; }
};

export const timeAgo = (date) => {
  if (!date) return '—';
  try { return formatDistanceToNow(typeof date === 'string' ? parseISO(date) : date, { addSuffix: true }); }
  catch { return '—'; }
};

export const statusLabel = (status) => {
  const map = {
    pending:          'Pending',
    parent_approved:  'Parent Approved',
    parent_rejected:  'Parent Rejected',
    staff_approved:   'Staff Approved',
    staff_rejected:   'Staff Rejected',
    security_verified:'Security Verified',
    completed:        'Completed',
    cancelled:        'Cancelled',
    overdue:          'Overdue',
  };
  return map[status] || status;
};

export const statusClass = (status) => {
  const map = {
    pending:           'badge-pending',
    parent_approved:   'badge-approved',
    parent_rejected:   'badge-rejected',
    staff_approved:    'badge-approved',
    staff_rejected:    'badge-rejected',
    security_verified: 'badge-completed',
    completed:         'badge-completed',
    cancelled:         'badge-info',
    overdue:           'badge-overdue',
    approved:          'badge-approved',
    rejected:          'badge-rejected',
    not_required:      'badge-info',
  };
  return map[status] || 'badge-info';
};

export const typeLabel = (type) => {
  const map = { leave: 'Leave', outing: 'Outing', permission: 'Permission' };
  return map[type] || type;
};

export const typeClass = (type) => {
  const map = {
    leave:      'bg-blue-100 text-blue-800',
    outing:     'bg-purple-100 text-purple-800',
    permission: 'bg-teal-100 text-teal-800',
  };
  return `badge ${map[type] || 'bg-gray-100 text-gray-700'}`;
};

export const roleColor = (role) => {
  const map = {
    admin:    'bg-red-100 text-red-700',
    staff:    'bg-indigo-100 text-indigo-700',
    security: 'bg-orange-100 text-orange-700',
    parent:   'bg-green-100 text-green-700',
    student:  'bg-blue-100 text-blue-700',
  };
  return `badge ${map[role] || 'bg-gray-100 text-gray-700'}`;
};

export const capitalize = (str) =>
  str ? str.charAt(0).toUpperCase() + str.slice(1) : '';

export const truncate = (str, n = 60) =>
  str && str.length > n ? str.slice(0, n) + '…' : str;
