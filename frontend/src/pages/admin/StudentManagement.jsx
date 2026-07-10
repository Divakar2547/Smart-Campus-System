import React, { useState } from 'react';
import useFetch from '../../hooks/useFetch';
import { adminAPI } from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import Modal from '../../components/common/Modal';
import toast from 'react-hot-toast';

export default function StudentManagement() {
  const [typeFilter, setTypeFilter] = useState('');
  const [linkModal, setLinkModal] = useState({ open: false, studentId: null });
  const [parentId, setParentId] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { data, loading, refetch } = useFetch(() => adminAPI.getStudents({ type: typeFilter, limit: 50 }), [typeFilter]);
  const students = data?.data || [];

  const { data: parentData } = useFetch(() => adminAPI.getUsers({ role: 'parent', limit: 100 }));
  const parents = parentData?.data || [];

  const handleLinkParent = async (e) => {
    e.preventDefault();
    if (!parentId.trim()) { toast.error('Parent user ID required'); return; }
    setSubmitting(true);
    try {
      await adminAPI.linkParent(linkModal.studentId, { parentId });
      toast.success('Parent linked!');
      setLinkModal({ open: false, studentId: null }); setParentId(''); refetch();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setSubmitting(false); }
  };

  return (
    <div className="space-y-6">
      <div><h1 className="page-title">Student Management</h1><p className="page-subtitle">View and manage student profiles and parent links</p></div>

      <div className="card">
        <div className="card-body flex gap-3 flex-wrap">
          <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="form-select w-40">
            <option value="">All Types</option>
            <option value="hosteller">Hosteller</option>
            <option value="dayScholar">Day Scholar</option>
          </select>
          <span className="self-center text-sm text-gray-500">{data?.total || 0} students</span>
        </div>
      </div>

      {loading ? <LoadingSpinner /> : students.length === 0 ? <EmptyState icon="👩‍🎓" title="No students found" /> : (
        <div className="card">
          <div className="table-wrapper">
            <table className="table">
              <thead><tr><th>Name</th><th>Reg No</th><th>Dept</th><th>Year</th><th>Type</th><th>Parent</th><th>Outside</th><th></th></tr></thead>
              <tbody>
                {students.map(s => (
                  <tr key={s._id}>
                    <td className="font-medium">{s.userId?.name}</td>
                    <td>{s.registerNo}</td>
                    <td>{s.department}</td>
                    <td>Year {s.year}</td>
                    <td><span className={`badge ${s.type === 'hosteller' ? 'bg-purple-100 text-purple-700' : 'bg-sky-100 text-sky-700'}`}>{s.type}</span></td>
                    <td>{s.parentId ? <span className="text-sm text-green-700">{s.parentId.name}</span> : <span className="text-xs text-red-500">Not linked</span>}</td>
                    <td>{s.isCurrentlyOutside ? <span className="badge bg-orange-100 text-orange-700">Outside</span> : <span className="badge badge-approved">In Campus</span>}</td>
                    <td>
                      <button onClick={() => setLinkModal({ open: true, studentId: s._id })} className="btn-secondary btn-sm">
                        {s.parentId ? '🔗 Relink' : '🔗 Link Parent'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal open={linkModal.open} onClose={() => setLinkModal({ open: false, studentId: null })} title="Link Parent">
        <form onSubmit={handleLinkParent} className="space-y-4">
          <div><label className="form-label">Select Parent</label>
            <select value={parentId} onChange={(e) => setParentId(e.target.value)} className="form-select">
              <option value="">-- Select a parent --</option>
              {parents.map(p => <option key={p._id} value={p._id}>{p.name} ({p.email})</option>)}
            </select>
          </div>
          <div className="flex gap-3">
            <button type="submit" disabled={submitting} className="btn-primary">{submitting ? '⏳' : '🔗'} Link Parent</button>
            <button type="button" onClick={() => setLinkModal({ open: false, studentId: null })} className="btn-secondary">Cancel</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
