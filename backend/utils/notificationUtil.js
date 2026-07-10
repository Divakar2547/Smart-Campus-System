const User = require('../models/User');
const { sendEmail } = require('./emailUtil');

/**
 * Push an in-app notification to a user and emit via Socket.io.
 * Also triggers an email notification (mock/real based on config).
 *
 * @param {object} io         - Socket.io server instance
 * @param {string} userId     - Target user's MongoDB _id
 * @param {string} message    - Notification message
 * @param {string} type       - 'info' | 'success' | 'warning' | 'error'
 */
const sendNotification = async (io, userId, message, type = 'info') => {
  if (!userId) return;

  try {
    const notif = { message, type, read: false, createdAt: new Date() };

    // Persist notification in user document
    const user = await User.findByIdAndUpdate(
      userId,
      { $push: { notifications: { $each: [notif], $position: 0, $slice: 50 } } },
      { new: true, select: 'email name notifications' }
    );

    if (!user) return;

    // Emit real-time notification via Socket.io room (userId as room name)
    if (io) {
      io.to(userId.toString()).emit('notification', {
        message,
        type,
        createdAt: notif.createdAt,
      });
    }

    // Send email notification (fire-and-forget)
    sendEmail({
      to: user.email,
      subject: `Smart Campus System Notification`,
      html: buildEmailBody(user.name, message, type),
    }).catch((err) => console.error('Email send failed (non-critical):', err.message));

  } catch (err) {
    // Notification failure must never break main flow
    console.error('Notification error (non-critical):', err.message);
  }
};

/**
 * Broadcast a notification to all users with a given role.
 */
const broadcastToRole = async (io, role, message, type = 'info') => {
  try {
    const users = await User.find({ role, isActive: true }).select('_id');
    await Promise.all(users.map((u) => sendNotification(io, u._id, message, type)));
  } catch (err) {
    console.error('Broadcast error (non-critical):', err.message);
  }
};

// Simple HTML email body builder
const buildEmailBody = (name, message, type) => {
  const colorMap = {
    info: '#3b82f6',
    success: '#22c55e',
    warning: '#f59e0b',
    error: '#ef4444',
  };
  const color = colorMap[type] || '#3b82f6';

  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background: #1e3a5f; padding: 20px; text-align: center;">
        <h1 style="color: white; margin: 0;">🎓 Smart Campus System</h1>
        <p style="color: #94a3b8; margin: 5px 0 0;">Smart Campus Access System</p>
      </div>
      <div style="padding: 30px; background: #f8fafc;">
        <p style="font-size: 16px; color: #334155;">Hi <strong>${name}</strong>,</p>
        <div style="background: white; border-left: 4px solid ${color};
                    padding: 16px 20px; border-radius: 4px; margin: 20px 0;">
          <p style="margin: 0; color: #1e293b; font-size: 15px;">${message}</p>
        </div>
        <p style="font-size: 13px; color: #94a3b8;">
          This is an automated message from Smart Campus System. Please do not reply.
        </p>
      </div>
      <div style="background: #e2e8f0; padding: 12px; text-align: center;">
        <p style="margin: 0; font-size: 12px; color: #64748b;">
          © ${new Date().getFullYear()} Smart Campus System. All rights reserved.
        </p>
      </div>
    </div>
  `;
};

module.exports = { sendNotification, broadcastToRole };
