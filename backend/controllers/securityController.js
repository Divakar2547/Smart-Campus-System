const Request = require('../models/Request');
const Student = require('../models/Student');
const GateLog = require('../models/GateLog');
const GuestEntry = require('../models/GuestEntry');
const Bus = require('../models/Bus');
const BusLog = require('../models/BusLog');
const { sendNotification } = require('../utils/notificationUtil');

// ─── Gate Verification ────────────────────────────────────────────────────────

// @desc    Get all approved requests ready for gate verification
// @route   GET /api/security/gate/pending
// @access  Private (security)
const getPendingGateVerifications = async (req, res) => {
  const requests = await Request.find({
    finalStatus: { $in: ['parent_approved', 'staff_approved'] },
    securityStatus: 'pending',
  })
    .populate({
      path: 'studentId',
      populate: { path: 'userId', select: 'name email phone' },
    })
    .sort({ createdAt: -1 });

  res.json({ success: true, data: requests });
};

// @desc    Verify student exit (mark OUT time)
// @route   PUT /api/security/gate/:requestId/verify-out
// @access  Private (security)
const verifyExit = async (req, res) => {
  const request = await Request.findById(req.params.requestId).populate({
    path: 'studentId',
    populate: { path: 'userId', select: 'name email' },
  });

  if (!request) return res.status(404).json({ message: 'Request not found' });

  if (!['parent_approved', 'staff_approved'].includes(request.finalStatus)) {
    return res.status(400).json({ message: 'Request is not approved for gate exit' });
  }

  if (request.securityStatus === 'verified_out') {
    return res.status(400).json({ message: 'Exit already recorded' });
  }

  const outTime = new Date();

  // Create or update gate log
  let gateLog = await GateLog.findOne({ requestId: request._id });
  if (gateLog) {
    gateLog.outTime = outTime;
    gateLog.verifiedBy = req.user._id;
    gateLog.expectedReturnTime = request.expectedReturnTime || request.toDate;
    await gateLog.save();
  } else {
    gateLog = await GateLog.create({
      studentId: request.studentId._id,
      requestId: request._id,
      verifiedBy: req.user._id,
      outTime,
      expectedReturnTime: request.expectedReturnTime || request.toDate,
    });
  }

  request.securityStatus = 'verified_out';
  request.finalStatus = 'security_verified';

  // Mark student as outside
  await Student.findByIdAndUpdate(request.studentId._id, {
    isCurrentlyOutside: true,
    activeRequestId: request._id,
  });

  await request.save();

  // Notify student and parent
  const student = request.studentId;
  await sendNotification(
    req.app.get('io'),
    student.userId._id,
    `Exit recorded at ${outTime.toLocaleTimeString()}. Safe travels!`,
    'info'
  );

  res.json({ success: true, message: 'Exit verified', data: { request, gateLog } });
};

// @desc    Verify student entry (mark IN time)
// @route   PUT /api/security/gate/:requestId/verify-in
// @access  Private (security)
const verifyEntry = async (req, res) => {
  const request = await Request.findById(req.params.requestId).populate({
    path: 'studentId',
    populate: { path: 'userId', select: 'name email' },
  });

  if (!request) return res.status(404).json({ message: 'Request not found' });

  if (request.securityStatus !== 'verified_out') {
    return res.status(400).json({ message: 'No exit record found for this request' });
  }

  const inTime = new Date();
  const gateLog = await GateLog.findOne({ requestId: request._id });
  if (!gateLog) return res.status(404).json({ message: 'Gate log not found' });

  gateLog.inTime = inTime;

  // Check if late
  if (gateLog.expectedReturnTime && inTime > new Date(gateLog.expectedReturnTime)) {
    gateLog.isLate = true;
  }

  await gateLog.save();

  request.securityStatus = 'verified_in';
  request.finalStatus = 'completed';
  await request.save();

  // Mark student as back
  await Student.findByIdAndUpdate(request.studentId._id, {
    isCurrentlyOutside: false,
    activeRequestId: null,
  });

  const student = request.studentId;
  await sendNotification(
    req.app.get('io'),
    student.userId._id,
    `Entry recorded at ${inTime.toLocaleTimeString()}. Welcome back!`,
    'success'
  );

  if (gateLog.isLate) {
    await sendNotification(
      req.app.get('io'),
      student.parentId,
      `${student.userId.name} returned late at ${inTime.toLocaleTimeString()}`,
      'warning'
    );
  }

  res.json({ success: true, message: 'Entry verified', data: { request, gateLog }, isLate: gateLog.isLate });
};

// @desc    Search student by register number (for get-inside lookup)
// @route   GET /api/security/gate/student-search?registerNo=XXX
// @access  Private (security)
const searchStudent = async (req, res) => {
  const { registerNo } = req.query;
  if (!registerNo) return res.status(400).json({ message: 'registerNo is required' });

  const student = await Student.findOne({ registerNo: registerNo.toUpperCase() })
    .populate('userId', 'name email phone')
    .populate('parentId', 'name email phone');

  if (!student) return res.status(404).json({ message: 'Student not found' });

  // Also return the active request if any
  const activeRequest = student.activeRequestId
    ? await Request.findById(student.activeRequestId)
    : null;

  res.json({ success: true, data: { student, activeRequest } });
};

// @desc    Mark student as entered (Get Inside) — logs entry without a request
// @route   POST /api/security/gate/student-inside
// @access  Private (security)
const markStudentInside = async (req, res) => {
  const { studentId, notes } = req.body;
  if (!studentId) return res.status(400).json({ message: 'studentId is required' });

  const student = await Student.findById(studentId)
    .populate('userId', 'name email phone');

  if (!student) return res.status(404).json({ message: 'Student not found' });

  if (!student.isCurrentlyOutside) {
    return res.status(400).json({ message: 'Student is already marked as inside campus' });
  }

  const inTime = new Date();

  // If student has an active request, complete the gate log for it
  if (student.activeRequestId) {
    const gateLog = await GateLog.findOne({ requestId: student.activeRequestId });
    if (gateLog && !gateLog.inTime) {
      gateLog.inTime = inTime;
      if (gateLog.expectedReturnTime && inTime > new Date(gateLog.expectedReturnTime)) {
        gateLog.isLate = true;
      }
      if (notes) gateLog.notes = notes;
      await gateLog.save();

      // Complete the request
      await Request.findByIdAndUpdate(student.activeRequestId, {
        securityStatus: 'verified_in',
        finalStatus: 'completed',
      });
    }
  } else {
    // No active request — create a standalone gate log for record-keeping
    await GateLog.create({
      studentId: student._id,
      requestId: student.activeRequestId || undefined,
      verifiedBy: req.user._id,
      inTime,
      notes: notes || 'Manual entry by security',
    });
  }

  // Mark student as inside
  await Student.findByIdAndUpdate(studentId, {
    isCurrentlyOutside: false,
    activeRequestId: null,
  });

  // Notify student
  await sendNotification(
    req.app.get('io'),
    student.userId._id,
    `Your entry to campus was recorded at ${inTime.toLocaleTimeString()} by security.`,
    'success'
  );

  res.json({
    success: true,
    message: `${student.userId.name} marked as inside campus`,
    data: { student, inTime },
  });
};
// @access  Private (security)
const scanQRCode = async (req, res) => {
  const { qrData, registerNo } = req.body;

  let request;
  if (qrData) {
    let parsed;
    try {
      parsed = JSON.parse(qrData);
    } catch {
      return res.status(400).json({ message: 'Invalid QR code data' });
    }
    request = await Request.findById(parsed.requestId).populate({
      path: 'studentId',
      populate: { path: 'userId', select: 'name email phone' },
    });
  } else if (registerNo) {
    const student = await Student.findOne({ registerNo: registerNo.toUpperCase() });
    if (!student) return res.status(404).json({ message: 'Student not found' });
    request = await Request.findOne({
      studentId: student._id,
      finalStatus: { $in: ['parent_approved', 'staff_approved', 'security_verified'] },
    })
      .populate({ path: 'studentId', populate: { path: 'userId', select: 'name email phone' } })
      .sort({ createdAt: -1 });
  }

  if (!request) return res.status(404).json({ message: 'No valid approved request found' });

  const gateLog = await GateLog.findOne({ requestId: request._id });
  res.json({ success: true, data: { request, gateLog } });
};

// @desc    Get students currently outside
// @route   GET /api/security/gate/outside
// @access  Private (security)
const getStudentsOutside = async (req, res) => {
  const students = await Student.find({ isCurrentlyOutside: true })
    .populate('userId', 'name email phone')
    .populate('activeRequestId');

  res.json({ success: true, data: students });
};

// @desc    Get all gate logs
// @route   GET /api/security/gate/logs
// @access  Private (security)
const getGateLogs = async (req, res) => {
  const { date, page = 1, limit = 20 } = req.query;
  const filter = {};

  if (date) {
    const start = new Date(date);
    start.setHours(0, 0, 0, 0);
    const end = new Date(date);
    end.setHours(23, 59, 59, 999);
    filter.outTime = { $gte: start, $lte: end };
  }

  const logs = await GateLog.find(filter)
    .populate({ path: 'studentId', populate: { path: 'userId', select: 'name email' } })
    .populate('requestId', 'type reason finalStatus')
    .populate('verifiedBy', 'name')
    .sort({ outTime: -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit));

  const total = await GateLog.countDocuments(filter);
  res.json({ success: true, data: logs, total });
};

// ─── Guest Entry ──────────────────────────────────────────────────────────────

// @desc    Add guest entry
// @route   POST /api/security/guests
// @access  Private (security)
const addGuestEntry = async (req, res) => {
  const { name, phone, address, vehicleNo, vehicleType, purpose, visitingPerson, department, entryTime } = req.body;

  if (!name || !phone || !address || !purpose) {
    return res.status(400).json({ message: 'Name, phone, address, and purpose are required' });
  }

  const entry = await GuestEntry.create({
    name, phone, address,
    vehicleNo: vehicleNo || '',
    vehicleType: vehicleType || 'none',
    purpose, visitingPerson, department,
    entryTime: entryTime ? new Date(entryTime) : new Date(),
    loggedBy: req.user._id,
  });

  res.status(201).json({ success: true, data: entry });
};

// @desc    Mark guest exit
// @route   PUT /api/security/guests/:id/exit
// @access  Private (security)
const markGuestExit = async (req, res) => {
  const entry = await GuestEntry.findById(req.params.id);
  if (!entry) return res.status(404).json({ message: 'Guest entry not found' });
  if (entry.status === 'exited') return res.status(400).json({ message: 'Guest already exited' });

  entry.exitTime = new Date();
  entry.status = 'exited';
  await entry.save();

  res.json({ success: true, message: 'Guest exit recorded', data: entry });
};

// @desc    Get all guest entries
// @route   GET /api/security/guests
// @access  Private (security)
const getGuestEntries = async (req, res) => {
  const { status, date, page = 1, limit = 20 } = req.query;
  const filter = {};
  if (status) filter.status = status;
  if (date) {
    const start = new Date(date);
    start.setHours(0, 0, 0, 0);
    const end = new Date(date);
    end.setHours(23, 59, 59, 999);
    filter.entryTime = { $gte: start, $lte: end };
  }

  const entries = await GuestEntry.find(filter)
    .populate('loggedBy', 'name')
    .sort({ entryTime: -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit));

  const total = await GuestEntry.countDocuments(filter);
  res.json({ success: true, data: entries, total });
};

// ─── Bus Tracking ─────────────────────────────────────────────────────────────

// @desc    Get all buses
// @route   GET /api/security/buses
// @access  Private (security)
const getBuses = async (req, res) => {
  const buses = await Bus.find({ isActive: true }).select('-createdBy -__v');
  res.json({ success: true, data: buses });
};

// @desc    Log bus arrival/departure
// @route   POST /api/security/buses/:busId/log
// @access  Private (security)
const logBusActivity = async (req, res) => {
  const bus = await Bus.findById(req.params.busId);
  if (!bus) return res.status(404).json({ message: 'Bus not found' });

  const { actualArrival, actualDeparture, passengerCount, notes, earlyDepartureReason } = req.body;

  // Helper: calculate delay in minutes from HH:MM scheduled time
  const calcDelay = (actualDate, scheduledHHMM) => {
    if (!actualDate || !scheduledHHMM) return 0;
    const actual = new Date(actualDate);
    const [h, m] = scheduledHHMM.split(':').map(Number);
    const scheduled = new Date(actual);
    scheduled.setHours(h, m, 0, 0);
    return Math.round((actual - scheduled) / 60000); // positive = late, negative = early
  };

  const arrivalDelay = calcDelay(actualArrival, bus.scheduledArrival);
  const departureDelay = calcDelay(actualDeparture, bus.scheduledDeparture);
  const isArrivalLate = arrivalDelay > 0;
  const isEarlyDeparture = departureDelay < 0;

  if (isEarlyDeparture && !earlyDepartureReason) {
    return res.status(400).json({ message: 'Reason is required when bus departs before scheduled time' });
  }

  // Check if a log already exists for today
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  let busLog = await BusLog.findOne({
    busId: req.params.busId,
    logDate: { $gte: today, $lt: tomorrow },
  });

  if (busLog) {
    if (actualArrival) { busLog.actualArrival = new Date(actualArrival); busLog.arrivalDelay = arrivalDelay; busLog.isArrivalLate = isArrivalLate; }
    if (actualDeparture) { busLog.actualDeparture = new Date(actualDeparture); busLog.departureDelay = departureDelay; busLog.isEarlyDeparture = isEarlyDeparture; }
    if (earlyDepartureReason) busLog.earlyDepartureReason = earlyDepartureReason;
    if (passengerCount !== undefined) busLog.passengerCount = passengerCount;
    if (notes) busLog.notes = notes;
    await busLog.save();
  } else {
    busLog = await BusLog.create({
      busId: req.params.busId,
      logDate: new Date(),
      actualArrival: actualArrival ? new Date(actualArrival) : undefined,
      actualDeparture: actualDeparture ? new Date(actualDeparture) : undefined,
      arrivalDelay, departureDelay,
      isArrivalLate, isEarlyDeparture,
      earlyDepartureReason: earlyDepartureReason || '',
      passengerCount: passengerCount || 0,
      notes,
      loggedBy: req.user._id,
    });
  }

  res.status(201).json({ success: true, data: busLog });
};

// @desc    Get bus logs
// @route   GET /api/security/buses/:busId/logs
// @access  Private (security)
const getBusLogs = async (req, res) => {
  const { page = 1, limit = 10 } = req.query;
  const logs = await BusLog.find({ busId: req.params.busId })
    .populate('loggedBy', 'name')
    .sort({ logDate: -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit));

  const total = await BusLog.countDocuments({ busId: req.params.busId });
  res.json({ success: true, data: logs, total });
};

module.exports = {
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
};
