const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Student = require('../models/Student');

// Generate JWT
const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE || '7d' });

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Please provide email and password' });
  }

  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.matchPassword(password))) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }

  if (!user.isActive) {
    return res.status(403).json({ message: 'Account deactivated. Contact admin.' });
  }

  user.lastLogin = new Date();
  await user.save({ validateBeforeSave: false });

  // Fetch student profile if applicable
  let studentProfile = null;
  if (user.role === 'student') {
    studentProfile = await Student.findOne({ userId: user._id }).select('-__v');
  }

  res.json({
    success: true,
    token: generateToken(user._id),
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone,
      profileImage: user.profileImage,
    },
    studentProfile,
  });
};

// @desc    Get current logged-in user
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res) => {
  const user = await User.findById(req.user._id);

  let studentProfile = null;
  if (user.role === 'student') {
    studentProfile = await Student.findOne({ userId: user._id })
      .populate('parentId', 'name email phone')
      .select('-__v');
  }

  res.json({ success: true, user, studentProfile });
};

// @desc    Change password
// @route   PUT /api/auth/change-password
// @access  Private
const changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    return res.status(400).json({ message: 'Please provide current and new password' });
  }

  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.matchPassword(currentPassword))) {
    return res.status(401).json({ message: 'Current password is incorrect' });
  }

  user.password = newPassword;
  await user.save();

  res.json({ success: true, message: 'Password changed successfully' });
};

// @desc    Get notifications for current user
// @route   GET /api/auth/notifications
// @access  Private
const getNotifications = async (req, res) => {
  const user = await User.findById(req.user._id).select('notifications');
  res.json({ success: true, notifications: user.notifications.reverse() });
};

// @desc    Mark notification as read
// @route   PUT /api/auth/notifications/:notifId/read
// @access  Private
const markNotificationRead = async (req, res) => {
  await User.updateOne(
    { _id: req.user._id, 'notifications._id': req.params.notifId },
    { $set: { 'notifications.$.read': true } }
  );
  res.json({ success: true, message: 'Notification marked as read' });
};

// @desc    Mark all notifications as read
// @route   PUT /api/auth/notifications/read-all
// @access  Private
const markAllNotificationsRead = async (req, res) => {
  await User.updateOne(
    { _id: req.user._id },
    { $set: { 'notifications.$[].read': true } }
  );
  res.json({ success: true, message: 'All notifications marked as read' });
};

module.exports = {
  login,
  getMe,
  changePassword,
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead,
};
