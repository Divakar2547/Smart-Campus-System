import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useFetch from '../../hooks/useFetch';
import { staffAPI } from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';

export default function StaffStudents() {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const navigate = useNavigate();

  const { data, loading } = useFetch(
    () => staffAPI.getStudents({ type: typeFilter, limit: 50 }),
    [typeFilter]
  );

  const students = (data?.data || []).filter(s =>
    !search || s.userId?.name?.toLowerCase().includes(search.toLowerCase()) ||
    s.registerNo?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div><h1 className="page-title">Students</h1><p className="page-subtitle">View students and their history</p></div>

      <div className="card">
        <div className="card-body flex gap-3 flex-wrap">
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name or reg no..." className="form-input w-60" />
          <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="form-select w-36">
            <option value="">All Types</option>
            <option value="hosteller">Hosteller</option>
            <option value="dayScholar">Day Scholar</option>
          </select>
          <span className="text-sm text-gray-500 self-center">{students.length} students</span>
        </div>
      </div>

      {loading ? <LoadingSpinner /> : students.length === 0 ? <EmptyState icon="👩‍🎓" title="No students found" /> : (
        <div className="card">
          <div className="table-wrapper">
            <table className="table">
              <thead><tr><th>Name</th><th>Reg No</th><th>Department</th><th>Type</th><th>Parent</th><th>Outside</th><th></th></tr></thead>
              <tbody>
                {students.map((s) => (
                  <tr key={s._id}>
                    <td className="font-medium">{s.userId?.name}</td>
                    <td>{s.registerNo}</td>
                    <td>{s.department}</td>
                    <td><span className={`badge ${s.type === 'hosteller' ? 'bg-purple-100 text-purple-700' : 'bg-sky-100 text-sky-700'}`}>{s.type === 'hosteller' ? '🏨' : '🏠'} {s.type}</span></td>
                    <td className="text-sm text-gray-600">{s.parentId?.name || '—'}</td>
                    <td>{s.isCurrentlyOutside ? <span className="badge bg-orange-100 text-orange-700">🟠 Outside</span> : <span className="badge bg-green-100 text-green-700">✅ In</span>}</td>
                    <td>
                      <button onClick={() => navigate(`/staff`)} className="btn-secondary btn-sm">History</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
