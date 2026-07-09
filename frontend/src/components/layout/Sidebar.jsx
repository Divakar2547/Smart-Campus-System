import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const navConfig = {
  student: [
    { to: '/student',            label: 'Dashboard',    icon: '🏠' },
    { to: '/student/apply-leave',      label: 'Apply Leave',  icon: '📅' },
    { to: '/student/apply-outing',     label: 'Apply Outing', icon: '🚶', hostellerOnly: true },
    { to: '/student/apply-permission', label: 'Permission',   icon: '🔓' },
    { to: '/student/requests',         label: 'My Requests',  icon: '📋' },
  ],
  parent: [
    { to: '/parent',             label: 'Dashboard',    icon: '🏠' },
    { to: '/parent/requests',    label: 'Requests',     icon: '📋' },
  ],
  staff: [
    { to: '/staff',              label: 'Dashboard',    icon: '🏠' },
    { to: '/staff/requests',     label: 'Requests',     icon: '📋' },
    { to: '/staff/students',     label: 'Students',     icon: '👩‍🎓' },
  ],
  security: [
    { to: '/security',           label: 'Dashboard',    icon: '🏠' },
    { to: '/security/gate',      label: 'Gate Verify',  icon: '🔍' },
    { to: '/security/gate-logs', label: 'Gate Logs',    icon: '📜' },
    { to: '/security/guests',    label: 'Guest Entry',  icon: '🧾' },
    { to: '/security/buses',     label: 'Bus Tracking', icon: '🚌' },
  ],
  admin: [
    { to: '/admin',                label: 'Dashboard',     icon: '🏠' },
    { to: '/admin/users',          label: 'Users',         icon: '👥' },
    { to: '/admin/students',       label: 'Students',      icon: '👩‍🎓' },
    { to: '/admin/buses',          label: 'Buses',         icon: '🚌' },
    { to: '/admin/requests',       label: 'All Requests',  icon: '📋' },
    { to: '/admin/gate-logs',      label: 'Gate Logs',     icon: '📜' },
    { to: '/admin/guest-entries',  label: 'Guest Entries', icon: '🧾' },
    { to: '/admin/audit-logs',     label: 'Audit Logs',    icon: '🔍' },
  ],
};

const roleBadge = { admin: 'bg-red-100 text-red-700', student: 'bg-blue-100 text-blue-700',
  parent: 'bg-green-100 text-green-700', staff: 'bg-indigo-100 text-indigo-700',
  security: 'bg-orange-100 text-orange-700' };

export default function Sidebar({ open, onClose }) {
  const { user, studentProfile, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };

  const links = (navConfig[user?.role] || []).filter((l) =>
    !l.hostellerOnly || studentProfile?.type === 'hosteller'
  );

  return (
    <>
      {/* Mobile overlay */}
      {open && <div className="fixed inset-0 bg-black/40 z-20 lg:hidden" onClick={onClose} />}

      <aside className={`fixed lg:static inset-y-0 left-0 z-30 w-64 bg-white border-r border-gray-100
        flex flex-col transition-transform duration-200
        ${open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0 lg:w-0 lg:overflow-hidden'}`}>

        {/* Logo */}
        <div className="h-16 flex items-center gap-3 px-5 border-b border-gray-100 flex-shrink-0">
          <div className="w-8 h-8 bg-primary-700 rounded-lg flex items-center justify-center text-white font-bold text-sm">CG</div>
          <span className="font-bold text-gray-900 text-lg">CampusGate</span>
        </div>

        {/* User info */}
        <div className="px-4 py-4 border-b border-gray-50">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-semibold text-sm flex-shrink-0">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-gray-900 truncate">{user?.name}</p>
              <span className={`badge text-xs ${roleBadge[user?.role]}`}>{user?.role}</span>
            </div>
          </div>
          {studentProfile && (
            <p className="text-xs text-gray-500 mt-2 ml-12">{studentProfile.registerNo} · {studentProfile.type === 'hosteller' ? '🏨 Hosteller' : '🏠 Day Scholar'}</p>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.to.split('/').length <= 2}
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              <span className="text-base">{link.icon}</span>
              <span>{link.label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Logout */}
        <div className="p-3 border-t border-gray-100">
          <button onClick={handleLogout}
            className="sidebar-link w-full text-red-600 hover:bg-red-50 hover:text-red-700">
            <span>🚪</span><span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}
