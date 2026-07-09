import React from 'react';

export default function EmptyState({ icon = '📭', title = 'No data found', message = '', action }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center gap-3">
      <div className="text-5xl">{icon}</div>
      <h3 className="text-lg font-semibold text-gray-700">{title}</h3>
      {message && <p className="text-sm text-gray-500 max-w-xs">{message}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
