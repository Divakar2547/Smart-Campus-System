const Request = require('../models/Request');
const Student = require('../models/Student');
const GateLog = require('../models/GateLog');
const { generateQRCode } = require('../utils/qrCodeUtil');
const { sendNotification } = require('../utils/notificationUtil');

// Helper: get student profile for logged-in student
const getStudentProfile = async (userId) => {
  const student = await Student.findOne({ userId })
    .populate('userId', 'name email phone')
    .populate('parentId', 'name email phone');
  if (!student) throw Object.assign(new Error('Student profile not found'), { statusCode: 404 });
  return student;
};

// @desc    Get my student profile
// @route   GET /api/students/profile
// @access  Private (student)
const getProfile = async (req, res) => {
  const student = await getStudentProfile(req.user._id);
  res.json({ success: true, data: student });
};

// @desc    Apply for leave
// @route   POST /api/students/requests/leave
// @access  Private (student)
const applyLeave = async (req, res) => {
  const student = await getStudentProfile(req.user._id);
  const { reason, fromDate, toDate } = req.body;

  if (!reason || !fromDate || !toDate) {
    return res.status(400).json({ message: 'Reason, fromDate, and toDate are required' });
  }

  const request = await Request.create({
    studentId: student._id,
    type: 'leave',
    reason,
    fromDate: new Date(fromDate),
    toDate: new Date(toDate),
    attachmentUrl: req.file ? `/uploads/${req.file.filename}` : '',
    parentApproval: student.parentId ? { status: 'pending' } : { status: 'not_required' },
    staffApproval: { status: 'pending' },
    finalStatus: 'pending',
  });

  // Notify parent if linked
  if (student.parentId) {
    await sendNotification(
      req.app.get('io'),
      student.parentId._id || student.parentId,
      `${student.userId.name} has applied for leave from ${fromDate} to ${toDate}. Please review.`,
      'info'
    );
  }

  res.status(201).json({ success: true, data: request });
};

// @desc    Apply for outing (hostellers only)
// @route   POST /api/students/requests/outing
// @access  Private (student - hosteller)
const applyOuting = async (req, res) => {
  const student = await getStudentProfile(req.user._id);

  if (student.type !== 'hosteller') {
    return res.status(403).json({ message: 'Only hostellers can apply for outing' });
  }

  const { reason, outingDate, expectedReturnTime } = req.body;

  if (!reason || !outingDate || !expectedReturnTime) {
    return res.status(400).json({ message: 'Reason, outingDate, and expectedReturnTime are required' });
  }

  if (!student.parentId) {
    return res.status(400).json({ message: 'No parent linked. Contact admin to link a parent before applying for outing.' });
  }

  const request = await Request.create({
    studentId: student._id,
    type: 'outing',
    reason,
    outingDate: new Date(outingDate),
    expectedReturnTime: new Date(expectedReturnTime),
    parentApproval: { status: 'pending' },
    staffApproval: { status: 'not_required' },
    finalStatus: 'pending',
  });

  // Notify parent
  await sendNotification(
    req.app.get('io'),
    student.parentId._id || student.parentId,
    `${student.userId.name} has applied for outing on ${outingDate}. Please review.`,
    'info'
  );

  res.status(201).json({ success: true, data: request });
};

// @desc    Apply for permission (during college hours)
// @route   POST /api/students/requests/permission
// @access  Private (student)
const applyPermission = async (req, res) => {
  const student = await getStudentProfile(req.user._id);
  const { reason, outingDate, expectedReturnTime } = req.body;

  if (!reason || !outingDate || !expectedReturnTime) {
    return res.status(400).json({ message: 'Reason, outingDate, and expectedReturnTime are required' });
  }

  const request = await Request.create({
    studentId: student._id,
    type: 'permission',
    reason,
    outingDate: new Date(outingDate),
    expectedReturnTime: new Date(expectedReturnTime),
    parentApproval: { status: 'not_required' },
    staffApproval: { status: 'pending' },
    finalStatus: 'pending',
  });

  res.status(201).json({ success: true, data: request });
};

// @desc    Get my requests
// @route   GET /api/students/requests
// @access  Private (student)
const getMyRequests = async (req, res) => {
  const student = await Student.findOne({ userId: req.user._id });
  if (!student) return res.status(404).json({ message: 'Student profile not found' });

  const { type, status, page = 1, limit = 10 } = req.query;
  const filter = { studentId: student._id };
  if (type) filter.type = type;
  if (status) filter.finalStatus = status;

  const requests = await Request.find(filter)
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit));

  const total = await Request.countDocuments(filter);

  res.json({ success: true, data: requests, total, page: Number(page), pages: Math.ceil(total / limit) });
};

// @desc    Get single request with gate log
// @route   GET /api/students/requests/:id
// @access  Private (student)
const getRequestById = async (req, res) => {
  const student = await Student.findOne({ userId: req.user._id });
  const request = await Request.findOne({ _id: req.params.id, studentId: student._id });

  if (!request) return res.status(404).json({ message: 'Request not found' });

  const gateLog = await GateLog.findOne({ requestId: request._id })
    .populate('verifiedBy', 'name');

  res.json({ success: true, data: request, gateLog });
};

// @desc    Cancel a pending request
// @route   PUT /api/students/requests/:id/cancel
// @access  Private (student)
const cancelRequest = async (req, res) => {
  const student = await Student.findOne({ userId: req.user._id });
  const request = await Request.findOne({ _id: req.params.id, studentId: student._id });

  if (!request) return res.status(404).json({ message: 'Request not found' });

  if (!['pending'].includes(request.finalStatus)) {
    return res.status(400).json({ message: 'Only pending requests can be cancelled' });
  }

  request.finalStatus = 'cancelled';
  await request.save();

  res.json({ success: true, message: 'Request cancelled', data: request });
};

// @desc    Get gate log history
// @route   GET /api/students/gate-logs
// @access  Private (student)
const getGateLogs = async (req, res) => {
  const student = await Student.findOne({ userId: req.user._id });
  if (!student) return res.status(404).json({ message: 'Student profile not found' });

  const logs = await GateLog.find({ studentId: student._id })
    .populate('requestId', 'type reason finalStatus')
    .populate('verifiedBy', 'name')
    .sort({ outTime: -1 });

  res.json({ success: true, data: logs });
};

module.exports = {
  getProfile,
  applyLeave,
  applyOuting,
  applyPermission,
  getMyRequests,
  getRequestById,
  cancelRequest,
  getGateLogs,
};
