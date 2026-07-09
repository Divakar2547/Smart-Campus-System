import React, { useState } from 'react';
import useFetch from '../../hooks/useFetch';
import { securityAPI } from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import { TypeBadge, StatusBadge, ApprovalBadge } from '../../components/common/StatusBadge';
import { formatDateTime } from '../../utils/helpers';
import toast from 'react-hot-toast';

// ── Small helper: shows parent + staff approval chain for leave/permission ──
function ApprovalChain({ request }) {
  const { parentApproval, staffApproval, type } = request;
  return (
    <div className="mt-2 flex flex-wrap gap-2 text-xs">
      {/* Outing needs only parent approval */}
      {type === 'outing' && (
        <div className="flex items-center gap-1">
          <span className="text-gray-500">Parent:</span>
          <ApprovalBadge status={parentApproval?.status} />
        </div>
      )}
      {/* Leave & permission show full chain */}
      {type !== 'outing' && (
        <>
          <div className="flex items-center gap-1">
            <span className="text-gray-500">Parent:</span>
            <ApprovalBadge status={parentApproval?.status} />
            {parentApproval?.remarks && (
              <span className="text-gray-400 italic">"{parentApproval.remarks}"</span>
            )}
          </div>
          <span className="text-gray-300">→</span>
          <div className="flex items-center gap-1">
            <span className="text-gray-500">Staff:</span>
            <ApprovalBadge status={staffApproval?.status} />
            {staffApproval?.remarks && (
              <span className="text-gray-400 italic">"{staffApproval.remarks}"</span>
            )}
          </div>
        </>
      )}
    </div>
  );
}

// ── Card for a single pending request ──
function PendingCard({ r, onExit, actionLoading }) {
  const isOuting = r.type === 'outing';

  return (
    <div className={`p-4 rounded-xl border space-y-3
      ${isOuting
        ? 'bg-purple-50 border-purple-100'
        : 'bg-blue-50 border-blue-100'}`}>

      {/* Header row */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-2 flex-wrap">
          <TypeBadge type={r.type} />
          <span className="font-semibold text-gray-900">{r.studentId?.userId?.name}</span>
          <span className="text-xs text-gray-500 bg-white px-2 py-0.5 rounded-full border">
            {r.studentId?.registerNo}
          </span>
          <span className="text-xs text-gray-500">{r.studentId?.department}</span>
        </div>
        <StatusBadge status={r.finalStatus} />
      </div>

      {/* Reason */}
      <p className="text-sm text-gray-700">{r.reason}</p>

      {/* Date info */}
      {r.expectedReturnTime && (
        <p className="text-xs text-gray-500">
          🕐 Return by: <span className="font-medium">{formatDateTime(r.expectedReturnTime)}</span>
        </p>
      )}
      {r.fromDate && (
        <p className="text-xs text-gray-500">
          📅 {formatDateTime(r.fromDate)} → {formatDateTime(r.toDate)}
        </p>
      )}

      {/* Approval chain — always visible so security can confirm approvals */}
      <div className={`rounded-lg p-3 border ${isOuting ? 'bg-white border-purple-100' : 'bg-white border-blue-100'}`}>
        <p className="text-xs font-semibold text-gray-600 mb-1 uppercase tracking-wide">
          {isOuting ? 'Outing — Parent Approval' : 'Leave/Permission — Approval Chain'}
        </p>
        <ApprovalChain request={r} />
      </div>

      {/* QR Code */}
      {r.qrCode && (
        <div className="flex items-center gap-3">
          <img src={r.qrCode} alt="Gate Pass QR" className="w-16 h-16 rounded border border-gray-200" />
          <span className="text-xs text-gray-500">QR Gate Pass</span>
        </div>
      )}

      {/* Action */}
      <button
        onClick={() => onExit(r._id)}
        disabled={actionLoading === r._id + 'out'}
        className={`btn btn-sm ${isOuting ? 'btn-primary' : 'btn-success'}`}
      >
        {actionLoading === r._id + 'out' ? '⏳ Processing...' : '🚶 Mark Exit'}
      </button>
    </div>
  );
}

export default function GateVerification() {
  const [scanInput, setScanInput] = useState('');
  const [scanResult, setScanResult] = useState(null);
  const [actionLoading, setActionLoading] = useState('');
  const [tab, setTab] = useState('outing'); // 'outing' | 'leave' | 'inside'

  // ── Get Inside state ──
  const [insideSearch, setInsideSearch] = useState('');
  const [insideStudent, setInsideStudent] = useState(null);
  const [insideNotes, setInsideNotes] = useState('');
  const [insideLoading, setInsideLoading] = useState(false);

  const { data, loading, refetch } = useFetch(() => securityAPI.getPendingVerifications());
  const { data: outsideData, refetch: refetchOutside } = useFetch(() => securityAPI.getStudentsOutside());

  const allPending = data?.data || [];
  const outside = outsideData?.data || [];

  // Split pending by type
  const outingPending = allPending.filter(r => r.type === 'outing');
  const leavePending  = allPending.filter(r => r.type === 'leave' || r.type === 'permission');

  const handleVerifyExit = async (requestId) => {
    setActionLoading(requestId + 'out');
    try {
      await securityAPI.verifyExit(requestId);
      toast.success('Exit verified! Student marked as outside.');
      refetch(); refetchOutside();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    } finally {
      setActionLoading('');
    }
  };

  const handleVerifyEntry = async (requestId) => {
    setActionLoading(requestId + 'in');
    try {
      const res = await securityAPI.verifyEntry(requestId);
      if (res.data.isLate) toast('⚠️ Student returned late!', { icon: '⚠️' });
      else toast.success('Entry verified! Student returned.');
      refetch(); refetchOutside();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    } finally {
      setActionLoading('');
    }
  };

  const handleScan = async (e) => {
    e.preventDefault();
    if (!scanInput.trim()) return;
    try {
      const res = await securityAPI.scanQR({ registerNo: scanInput.trim() });
      setScanResult(res.data.data);
      toast.success('Student found!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Not found');
      setScanResult(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">Gate Verification</h1>
        <p className="page-subtitle">Verify student exits and entries at the gate</p>
      </div>

      {/* ── Quick Search / QR Scan ── */}
      <div className="card">
        <div className="card-header"><h2 className="font-semibold">🔍 Quick Search / QR Scan</h2></div>
        <div className="card-body space-y-4">
          <form onSubmit={handleScan} className="flex gap-3">
            <input
              value={scanInput}
              onChange={(e) => setScanInput(e.target.value)}
              className="form-input flex-1"
              placeholder="Enter register number or paste QR data..."
            />
            <button type="submit" className="btn-primary">Search</button>
            <button type="button" onClick={() => { setScanInput(''); setScanResult(null); }} className="btn-secondary">Clear</button>
          </form>

          {scanResult && (
            <div className="p-4 bg-gray-50 rounded-xl border border-gray-200 space-y-3">
              <div className="flex items-center gap-2 flex-wrap">
                <TypeBadge type={scanResult.request?.type} />
                <span className="font-semibold">{scanResult.request?.studentId?.userId?.name}</span>
                <span className="text-xs text-gray-500">{scanResult.request?.studentId?.registerNo}</span>
                <StatusBadge status={scanResult.request?.finalStatus} />
              </div>
              <p className="text-sm text-gray-600">{scanResult.request?.reason}</p>

              {/* Show approval chain in scan result too */}
              <div className="bg-white rounded-lg border border-gray-100 p-3">
                <p className="text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wide">Approval Status</p>
                <ApprovalChain request={scanResult.request} />
              </div>

              <div className="flex gap-2">
                {scanResult.request?.securityStatus !== 'verified_out' && (
                  <button onClick={() => handleVerifyExit(scanResult.request?._id)} className="btn-success btn-sm">
                    🚶 Verify Exit
                  </button>
                )}
                {scanResult.request?.securityStatus === 'verified_out' && (
                  <button onClick={() => handleVerifyEntry(scanResult.request?._id)} className="btn-primary btn-sm">
                    🏠 Verify Return
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Tabbed pending list: Outing vs Leave/Permission ── */}
      <div className="card">
        <div className="card-header">
          <h2 className="font-semibold">Approved — Awaiting Gate Exit</h2>
          <span className="text-sm text-gray-500">{allPending.length} total</span>
        </div>

        {/* Tab switcher */}
        <div className="px-4 pt-3 flex gap-2 border-b border-gray-100">
          <button
            onClick={() => setTab('outing')}
            className={`pb-3 px-4 text-sm font-medium border-b-2 transition-colors ${
              tab === 'outing'
                ? 'border-purple-500 text-purple-700'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            🚶 Outing
            {outingPending.length > 0 && (
              <span className="ml-2 bg-purple-100 text-purple-700 rounded-full text-xs px-1.5">
                {outingPending.length}
              </span>
            )}
          </button>
          <button
            onClick={() => setTab('leave')}
            className={`pb-3 px-4 text-sm font-medium border-b-2 transition-colors ${
              tab === 'leave'
                ? 'border-blue-500 text-blue-700'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            📅 Leave / Permission
            {leavePending.length > 0 && (
              <span className="ml-2 bg-blue-100 text-blue-700 rounded-full text-xs px-1.5">
                {leavePending.length}
              </span>
            )}
          </button>
        </div>

        <div className="card-body">
          {loading ? (
            <LoadingSpinner />
          ) : tab === 'outing' ? (
            outingPending.length === 0 ? (
              <EmptyState icon="🚶" title="No outing requests pending" message="All outing approvals are done." />
            ) : (
              <div className="space-y-4">
                <p className="text-xs text-gray-500 bg-purple-50 border border-purple-100 rounded-lg px-3 py-2">
                  ℹ️ Outing requires <strong>parent approval only</strong>. Verify and mark exit below.
                </p>
                {outingPending.map(r => (
                  <PendingCard key={r._id} r={r} onExit={handleVerifyExit} actionLoading={actionLoading} />
                ))}
              </div>
            )
          ) : (
            leavePending.length === 0 ? (
              <EmptyState icon="📅" title="No leave/permission pending" message="No approved leaves or permissions awaiting gate exit." />
            ) : (
              <div className="space-y-4">
                <p className="text-xs text-gray-500 bg-blue-50 border border-blue-100 rounded-lg px-3 py-2">
                  ℹ️ Leave and permission require <strong>parent + staff approval</strong> before gate exit. Confirm both are approved below.
                </p>
                {leavePending.map(r => (
                  <PendingCard key={r._id} r={r} onExit={handleVerifyExit} actionLoading={actionLoading} />
                ))}
              </div>
            )
          )}
        </div>
      </div>

      {/* ── Students currently outside — verify return ── */}
      {outside.length > 0 && (
        <div className="card border-l-4 border-l-orange-400">
          <div className="card-header">
            <h2 className="font-semibold text-orange-600">
              🟠 Students Outside — Verify Return ({outside.length})
            </h2>
          </div>
          <div className="card-body space-y-3">
            {outside.map(s => (
              <div key={s._id} className="p-4 rounded-xl bg-orange-50 border border-orange-100 space-y-3">
                {/* Student info */}
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-gray-900">{s.userId?.name}</span>
                    <span className="text-xs bg-white border rounded-full px-2 py-0.5 text-gray-500">
                      {s.registerNo}
                    </span>
                  </div>
                  {s.activeRequestId && <TypeBadge type={s.activeRequestId.type} />}
                </div>

                {/* Active request details + approval chain */}
                {s.activeRequestId && (
                  <>
                    <p className="text-sm text-gray-700">{s.activeRequestId.reason}</p>

                    {/* Show approval chain for leave/permission even on return */}
                    {s.activeRequestId.type !== 'outing' && (
                      <div className="bg-white rounded-lg border border-orange-100 p-3">
                        <p className="text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wide">
                          Approval Chain
                        </p>
                        <ApprovalChain request={s.activeRequestId} />
                      </div>
                    )}

                    {s.activeRequestId.expectedReturnTime && (
                      <p className="text-xs text-gray-500">
                        Expected return:{' '}
                        <span className="font-medium">{formatDateTime(s.activeRequestId.expectedReturnTime)}</span>
                      </p>
                    )}

                    <button
                      onClick={() => handleVerifyEntry(s.activeRequestId._id)}
                      disabled={actionLoading === s.activeRequestId._id + 'in'}
                      className="btn-primary btn-sm"
                    >
                      {actionLoading === s.activeRequestId._id + 'in' ? '⏳ Processing...' : '🏠 Mark Return'}
                    </button>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
