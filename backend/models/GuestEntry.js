const mongoose = require('mongoose');

const guestEntrySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Guest name is required'],
      trim: true,
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
    },
    address: {
      type: String,
      required: [true, 'Address is required'],
      trim: true,
    },
    vehicleNo: {
      type: String,
      trim: true,
      uppercase: true,
    },
    vehicleType: {
      type: String,
      enum: ['car', 'bike', 'auto', 'truck', 'van', 'other', 'none'],
      default: 'none',
    },
    purpose: {
      type: String,
      required: [true, 'Purpose of visit is required'],
      trim: true,
    },
    entryTime: {
      type: Date,
      default: Date.now,
    },
    exitTime: {
      type: Date,
    },
    loggedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    // Who they are visiting
    visitingPerson: {
      type: String,
      trim: true,
    },
    department: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: ['inside', 'exited'],
      default: 'inside',
    },
  },
  { timestamps: true }
);

guestEntrySchema.index({ entryTime: -1 });
guestEntrySchema.index({ status: 1 });

module.exports = mongoose.model('GuestEntry', guestEntrySchema);
