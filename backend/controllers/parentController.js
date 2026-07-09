const Request = require('../models/Request');
const Student = require('../models/Student');
const { generateQRCode } = require('../utils/qrCodeUtil');
const { sendNotification } = require('../utils/notificationUtil');

// Helper: get all students linked to this parent
const getLinkedStudents = async (parentId) => {
  return Student.find({ parentId }).populate('userId', 'name email phone');
};

// @desc    Get all children's profiles
// @route   GET /api/parent/children
// @access  Private (parent)
const getChildren = async (req, res) => {
  const students = await getLinkedStudents(req.user._id);
  res.json({ success: true, data: students });
};

// @desc    Get all pending requests for parent's children
// @route   GET /api/parent/requests
// @access  Private (parent)
const getPendingRequests = async (req, res) => {
  const students = await getLinkedStudents(req.user._id);
  const studentIds = students.map((s) => s._id);

  const { status = 'pending', type } = req.query;
  const filter = {
    studentId: { $in: studentIds },
    'parentApproval.status': status === 'all' ? { $exists: true } : status,
  };
  if (type) filter.type = type;

  const requests = await Request.find(filter)
    .populate({
      path: 'studentId',
      populate: { path: 'userId', select: 'name email phone' },
    })
    .sort({ createdAt: -1 });

  res.json({ success: true, data: requests });
};

// @desc    Approve a request
// @route   PUT /api/parent/requests/:id/approve
// @access  Private (parent)
const approveRequest = async (req, res) => {
  const students = await getLinkedStudents(req.user._id);
  const studentIds = students.map((s) => s._id.toString());

  const request = await Request.findById(req.params.id).populate({
    path: 'studentId',
    populate: { path: 'userId', select: 'name email' },
  });

  if (!request) return res.status(404).json({ message: 'Request not found' });
  if (!studentIds.includes(request.studentId._id.toString())) {
    return res.status(403).json({ message: 'This request does not belong to your child' });
  }
  if (request.parentApproval.status !== 'pending') {
    return res.status(400).json({ message: 'Request already processed by parent' });
  }

  request.parentApproval = {
    status: 'approved',
    approvedBy: req.user._id,
    approvedAt: new Date(),
    remarks: req.body.remarks || '',
  };

  // Determine next status
  if (request.type === 'outing') {
    // Outing: parent approval → security verify (no staff needed)
    request.finalStatus = 'parent_approved';

    // Generate QR code after parent approval for outings
    const qrData = JSON.stringify({
      requestId: request._id,
      studentId: request.studentId._id,
      type: request.type,
      approvedAt: new Date().toISOString(),
    });
    const qrCodeImage = await generateQRCode(qrData);
    request.qrCode = qrCodeImage;
    request.qrCodeData = qrData;

    // Notify student
    await sendNotification(
      req.app.get('io'),
      request.studentId.userId._id,
      `Your outing request has been approved by your parent. QR code generated!`,
      'success'
    );
  } else if (request.type === 'leave') {
    request.finalStatus = 'parent_approved';
    // Notify staff (no specific staff yet — broadcast via general channel handled in staffController)
    await sendNotification(
      req.app.get('io'),
      request.studentId.userId._id,
      `Your leave request has been approved by your parent. Awaiting staff approval.`,
      'info'
    );
  }

  await request.save();
  res.json({ success: true, message: 'Request approved', data: request });
};

// @desc    Reject a request
// @route   PUT /api/parent/requests/:id/reject
// @access  Private (parent)
const rejectRequest = async (req, res) => {
  const students = await getLinkedStudents(req.user._id);
  const studentIds = students.map((s) => s._id.toString());

  const request = await Request.findById(req.params.id).populate({
    path: 'studentId',
    populate: { path: 'userId', select: 'name email' },
  });

  if (!request) return res.status(404).json({ message: 'Request not found' });
  if (!studentIds.includes(request.studentId._id.toString())) {
    return res.status(403).json({ message: 'This request does not belong to your child' });
  }
  if (request.parentApproval.status !== 'pending') {
    return res.status(400).json({ message: 'Request already processed by parent' });
  }

  const { reason } = req.body;
  if (!reason) return res.status(400).json({ message: 'Rejection reason is required' });

  request.parentApproval = {
    status: 'rejected',
    approvedBy: req.user._id,
    approvedAt: new Date(),
    remarks: reason,
  };
  request.finalStatus = 'parent_rejected';

  await request.save();

  // Notify student
  await sendNotification(
    req.app.get('io'),
    request.studentId.userId._id,
    `Your ${request.type} request was rejected by your parent. Reason: ${reason}`,
    'error'
  );

  res.json({ success: true, message: 'Request rejected', data: request });
};

// @desc    Get history for a specific child
// @route   GET /api/parent/children/:studentId/history
// @access  Private (parent)
const getChildHistory = async (req, res) => {
  const students = await getLinkedStudents(req.user._id);
  const studentIds = students.map((s) => s._id.toString());

  if (!studentIds.includes(req.params.studentId)) {
    return res.status(403).json({ message: 'Student not linked to your account' });
  }

  const requests = await Request.find({ studentId: req.params.studentId })
    .sort({ createdAt: -1 });

  res.json({ success: true, data: requests });
};

module.exports = { getChildren, getPendingRequests, approveRequest, rejectRequest, getChildHistory };
