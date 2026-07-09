const express = require('express');
const router = express.Router();
const {
  getPendingGateVerifications,
  verifyExit,
  verifyEntry,
  scanQRCode,
  searchStudent,
  markStudentInside,
  getStudentsOutside,
  getGateLogs,
  addGuestEntry,
  markGuestExit,
  getGuestEntries,
  getBuses,
  logBusActivity,
  getBusLogs,
} = require('../controllers/securityController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');

router.use(protect, authorize('security', 'admin'));

// Gate management
router.get('/gate/pending', getPendingGateVerifications);
router.get('/gate/outside', getStudentsOutside);
router.get('/gate/logs', getGateLogs);
router.get('/gate/student-search', searchStudent);
router.post('/gate/scan', scanQRCode);
router.post('/gate/student-inside', markStudentInside);
router.put('/gate/:requestId/verify-out', verifyExit);
router.put('/gate/:requestId/verify-in', verifyEntry);

// Guest entries
router.post('/guests', addGuestEntry);
router.put('/guests/:id/exit', markGuestExit);
router.get('/guests', getGuestEntries);

// Bus tracking
router.get('/buses', getBuses);
router.post('/buses/:busId/log', logBusActivity);
router.get('/buses/:busId/logs', getBusLogs);

module.exports = router;
