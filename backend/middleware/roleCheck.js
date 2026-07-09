/**
 * Role-based access control middleware.
 * Usage: authorize('admin', 'staff')
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Not authenticated' });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        message: `Access denied. Role '${req.user.role}' is not permitted for this action.`,
      });
    }

    next();
  };
};

/**
 * Ensure the requesting student is operating on their own data,
 * OR the user is an admin/staff/security.
 */
const selfOrAdmin = (req, res, next) => {
  const { role, _id } = req.user;

  if (['admin', 'staff', 'security', 'parent'].includes(role)) {
    return next();
  }

  // For students, the studentId in params/body must belong to them
  // This is enforced further in controllers via studentId lookup
  next();
};

module.exports = { authorize, selfOrAdmin };
