import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

// Attach token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('campusgate_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 globally — redirect to login
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('campusgate_token');
      localStorage.removeItem('campusgate_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ─── Auth ─────────────────────────────────────────────────────────────────────
export const authAPI = {
  login:                  (data) => api.post('/auth/login', data),
  getMe:                  ()     => api.get('/auth/me'),
  changePassword:         (data) => api.put('/auth/change-password', data),
  getNotifications:       ()     => api.get('/auth/notifications'),
  markNotificationRead:   (id)   => api.put(`/auth/notifications/${id}/read`),
  markAllRead:            ()     => api.put('/auth/notifications/read-all'),
};

// ─── Student ──────────────────────────────────────────────────────────────────
export const studentAPI = {
  getProfile:       ()          => api.get('/students/profile'),
  applyLeave:       (data)      => api.post('/students/requests/leave', data, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  applyOuting:      (data)      => api.post('/students/requests/outing', data),
  applyPermission:  (data)      => api.post('/students/requests/permission', data),
  getRequests:      (params)    => api.get('/students/requests', { params }),
  getRequestById:   (id)        => api.get(`/students/requests/${id}`),
  cancelRequest:    (id)        => api.put(`/students/requests/${id}/cancel`),
  getGateLogs:      ()          => api.get('/students/gate-logs'),
};

// ─── Parent ───────────────────────────────────────────────────────────────────
export const parentAPI = {
  getChildren:      ()              => api.get('/parent/children'),
  getRequests:      (params)        => api.get('/parent/requests', { params }),
  approveRequest:   (id, data)      => api.put(`/parent/requests/${id}/approve`, data),
  rejectRequest:    (id, data)      => api.put(`/parent/requests/${id}/reject`, data),
  getChildHistory:  (studentId)     => api.get(`/parent/children/${studentId}/history`),
};

// ─── Staff ────────────────────────────────────────────────────────────────────
export const staffAPI = {
  getRequests:          (params)   => api.get('/staff/requests', { params }),
  getParentApproved:    ()         => api.get('/staff/requests/parent-approved'),
  approveRequest:       (id, data) => api.put(`/staff/requests/${id}/approve`, data),
  rejectRequest:        (id, data) => api.put(`/staff/requests/${id}/reject`, data),
  getStudents:          (params)   => api.get('/staff/students', { params }),
  getStudentHistory:    (id)       => api.get(`/staff/students/${id}/history`),
};

// ─── Security ─────────────────────────────────────────────────────────────────
export const securityAPI = {
  // Gate
  getPendingVerifications: ()           => api.get('/security/gate/pending'),
  getStudentsOutside:      ()           => api.get('/security/gate/outside'),
  getGateLogs:             (params)     => api.get('/security/gate/logs', { params }),
  scanQR:                  (data)       => api.post('/security/gate/scan', data),
  verifyExit:              (id)         => api.put(`/security/gate/${id}/verify-out`),
  verifyEntry:             (id)         => api.put(`/security/gate/${id}/verify-in`),
  searchStudent:           (registerNo) => api.get('/security/gate/student-search', { params: { registerNo } }),
  markStudentInside:       (data)       => api.post('/security/gate/student-inside', data),
  // Guests
  addGuestEntry:   (data)               => api.post('/security/guests', data),
  markGuestExit:   (id)                 => api.put(`/security/guests/${id}/exit`),
  getGuestEntries: (params)             => api.get('/security/guests', { params }),
  // Buses
  getBuses:        ()                   => api.get('/security/buses'),
  logBusActivity:  (busId, data)        => api.post(`/security/buses/${busId}/log`, data),
  getBusLogs:      (busId, params)      => api.get(`/security/buses/${busId}/logs`, { params }),
};

// ─── Admin ────────────────────────────────────────────────────────────────────
export const adminAPI = {
  getDashboard:     ()          => api.get('/admin/dashboard'),
  // Users
  createUser:       (data)      => api.post('/admin/users', data),
  getUsers:         (params)    => api.get('/admin/users', { params }),
  updateUser:       (id, data)  => api.put(`/admin/users/${id}`, data),
  deleteUser:       (id)        => api.delete(`/admin/users/${id}`),
  // Students
  createStudent:    (data)      => api.post('/admin/students', data),
  getStudents:      (params)    => api.get('/admin/students', { params }),
  linkParent:       (sId, data) => api.put(`/admin/students/${sId}/link-parent`, data),
  // Buses
  addBus:           (data)      => api.post('/admin/buses', data),
  updateBus:        (id, data)  => api.put(`/admin/buses/${id}`, data),
  deleteBus:        (id)        => api.delete(`/admin/buses/${id}`),
  getBuses:         ()          => api.get('/admin/buses'),
  // Monitoring
  getRequests:      (params)    => api.get('/admin/requests', { params }),
  getGateLogs:      (params)    => api.get('/admin/gate-logs', { params }),
  getGuestEntries:  (params)    => api.get('/admin/guest-entries', { params }),
  getBusLogs:       (params)    => api.get('/admin/bus-logs', { params }),
  getAuditLogs:     (params)    => api.get('/admin/audit-logs', { params }),
};

export default api;
