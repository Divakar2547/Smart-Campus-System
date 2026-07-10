const express = require('express');
const router = express.Router();
const {
  login,
  getMe,
  changePassword,
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead,
} = require('../controllers/authController');
const { protect } = require('../middleware/auth');

const auditLog = require('../middleware/auditLogger');

router.post('/login', login);
router.get('/me', protect, getMe);
router.put('/change-password', protect, changePassword);
router.get('/notifications', protect, getNotifications);
router.put('/notifications/read-all', protect, markAllNotificationsRead);
router.put('/notifications/:notifId/read', protect, markNotificationRead);

module.exports = router;
