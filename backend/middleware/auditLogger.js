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
    if (res.statusCode >= 200 && res.statusCode < 300 && req.user) {
      try {
        await AuditLog.create({
          performedBy: req.user._id,
          action,
          targetModel,
          targetId: body?.data?._id || body?._id || req.params?.id || undefined,
          details: {
            method: req.method,
            url: req.originalUrl,
            body: req.body,
          },
          ipAddress: req.ip,
        });
      } catch (_) {
        // Audit log failure should never break the main flow
      }
    }
    return originalJson(body);
  };

  next();
};

module.exports = auditLog;
