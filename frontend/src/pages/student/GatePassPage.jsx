import React from 'react';
import { useParams, Link } from 'react-router-dom';
import useFetch from '../../hooks/useFetch';
import { studentAPI } from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { TypeBadge, StatusBadge } from '../../components/common/StatusBadge';
import { formatDate, formatDateTime } from '../../utils/helpers';
import { useAuth } from '../../context/AuthContext';

export default function GatePassPage() {
  const { id } = useParams();
  const { user, studentProfile } = useAuth();
  const { data, loading } = useFetch(() => studentAPI.getRequestById(id), [id]);

  if (loading) return <LoadingSpinner />;
  if (!data?.data?.qrCode) return (
    <div className="text-center py-16">
      <p className="text-gray-500 text-lg">QR Gate Pass not available yet.</p>
      <p className="text-gray-400 text-sm mt-2">Gate pass is generated after full approval.</p>
      <Link to="/student/requests" className="btn-primary mt-4 inline-block">Back to Requests</Link>
    </div>
  );

  const req = data.data;

  return (
    <div className="max-w-md mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <Link to={`/student/requests/${id}`} className="text-gray-400 hover:text-gray-600">←</Link>
        <h1 className="page-title">Gate Pass</h1>
      </div>

      <div className="card text-center">
        {/* Header */}
        <div className="bg-primary-900 text-white px-6 py-5">
          <div className="text-3xl mb-2">🎓</div>
          <h2 className="text-xl font-bold">Smart Campus System</h2>
          <p className="text-primary-300 text-sm">Official Gate Pass</p>
        </div>

        <div className="card-body space-y-4">
          {/* Status */}
          <div className="flex items-center justify-center gap-2">
            <TypeBadge type={req.type} />
            <StatusBadge status={req.finalStatus} />
          </div>

          {/* Student info */}
          <div className="bg-gray-50 rounded-xl p-4 text-left space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-gray-500">Name</span><span className="font-medium">{user?.name}</span></div>
            <div className="flex justify-between"><span className="text-gray-500">Reg No</span><span className="font-medium">{studentProfile?.registerNo}</span></div>
            <div className="flex justify-between"><span className="text-gray-500">Department</span><span className="font-medium">{studentProfile?.department}</span></div>
            {req.type === 'leave' && <>
              <div className="flex justify-between"><span className="text-gray-500">From</span><span>{formatDate(req.fromDate)}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">To</span><span>{formatDate(req.toDate)}</span></div>
            </>}
            {(req.type === 'outing' || req.type === 'permission') && <>
              <div className="flex justify-between"><span className="text-gray-500">Departure</span><span>{formatDateTime(req.outingDate)}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Return By</span><span>{formatDateTime(req.expectedReturnTime)}</span></div>
            </>}
          </div>

          {/* QR Code */}
          <div className="flex flex-col items-center gap-3 py-4">
            <img src={req.qrCode} alt="QR Gate Pass" className="w-56 h-56 border-4 border-primary-100 rounded-xl" />
            <p className="text-xs text-gray-400">Show this QR code to security guard at the gate</p>
          </div>

          {/* Reason */}
          <div className="bg-amber-50 rounded-lg p-3 text-left">
            <p className="text-xs text-amber-700 font-medium">Reason</p>
            <p className="text-sm text-amber-900">{req.reason}</p>
          </div>

          {/* Pass ID */}
          <p className="text-xs text-gray-400">Pass ID: #{req._id?.slice(-10).toUpperCase()}</p>

          <button onClick={() => window.print()} className="btn-secondary w-full">🖨️ Print Gate Pass</button>
        </div>
      </div>
    </div>
  );
}
