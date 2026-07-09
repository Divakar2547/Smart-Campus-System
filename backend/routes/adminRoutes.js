const express = require('express');
const router = express.Router();
const {
  createUser, createStudent, getAllUsers, getAllStudents,
  updateUser, linkParent, deleteUser,
  addBus, updateBus, getAllBuses,
  getDashboard, getAllRequests, getAllGateLogs, getAllGuestEntries,
  getAuditLogs, getAllBusLogs,
} = require('../controllers/adminController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');

router.use(protect, authorize('admin'));

// Dashboard
router.get('/dashboard', getDashboard);

// User management
router.post('/users', createUser);
router.get('/users', getAllUsers);
router.put('/users/:id', updateUser);
router.delete('/users/:id', deleteUser);

// Student management
router.post('/students', createStudent);
router.get('/students', getAllStudents);
router.put('/students/:studentId/link-parent', linkParent);

// Bus management
router.post('/buses', addBus);
router.put('/buses/:id', updateBus);
router.get('/buses', getAllBuses);

// Monitoring
router.get('/requests', getAllRequests);
router.get('/gate-logs', getAllGateLogs);
router.get('/guest-entries', getAllGuestEntries);
router.get('/bus-logs', getAllBusLogs);
router.get('/audit-logs', getAuditLogs);

module.exports = router;
