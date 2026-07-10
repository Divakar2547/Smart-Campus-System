const AuditLog = require('../models/AuditLog');

/**
 * Middleware factory to log actions to AuditLog collection.
 * Usage: auditLog('CREATE_REQUEST', 'Request')
 */
const auditLog = (action, targetModel) => async (req, res, next) => {
  // Capture original json method to intercept response
  const originalJson = res.json.bind(res);

  res.json = async (body) => {
    // Only log on success responses
    if (res.statusCode >= 200 && res.statusCode < 300) {
      // For login, user comes from response body; otherwise from req.user
      const userId = req.user?._id || body?.data?._id || body?.user?._id;
      if (userId) {
        try {
          await AuditLog.create({
            performedBy: userId,
            action,
            targetModel,
            targetId: body?.data?._id || body?._id || req.params?.id || undefined,
            details: { method: req.method, url: req.originalUrl },
            ipAddress: req.ip,
          });
        } catch (_) {}
      }
    }
    return originalJson(body);
  };

  next();
};

module.exports = auditLog;
