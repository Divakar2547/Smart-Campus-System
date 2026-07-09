const express = require('express');
const router = express.Router();
const {
  getPendingRequests,
  getParentApprovedLeaves,
  approveRequest,
  rejectRequest,
  getStudentHistory,
  getAllStudents,
} = require('../controllers/staffController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/roleCheck');

router.use(protect, authorize('staff', 'admin'));

router.get('/requests', getPendingRequests);
router.get('/requests/parent-approved', getParentApprovedLeaves);
router.put('/requests/:id/approve', approveRequest);
router.put('/requests/:id/reject', rejectRequest);
router.get('/students', getAllStudents);
router.get('/students/:studentId/history', getStudentHistory);

module.exports = router;
