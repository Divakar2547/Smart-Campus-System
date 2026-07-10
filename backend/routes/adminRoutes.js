const express = require('express');
const router = express.Router();
const {
  createUser, createStudent, getAllUsers, getAllStudents,
  updateUser, linkParent, deleteUser,
  addBus, updateBus, deleteBus, getAllBuses,
  getDashboard, getAllRequests, getAllGateLogs, getAllGuestEntries,
  getAllBusLogs,
} = require('../controllers/adminController');const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');

router.use(protect);

// Dashboard
router.get('/dashboard', authorize('admin'), getDashboard);

// User management
router.post('/users', authorize('admin'), createUser);
router.get('/users', authorize('admin', 'security'), getAllUsers);
router.put('/users/:id', authorize('admin'), updateUser);
router.delete('/users/:id', authorize('admin'), deleteUser);

// Student management
router.post('/students', authorize('admin'), createStudent);
router.get('/students', authorize('admin'), getAllStudents);
router.put('/students/:studentId/link-parent', authorize('admin'), linkParent);

// Bus management — Admin only
router.post('/buses', authorize('admin'), addBus);
router.put('/buses/:id', authorize('admin'), updateBus);
router.delete('/buses/:id', authorize('admin'), deleteBus);
router.get('/buses', authorize('admin', 'security'), getAllBuses);

// Monitoring
router.get('/requests', authorize('admin'), getAllRequests);
router.get('/gate-logs', authorize('admin'), getAllGateLogs);
router.get('/guest-entries', authorize('admin'), getAllGuestEntries);
router.get('/bus-logs', authorize('admin', 'security'), getAllBusLogs);

module.exports = router;
