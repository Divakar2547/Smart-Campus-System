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
const EMPTY = { name: '', email: '', password: '', role: 'student', phone: '' };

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

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password || !form.role) { toast.error('All fields required'); return; }
    setSubmitting(true);
    try {
      await adminAPI.createUser(form);
      toast.success('User created!');
      setCreateModal(false); setForm(EMPTY); refetch();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setSubmitting(false); }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await adminAPI.updateUser(editModal.user._id, form);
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

  const UserForm = ({ onSubmit, isEdit }) => (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div><label className="form-label">Name *</label><input name="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="form-input" /></div>
        <div><label className="form-label">Email *</label><input name="email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="form-input" /></div>
        {!isEdit && <div><label className="form-label">Password *</label><input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="form-input" /></div>}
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
      <div className="flex gap-3"><button type="submit" disabled={submitting} className="btn-primary">{submitting ? '⏳' : isEdit ? '💾 Update' : '➕ Create'}</button><button type="button" onClick={() => { setCreateModal(false); setEditModal({ open: false, user: null }); setForm(EMPTY); }} className="btn-secondary">Cancel</button></div>
    </form>
  );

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

      <Modal open={createModal} onClose={() => { setCreateModal(false); setForm(EMPTY); }} title="Create User"><UserForm onSubmit={handleCreate} isEdit={false} /></Modal>
      <Modal open={editModal.open} onClose={() => { setEditModal({ open: false, user: null }); setForm(EMPTY); }} title="Edit User"><UserForm onSubmit={handleUpdate} isEdit={true} /></Modal>
    </div>
  );
}
