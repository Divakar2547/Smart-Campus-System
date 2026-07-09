const mongoose = require('mongoose');

const gateLogSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true,
    },
    requestId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Request',
      required: true,
    },
    verifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    outTime: {
      type: Date,
    },
    inTime: {
      type: Date,
    },
    // Expected return for late-return alert
    expectedReturnTime: {
      type: Date,
    },
    isLate: {
      type: Boolean,
      default: false,
    },
    notes: {
      type: String,
      trim: true,
    },
  },
  { timestamps: true }
);

gateLogSchema.index({ studentId: 1 });
gateLogSchema.index({ outTime: -1 });

module.exports = mongoose.model('GateLog', gateLogSchema);
