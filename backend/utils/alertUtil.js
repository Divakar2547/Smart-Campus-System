const GateLog = require('../models/GateLog');
const Student = require('../models/Student');
const Request = require('../models/Request');
const { sendNotification } = require('./notificationUtil');
const { sendSMS } = require('./emailUtil');

/**
 * Check for students who are outside past their expected return time.
 * Called periodically (e.g., every 15 minutes via setInterval in server).
 *
 * @param {object} io - Socket.io server instance
 */
const checkLateReturns = async (io) => {
  try {
    const now = new Date();

    // Find gate logs where expected return is past, student hasn't returned,
    // and alert hasn't been sent yet
    const lateLogs = await GateLog.find({
      inTime: { $exists: false },
      expectedReturnTime: { $lt: now },
    })
      .populate({
        path: 'studentId',
        populate: { path: 'userId', select: 'name email phone' },
      })
      .populate('requestId', 'type lateAlertSent');

    for (const log of lateLogs) {
      const request = log.requestId;
      if (!request || request.lateAlertSent) continue;

      const student = log.studentId;
      const parentId = student.parentId;
      const minutesLate = Math.round((now - new Date(log.expectedReturnTime)) / 60000);

      // Notify student
      await sendNotification(
        io,
        student.userId._id,
        `⚠️ You are ${minutesLate} minutes overdue. Please return to campus immediately.`,
        'error'
      );

      // Notify parent
      if (parentId) {
        await sendNotification(
          io,
          parentId,
          `⚠️ Alert: ${student.userId.name} (${student.registerNo}) is ${minutesLate} minutes overdue and has not returned to campus.`,
          'error'
        );

        // SMS alert to parent
        if (student.userId.phone) {
          await sendSMS(
            student.userId.phone,
            `Smart Campus System Alert: ${student.userId.name} is ${minutesLate} min overdue. Expected return: ${new Date(log.expectedReturnTime).toLocaleTimeString()}`
          );
        }
      }

      // Mark alert sent
      await Request.findByIdAndUpdate(request._id, { lateAlertSent: true, finalStatus: 'overdue' });

      // Update gate log
      log.isLate = true;
      await log.save();

      console.log(`⚠️  Late return alert sent for student: ${student.userId.name}`);
    }
  } catch (err) {
    console.error('Late return check error:', err.message);
  }
};

/**
 * Start the periodic late-return alert job.
 * @param {object} io - Socket.io server instance
 * @param {number} intervalMs - Check interval in ms (default: 15 minutes)
 */
const startLateReturnMonitor = (io, intervalMs = 15 * 60 * 1000) => {
  console.log(`🕐 Late return monitor started (interval: ${intervalMs / 60000} min)`);
  // Run immediately, then on interval
  checkLateReturns(io);
  return setInterval(() => checkLateReturns(io), intervalMs);
};

module.exports = { checkLateReturns, startLateReturnMonitor };
