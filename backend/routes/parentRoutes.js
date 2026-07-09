const express = require('express');
const router = express.Router();
const {
  getChildren,
  getPendingRequests,
  approveRequest,
  rejectRequest,
  getChildHistory,
} = require('../controllers/parentController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');

router.use(protect, authorize('parent'));

router.get('/children', getChildren);
router.get('/requests', getPendingRequests);
router.put('/requests/:id/approve', approveRequest);
router.put('/requests/:id/reject', rejectRequest);
router.get('/children/:studentId/history', getChildHistory);

module.exports = router;
