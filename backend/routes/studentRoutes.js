const express = require('express');
const router = express.Router();
const {
  getProfile,
  applyLeave,
  applyOuting,
  applyPermission,
  getMyRequests,
  getRequestById,
  cancelRequest,
  getGateLogs,
} = require('../controllers/studentController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');
const upload = require('../middleware/upload');

// All routes require student role
router.use(protect, authorize('student'));

router.get('/profile', getProfile);
router.post('/requests/leave', upload.single('attachment'), applyLeave);
router.post('/requests/outing', applyOuting);
router.post('/requests/permission', applyPermission);
router.get('/requests', getMyRequests);
router.get('/requests/:id', getRequestById);
router.put('/requests/:id/cancel', cancelRequest);
router.get('/gate-logs', getGateLogs);

module.exports = router;
