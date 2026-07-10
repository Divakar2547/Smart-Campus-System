const User = require('../models/User');
const Student = require('../models/Student');
const Request = require('../models/Request');
const GateLog = require('../models/GateLog');
const GuestEntry = require('../models/GuestEntry');
const Bus = require('../models/Bus');
const BusLog = require('../models/BusLog');

// ─── User Management ──────────────────────────────────────────────────────────

// @desc    Create a new user (any role)
// @route   POST /api/admin/users
// @access  Private (admin)
const createUser = async (req, res) => {
  const { name, email, password, role, phone } = req.body;

  if (!name || !email || !password || !role) {
    return res.status(400).json({ message: 'Name, email, password and role are required' });
  }

  const existing = await User.findOne({ email });
  if (existing) return res.status(400).json({ message: 'Email already in use' });

  const user = await User.create({ name, email, password, role, phone });
  res.status(201).json({ success: true, data: { _id: user._id, name, email, role, phone } });
};

// @desc    Create a student profile (after user is created)
// @route   POST /api/admin/students
// @access  Private (admin)
const createStudent = async (req, res) => {
  const { userId, registerNo, department, year, section, type, parentId, hostelRoom, bloodGroup, address } = req.body;

  if (!userId || !registerNo || !department || !year || !type) {
    return res.status(400).json({ message: 'userId, registerNo, department, year, and type are required' });
  }

  const user = await User.findById(userId);
  if (!user || user.role !== 'student') {
    return res.status(400).json({ message: 'User not found or not a student role' });
  }

  const existing = await Student.findOne({ registerNo });
  if (existing) return res.status(400).json({ message: 'Register number already exists' });

  // Enforce one-student-one-parent
  if (parentId) {
    const parentTaken = await Student.findOne({ parentId });
    if (parentTaken) {
      return res.status(400).json({
        message: `Parent is already linked to student ${parentTaken.registerNo}. Each parent account can only be linked to one student.`,
      });
    }
  }

  const student = await Student.create({
    userId, registerNo, department, year, section, type, parentId, hostelRoom, bloodGroup, address,
  });

  res.status(201).json({ success: true, data: student });
};

// @desc    Get all users with optional role filter
// @route   GET /api/admin/users
// @access  Private (admin)
const getAllUsers = async (req, res) => {
  const { role, page = 1, limit = 20, search } = req.query;
  const filter = {};
  if (role) filter.role = role;
  if (search) filter.$or = [
    { name: new RegExp(search, 'i') },
    { email: new RegExp(search, 'i') },
  ];

  const users = await User.find(filter)
    .select('-password')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit));

  const total = await User.countDocuments(filter);
  res.json({ success: true, data: users, total, page: Number(page), pages: Math.ceil(total / limit) });
};

// @desc    Get all students
// @route   GET /api/admin/students
// @access  Private (admin)
const getAllStudents = async (req, res) => {
  const { type, department, page = 1, limit = 20, search } = req.query;
  const filter = {};
  if (type) filter.type = type;
  if (department) filter.department = new RegExp(department, 'i');

  const students = await Student.find(filter)
    .populate('userId', 'name email phone isActive')
    .populate('parentId', 'name email phone')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit));

  const total = await Student.countDocuments(filter);
  res.json({ success: true, data: students, total, page: Number(page), pages: Math.ceil(total / limit) });
};

// @desc    Update user
// @route   PUT /api/admin/users/:id
// @access  Private (admin)
const updateUser = async (req, res) => {
  const { name, email, phone, isActive, role } = req.body;
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: 'User not found' });

  if (name) user.name = name;
  if (email) user.email = email;
  if (phone) user.phone = phone;
  if (isActive !== undefined) user.isActive = isActive;
  if (role) user.role = role;
  if (req.body.password) user.password = req.body.password;

  await user.save({ validateModifiedOnly: true });
  res.json({ success: true, data: user });
};

// @desc    Link student to parent
// @route   PUT /api/admin/students/:studentId/link-parent
// @access  Private (admin)
const linkParent = async (req, res) => {
  const { parentId } = req.body;
  if (!parentId) return res.status(400).json({ message: 'parentId is required' });

  const parent = await User.findById(parentId);
  if (!parent || parent.role !== 'parent') {
    return res.status(400).json({ message: 'User not found or not a parent' });
  }

  // Enforce one-student-one-parent: check if this parent is already linked to another student
  const alreadyLinked = await Student.findOne({
    parentId,
    _id: { $ne: req.params.studentId }, // exclude the current student
  });
  if (alreadyLinked) {
    return res.status(400).json({
      message: `Parent is already linked to student ${alreadyLinked.registerNo}. Each parent account can only be linked to one student.`,
    });
  }

  const student = await Student.findByIdAndUpdate(
    req.params.studentId,
    { parentId },
    { new: true }
  ).populate('userId', 'name email').populate('parentId', 'name email');

  if (!student) return res.status(404).json({ message: 'Student not found' });
  res.json({ success: true, data: student });
};

// @desc    Delete user
// @route   DELETE /api/admin/users/:id
// @access  Private (admin)
const deleteUser = async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: 'User not found' });

  await user.deleteOne();
  res.json({ success: true, message: 'User deleted successfully' });
};

// ─── Transport Management ─────────────────────────────────────────────────────

// @desc    Add a bus
// @route   POST /api/admin/buses
// @access  Private (admin)
const addBus = async (req, res) => {
  const { busNo, driverName, driverPhone, route, scheduledArrival, scheduledDeparture, stops, capacity } = req.body;

  if (!busNo || !driverName || !driverPhone || !route || !scheduledArrival || !scheduledDeparture) {
    return res.status(400).json({ message: 'All bus fields are required' });
  }

  const bus = await Bus.create({
    busNo, driverName, driverPhone, route, scheduledArrival, scheduledDeparture,
    stops: stops || [], capacity: capacity || 50, createdBy: req.user._id,
  });

  res.status(201).json({ success: true, data: bus });
};

// @desc    Update bus
// @route   PUT /api/admin/buses/:id
// @access  Private (admin)
const updateBus = async (req, res) => {
  const bus = await Bus.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!bus) return res.status(404).json({ message: 'Bus not found' });
  res.json({ success: true, data: bus });
};

// @desc    Delete bus
// @route   DELETE /api/admin/buses/:id
// @access  Private (admin)
const deleteBus = async (req, res) => {
  const bus = await Bus.findById(req.params.id);
  if (!bus) return res.status(404).json({ message: 'Bus not found' });
  await bus.deleteOne();
  res.json({ success: true, message: 'Bus deleted successfully' });
};

// @desc    Get all buses
// @route   GET /api/admin/buses
// @access  Private (admin)
const getAllBuses = async (req, res) => {
  const buses = await Bus.find().populate('createdBy', 'name');
  res.json({ success: true, data: buses });
};

// ─── Monitoring ───────────────────────────────────────────────────────────────

// @desc    Admin dashboard stats
// @route   GET /api/admin/dashboard
// @access  Private (admin)
const getDashboard = async (req, res) => {
  const [
    totalStudents,
    hostellers,
    dayScholars,
    activeLeaves,
    pendingRequests,
    studentsOutside,
    todayGuestEntries,
    recentRequests,
    overdueStudents,
  ] = await Promise.all([
    Student.countDocuments(),
    Student.countDocuments({ type: 'hosteller' }),
    Student.countDocuments({ type: 'dayScholar' }),
    Request.countDocuments({ type: 'leave', finalStatus: { $in: ['staff_approved', 'security_verified'] } }),
    Request.countDocuments({ finalStatus: 'pending' }),
    Student.countDocuments({ isCurrentlyOutside: true }),
    GuestEntry.countDocuments({
      entryTime: {
        $gte: new Date(new Date().setHours(0, 0, 0, 0)),
        $lte: new Date(new Date().setHours(23, 59, 59, 999)),
      },
    }),
    Request.find().sort({ createdAt: -1 }).limit(5)
      .populate({ path: 'studentId', populate: { path: 'userId', select: 'name' } }),
    GateLog.find({
      expectedReturnTime: { $lt: new Date() },
      inTime: { $exists: false },
    }).populate({ path: 'studentId', populate: { path: 'userId', select: 'name email phone' } }),
  ]);

  res.json({
    success: true,
    data: {
      totalStudents, hostellers, dayScholars,
      activeLeaves, pendingRequests, studentsOutside,
      todayGuestEntries, recentRequests, overdueStudents,
    },
  });
};

// @desc    Get all requests (admin view)
// @route   GET /api/admin/requests
// @access  Private (admin)
const getAllRequests = async (req, res) => {
  const { type, status, page = 1, limit = 20 } = req.query;
  const filter = {};
  if (type) filter.type = type;
  if (status) filter.finalStatus = status;

  const requests = await Request.find(filter)
    .populate({ path: 'studentId', populate: { path: 'userId', select: 'name email' } })
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit));

  const total = await Request.countDocuments(filter);
  res.json({ success: true, data: requests, total, page: Number(page), pages: Math.ceil(total / limit) });
};

// @desc    Get all gate logs (admin view)
// @route   GET /api/admin/gate-logs
// @access  Private (admin)
const getAllGateLogs = async (req, res) => {
  const { date, page = 1, limit = 20 } = req.query;
  const filter = {};
  if (date) {
    const start = new Date(date); start.setHours(0, 0, 0, 0);
    const end = new Date(date); end.setHours(23, 59, 59, 999);
    filter.outTime = { $gte: start, $lte: end };
  }

  const logs = await GateLog.find(filter)
    .populate({ path: 'studentId', populate: { path: 'userId', select: 'name email' } })
    .populate('requestId', 'type reason')
    .populate('verifiedBy', 'name')
    .sort({ outTime: -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit));

  const total = await GateLog.countDocuments(filter);
  res.json({ success: true, data: logs, total });
};

// @desc    Get all guest entries (admin view)
// @route   GET /api/admin/guest-entries
// @access  Private (admin)
const getAllGuestEntries = async (req, res) => {
  const { status, page = 1, limit = 20 } = req.query;
  const filter = {};
  if (status) filter.status = status;

  const entries = await GuestEntry.find(filter)
    .populate('loggedBy', 'name')
    .sort({ entryTime: -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit));

  const total = await GuestEntry.countDocuments(filter);
  res.json({ success: true, data: entries, total });
};

// @desc    Get audit logs
// @route   GET /api/admin/audit-logs
// @access  Private (admin)
const getAuditLogs = async (req, res) => {
  const { page = 1, limit = 20 } = req.query;
  const logs = await AuditLog.find()
    .populate('performedBy', 'name email role')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit));

  const total = await AuditLog.countDocuments();
  res.json({ success: true, data: logs, total });
};

// @desc    Get all bus logs (admin view)
// @route   GET /api/admin/bus-logs
// @access  Private (admin)
const getAllBusLogs = async (req, res) => {
  const { page = 1, limit = 20 } = req.query;
  const logs = await BusLog.find()
    .populate('busId', 'busNo route driverName')
    .populate('loggedBy', 'name')
    .sort({ logDate: -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit));

  const total = await BusLog.countDocuments();
  res.json({ success: true, data: logs, total });
};

module.exports = {
  createUser, createStudent, getAllUsers, getAllStudents,
  updateUser, linkParent, deleteUser,
  addBus, updateBus, deleteBus, getAllBuses,
  getDashboard, getAllRequests, getAllGateLogs, getAllGuestEntries,
  getAuditLogs, getAllBusLogs,
};
