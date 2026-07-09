const mongoose = require('mongoose');

const requestSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true,
    },
    type: {
      type: String,
      enum: ['leave', 'outing', 'permission'],
      required: [true, 'Request type is required'],
    },
    reason: {
      type: String,
      required: [true, 'Reason is required'],
      trim: true,
    },
    // For leave: from/to dates
    fromDate: {
      type: Date,
    },
    toDate: {
      type: Date,
    },
    // For outing/permission: specific date-time
    outingDate: {
      type: Date,
    },
    expectedReturnTime: {
      type: Date,
    },
    // File attachment (medical proof etc.)
    attachmentUrl: {
      type: String,
      default: '',
    },
    // Parent approval
    parentApproval: {
      status: {
        type: String,
        enum: ['pending', 'approved', 'rejected', 'not_required'],
        default: 'pending',
      },
      approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      approvedAt: Date,
      remarks: String,
    },
    // Staff approval
    staffApproval: {
      status: {
        type: String,
        enum: ['pending', 'approved', 'rejected', 'not_required'],
        default: 'pending',
      },
      approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      approvedAt: Date,
      remarks: String,
    },
    // Security verification
    securityStatus: {
      type: String,
      enum: ['pending', 'verified_out', 'verified_in', 'not_required'],
      default: 'pending',
    },
    // Overall request status
    finalStatus: {
      type: String,
      enum: [
        'pending',
        'parent_approved',
        'parent_rejected',
        'staff_approved',
        'staff_rejected',
        'security_verified',
        'completed',
        'cancelled',
        'overdue',
      ],
      default: 'pending',
    },
    // QR Code data (generated after full approval)
    qrCode: {
      type: String,
      default: '',
    },
    qrCodeData: {
      type: String,
      default: '',
    },
    // Late return alert sent
    lateAlertSent: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

// Index for efficient queries
requestSchema.index({ studentId: 1, finalStatus: 1 });
requestSchema.index({ type: 1, finalStatus: 1 });

module.exports = mongoose.model('Request', requestSchema);
