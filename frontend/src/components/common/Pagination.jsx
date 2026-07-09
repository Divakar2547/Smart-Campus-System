import React from 'react';

export default function Pagination({ page, pages, onPage }) {
  if (pages <= 1) return null;
  const range = Array.from({ length: pages }, (_, i) => i + 1);
  return (
    <div className="flex items-center justify-center gap-1 mt-4">
      <button onClick={() => onPage(page - 1)} disabled={page === 1} className="btn-secondary btn-sm px-3">‹</button>
      {range.map((p) => (
        <button key={p} onClick={() => onPage(p)}
          className={`btn btn-sm px-3 ${p === page ? 'btn-primary' : 'btn-secondary'}`}>{p}</button>
      ))}
      <button onClick={() => onPage(page + 1)} disabled={page === pages} className="btn-secondary btn-sm px-3">›</button>
    </div>
  );
}
