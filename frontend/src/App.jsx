import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

// Auth
import Login from './pages/auth/Login';

// Layouts
import DashboardLayout from './components/layout/DashboardLayout';

// Student
import StudentDashboard from './pages/student/StudentDashboard';
import ApplyLeave from './pages/student/ApplyLeave';
import ApplyOuting from './pages/student/ApplyOuting';
import ApplyPermission from './pages/student/ApplyPermission';
import MyRequests from './pages/student/MyRequests';
import RequestDetail from './pages/student/RequestDetail';
import GatePassPage from './pages/student/GatePassPage';

// Parent
import ParentDashboard from './pages/parent/ParentDashboard';
import ParentRequests from './pages/parent/ParentRequests';
import ChildHistory from './pages/parent/ChildHistory';

// Staff
import StaffDashboard from './pages/staff/StaffDashboard';
import StaffRequests from './pages/staff/StaffRequests';
import StaffStudents from './pages/staff/StaffStudents';

// Security
import SecurityDashboard from './pages/security/SecurityDashboard';
import GateVerification from './pages/security/GateVerification';
import GuestEntryPage from './pages/security/GuestEntryPage';
import BusTrackingPage from './pages/security/BusTrackingPage';
import GateLogs from './pages/security/GateLogs';

// Admin
import AdminDashboard from './pages/admin/AdminDashboard';
import UserManagement from './pages/admin/UserManagement';
import StudentManagement from './pages/admin/StudentManagement';
import BusManagement from './pages/admin/BusManagement';
import AdminRequests from './pages/admin/AdminRequests';
import AdminGateLogs from './pages/admin/AdminGateLogs';
import AdminGuestEntries from './pages/admin/AdminGuestEntries';
import AuditLogs from './pages/admin/AuditLogs';

// Route guard
const ProtectedRoute = ({ children, roles }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="flex h-screen items-center justify-center text-primary-700 text-lg">Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/unauthorized" replace />;
  return children;
};

const RoleRedirect = () => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  const routes = { admin: '/admin', student: '/student', parent: '/parent', staff: '/staff', security: '/security' };
  return <Navigate to={routes[user.role] || '/login'} replace />;
};

export default function App() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/login" element={<Login />} />
      <Route path="/unauthorized" element={
        <div className="flex h-screen items-center justify-center flex-col gap-4">
          <h1 className="text-3xl font-bold text-red-600">403 - Unauthorized</h1>
          <p className="text-gray-600">You do not have permission to access this page.</p>
          <a href="/login" className="btn-primary btn">Back to Login</a>
        </div>
      } />

      {/* Root redirect */}
      <Route path="/" element={<RoleRedirect />} />

      {/* Student Routes */}
      <Route path="/student" element={
        <ProtectedRoute roles={['student']}><DashboardLayout /></ProtectedRoute>
      }>
        <Route index element={<StudentDashboard />} />
        <Route path="apply-leave" element={<ApplyLeave />} />
        <Route path="apply-outing" element={<ApplyOuting />} />
        <Route path="apply-permission" element={<ApplyPermission />} />
        <Route path="requests" element={<MyRequests />} />
        <Route path="requests/:id" element={<RequestDetail />} />
        <Route path="gate-pass/:id" element={<GatePassPage />} />
      </Route>

      {/* Parent Routes */}
      <Route path="/parent" element={
        <ProtectedRoute roles={['parent']}><DashboardLayout /></ProtectedRoute>
      }>
        <Route index element={<ParentDashboard />} />
        <Route path="requests" element={<ParentRequests />} />
        <Route path="children/:studentId/history" element={<ChildHistory />} />
      </Route>

      {/* Staff Routes */}
      <Route path="/staff" element={
        <ProtectedRoute roles={['staff', 'admin']}><DashboardLayout /></ProtectedRoute>
      }>
        <Route index element={<StaffDashboard />} />
        <Route path="requests" element={<StaffRequests />} />
        <Route path="students" element={<StaffStudents />} />
      </Route>

      {/* Security Routes */}
      <Route path="/security" element={
        <ProtectedRoute roles={['security', 'admin']}><DashboardLayout /></ProtectedRoute>
      }>
        <Route index element={<SecurityDashboard />} />
        <Route path="gate" element={<GateVerification />} />
        <Route path="gate-logs" element={<GateLogs />} />
        <Route path="guests" element={<GuestEntryPage />} />
        <Route path="buses" element={<BusTrackingPage />} />
      </Route>

      {/* Admin Routes */}
      <Route path="/admin" element={
        <ProtectedRoute roles={['admin']}><DashboardLayout /></ProtectedRoute>
      }>
        <Route index element={<AdminDashboard />} />
        <Route path="users" element={<UserManagement />} />
        <Route path="students" element={<StudentManagement />} />
        <Route path="buses" element={<BusManagement />} />
        <Route path="requests" element={<AdminRequests />} />
        <Route path="gate-logs" element={<AdminGateLogs />} />
        <Route path="guest-entries" element={<AdminGuestEntries />} />
        <Route path="audit-logs" element={<AuditLogs />} />
      </Route>

      {/* Catch all */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
