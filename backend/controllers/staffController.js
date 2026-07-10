const Request = require('../models/Request');
const Student = require('../models/Student');
const { generateQRCode } = require('../utils/qrCodeUtil');
const { sendNotification } = require('../utils/notificationUtil');

// @desc    Get all requests awaiting staff approval (parent already approved)
// @route   GET /api/staff/requests
// @access  Private (staff)
const getPendingRequests = async (req, res) => {
  const { type, status = 'pending', page = 1, limit = 20 } = req.query;

  // Staff handles: leave (after parent approval) and permission (no parent needed)
  const filter = {
    type: { $in: ['leave', 'permission'] },
    'staffApproval.status': status === 'all' ? { $exists: true } : status,
  };

  // For leave, parent must have already approved
  if (type) {
    filter.type = type;
  }

  const requests = await Request.find(filter)
    .populate({
      path: 'studentId',
      populate: { path: 'userId', select: 'name email phone' },
    })
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit));

  const total = await Request.countDocuments(filter);

  res.json({ success: true, data: requests, total, page: Number(page), pages: Math.ceil(total / limit) });
};

// @desc    Get leave requests that have parent approval and await staff approval
// @route   GET /api/staff/requests/parent-approved
// @access  Private (staff)
const getParentApprovedLeaves = async (req, res) => {
  const requests = await Request.find({
    type: 'leave',
    'parentApproval.status': 'approved',
    'staffApproval.status': 'pending',
  })
    .populate({
      path: 'studentId',
      populate: { path: 'userId', select: 'name email phone' },
    })
    .sort({ createdAt: -1 });

  res.json({ success: true, data: requests });
};

// @desc    Approve a request
// @route   PUT /api/staff/requests/:id/approve
// @access  Private (staff)
const approveRequest = async (req, res) => {
  const request = await Request.findById(req.params.id).populate({
    path: 'studentId',
    populate: { path: 'userId', select: 'name email' },
  });

  if (!request) return res.status(404).json({ message: 'Request not found' });

  if (!['leave', 'permission'].includes(request.type)) {
    return res.status(400).json({ message: 'Staff can only approve leave and permission requests' });
  }

  // For leave, parent must approve first (or be not_required)
  if (request.type === 'leave' && !['approved', 'not_required'].includes(request.parentApproval.status)) {
    return res.status(400).json({ message: 'Leave request must be parent-approved before staff approval' });
  }

  if (request.staffApproval.status !== 'pending') {
    return res.status(400).json({ message: 'Request already processed by staff' });
  }

  request.staffApproval = {
    status: 'approved',
    approvedBy: req.user._id,
    approvedAt: new Date(),
    remarks: req.body.remarks || '',
  };
  request.finalStatus = 'staff_approved';

  // Generate QR code after full approval
  const qrData = JSON.stringify({
    requestId: request._id,
    studentId: request.studentId._id,
    type: request.type,
    approvedAt: new Date().toISOString(),
  });
  const qrCodeImage = await generateQRCode(qrData);
  request.qrCode = qrCodeImage;
  request.qrCodeData = qrData;

  await request.save();

  // Notify student
  await sendNotification(
    req.app.get('io'),
    request.studentId.userId._id,
    `Your ${request.type} request has been approved by staff. QR Code generated for gate verification.`,
    'success'
  );

  res.json({ success: true, message: 'Request approved', data: request });
};

// @desc    Reject a request
// @route   PUT /api/staff/requests/:id/reject
// @access  Private (staff)
const rejectRequest = async (req, res) => {
  const { reason } = req.body;
  if (!reason) return res.status(400).json({ message: 'Rejection reason is required' });

  const request = await Request.findById(req.params.id).populate({
    path: 'studentId',
    populate: { path: 'userId', select: 'name email' },
  });

  if (!request) return res.status(404).json({ message: 'Request not found' });

  if (!['leave', 'permission'].includes(request.type)) {
    return res.status(400).json({ message: 'Staff can only reject leave and permission requests' });
  }

  if (request.staffApproval.status !== 'pending') {
    return res.status(400).json({ message: 'Request already processed by staff' });
  }

  request.staffApproval = {
    status: 'rejected',
    approvedBy: req.user._id,
    approvedAt: new Date(),
    remarks: reason,
  };
  request.finalStatus = 'staff_rejected';

  await request.save();

  // Notify student
  await sendNotification(
    req.app.get('io'),
    request.studentId.userId._id,
    `Your ${request.type} request was rejected by staff. Reason: ${reason}`,
    'error'
  );

  res.json({ success: true, message: 'Request rejected', data: request });
};

// @desc    Get a student's full request history
// @route   GET /api/staff/students/:studentId/history
// @access  Private (staff)
const getStudentHistory = async (req, res) => {
  const student = await Student.findById(req.params.studentId).populate('userId', 'name email phone');
  if (!student) return res.status(404).json({ message: 'Student not found' });

  const requests = await Request.find({ studentId: req.params.studentId }).sort({ createdAt: -1 });
  res.json({ success: true, student, data: requests });
};

// @desc    Get all students list for staff
// @route   GET /api/staff/students
// @access  Private (staff)
const getAllStudents = async (req, res) => {
  const { type, department, page = 1, limit = 20 } = req.query;
  const filter = {};
  if (type) filter.type = type;
  if (department) filter.department = new RegExp(department, 'i');

  const students = await Student.find(filter)
    .populate('userId', 'name email phone isActive')
    .populate('parentId', 'name email phone')
    .skip((page - 1) * limit)
    .limit(Number(limit));

  const total = await Student.countDocuments(filter);
  res.json({ success: true, data: students, total, page: Number(page), pages: Math.ceil(total / limit) });
};

module.exports = {
  getPendingRequests,
  getParentApprovedLeaves,
  approveRequest,
  rejectRequest,
  getStudentHistory,
  getAllStudents,
};
