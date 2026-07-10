import React, { useState } from 'react';
import useFetch from '../../hooks/useFetch';
import { adminAPI } from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import Modal from '../../components/common/Modal';
import { formatDate } from '../../utils/helpers';
import toast from 'react-hot-toast';

const ROLES = ['admin', 'student', 'parent', 'staff', 'security'];
const roleBadge = { admin: 'bg-red-100 text-red-700', student: 'bg-blue-100 text-blue-700', parent: 'bg-green-100 text-green-700', staff: 'bg-indigo-100 text-indigo-700', security: 'bg-orange-100 text-orange-700' };
const EMPTY = { name: '', email: '', password: '', role: 'student', phone: '', studentType: 'dayScholar', registerNo: '', department: '', year: '1', section: '', parentId: '' };

function UserForm({ form, setForm, onSubmit, onCancel, submitting, isEdit, parents }) {
  const [showPass, setShowPass] = React.useState(false);
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div><label className="form-label">Name *</label><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="form-input" /></div>
        <div><label className="form-label">Email *</label><input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="form-input" /></div>
        <div><label className="form-label">{isEdit ? 'New Password' : 'Password *'}</label><div className="relative"><input type={showPass ? 'text' : 'password'} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="form-input pr-10" placeholder={isEdit ? 'Leave blank to keep current' : ''} /><button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-sm">{showPass ? '🙈' : '👁️'}</button></div></div>
        <div><label className="form-label">Phone</label><input value={form.phone || ''} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="form-input" /></div>
        <div><label className="form-label">Role *</label>
          <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="form-select">
            {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
          </select>
        </div>
        {isEdit && <div className="flex items-center gap-2 mt-6">
          <input type="checkbox" id="active" checked={form.isActive !== false} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} />
          <label htmlFor="active" className="text-sm text-gray-700">Active</label>
        </div>}
      </div>

      {/* Student-specific fields */}
      {form.role === 'student' && !isEdit && (
        <div className="border-t pt-4 space-y-3">
          <p className="text-sm font-medium text-gray-700">Student Details</p>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="form-label">Student Type *</label>
              <select value={form.studentType} onChange={(e) => setForm({ ...form, studentType: e.target.value })} className="form-select">
                <option value="dayScholar">Day Scholar</option>
                <option value="hosteller">Hosteller</option>
              </select>
            </div>
            <div><label className="form-label">Register No *</label><input value={form.registerNo} onChange={(e) => setForm({ ...form, registerNo: e.target.value })} className="form-input" placeholder="e.g. REG2024001" /></div>
            <div><label className="form-label">Department *</label><input value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} className="form-input" placeholder="e.g. Computer Science" /></div>
            <div><label className="form-label">Year *</label>
              <select value={form.year} onChange={(e) => setForm({ ...form, year: e.target.value })} className="form-select">
                {[1,2,3,4].map(y => <option key={y} value={y}>Year {y}</option>)}
              </select>
            </div>
            <div><label className="form-label">Section</label><input value={form.section} onChange={(e) => setForm({ ...form, section: e.target.value })} className="form-input" placeholder="e.g. A" /></div>
            <div><label className="form-label">Assign Parent {form.studentType === 'hosteller' ? '*' : ''}</label>
              <select value={form.parentId} onChange={(e) => setForm({ ...form, parentId: e.target.value })} className="form-select">
                <option value="">-- Select Parent --</option>
                {parents.map(p => <option key={p._id} value={p._id}>{p.name} ({p.email})</option>)}
              </select>
              {form.studentType === 'hosteller' && <p className="text-xs text-orange-600 mt-1">Hosteller requires a parent for approval</p>}
            </div>
          </div>
        </div>
      )}

      <div className="flex gap-3"><button type="submit" disabled={submitting} className="btn-primary">{submitting ? '⏳' : isEdit ? '💾 Update' : '➕ Create'}</button><button type="button" onClick={onCancel} className="btn-secondary">Cancel</button></div>
    </form>
  );
}

export default function UserManagement() {
  const [roleFilter, setRoleFilter] = useState('');
  const [search, setSearch] = useState('');
  const [createModal, setCreateModal] = useState(false);
  const [editModal, setEditModal] = useState({ open: false, user: null });
  const [form, setForm] = useState(EMPTY);
  const [submitting, setSubmitting] = useState(false);

  const { data, loading, refetch } = useFetch(
    () => adminAPI.getUsers({ role: roleFilter, search, limit: 50 }),
    [roleFilter, search]
  );
  const users = data?.data || [];

  const { data: parentData } = useFetch(() => adminAPI.getUsers({ role: 'parent', limit: 100 }));
  const parents = parentData?.data || [];

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password || !form.role) { toast.error('All fields required'); return; }
    if (form.password.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    if (form.role === 'student') {
      if (!form.registerNo || !form.department || !form.year) { toast.error('Register No, Department and Year are required for student'); return; }
      if (form.studentType === 'hosteller' && !form.parentId) { toast.error('Hosteller must have a parent assigned'); return; }
    }
    setSubmitting(true);
    try {
      const { data: userData } = await adminAPI.createUser({ name: form.name, email: form.email, password: form.password, role: form.role, phone: form.phone });
      if (form.role === 'student') {
        await adminAPI.createStudent({
          userId: userData.data._id,
          registerNo: form.registerNo,
          department: form.department,
          year: Number(form.year),
          section: form.section,
          type: form.studentType,
          parentId: form.parentId || undefined,
        });
      }
      toast.success('User created!');
      setCreateModal(false); setForm(EMPTY); refetch();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setSubmitting(false); }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = { name: form.name, email: form.email, phone: form.phone, role: form.role, isActive: form.isActive };
      if (form.password) payload.password = form.password;
      await adminAPI.updateUser(editModal.user._id, payload);
      toast.success('User updated!');
      setEditModal({ open: false, user: null }); setForm(EMPTY); refetch();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setSubmitting(false); }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete user "${name}"? This cannot be undone.`)) return;
    try { await adminAPI.deleteUser(id); toast.success('User deleted'); refetch(); }
    catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const openEdit = (user) => {
    setForm({ name: user.name, email: user.email, phone: user.phone || '', role: user.role, password: '', isActive: user.isActive });
    setEditModal({ open: true, user });
  };

  const handleCancel = () => { setCreateModal(false); setEditModal({ open: false, user: null }); setForm(EMPTY); };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between"><div><h1 className="page-title">User Management</h1><p className="page-subtitle">Create and manage system users</p></div>
        <button onClick={() => { setForm(EMPTY); setCreateModal(true); }} className="btn-primary">➕ Add User</button>
      </div>

      <div className="card">
        <div className="card-body flex gap-3 flex-wrap">
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name or email..." className="form-input w-56" />
          <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} className="form-select w-36">
            <option value="">All Roles</option>
            {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
          </select>
          <span className="self-center text-sm text-gray-500">{data?.total || 0} users</span>
        </div>
      </div>

      {loading ? <LoadingSpinner /> : users.length === 0 ? <EmptyState icon="👥" title="No users found" /> : (
        <div className="card">
          <div className="table-wrapper">
            <table className="table">
              <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Phone</th><th>Status</th><th>Created</th><th>Actions</th></tr></thead>
              <tbody>
                {users.map(u => (
                  <tr key={u._id}>
                    <td className="font-medium">{u.name}</td>
                    <td className="text-gray-600">{u.email}</td>
                    <td><span className={`badge ${roleBadge[u.role]}`}>{u.role}</span></td>
                    <td>{u.phone || '—'}</td>
                    <td><span className={`badge ${u.isActive ? 'badge-approved' : 'badge-rejected'}`}>{u.isActive ? 'Active' : 'Inactive'}</span></td>
                    <td>{formatDate(u.createdAt)}</td>
                    <td className="flex gap-1">
                      <button onClick={() => openEdit(u)} className="btn-secondary btn-sm">Edit</button>
                      <button onClick={() => handleDelete(u._id, u.name)} className="btn-danger btn-sm">Del</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal open={createModal} onClose={handleCancel} title="Create User"><UserForm form={form} setForm={setForm} onSubmit={handleCreate} onCancel={handleCancel} submitting={submitting} isEdit={false} parents={parents} /></Modal>
      <Modal open={editModal.open} onClose={handleCancel} title="Edit User"><UserForm form={form} setForm={setForm} onSubmit={handleUpdate} onCancel={handleCancel} submitting={submitting} isEdit={true} parents={parents} /></Modal>
    </div>
  );
}
