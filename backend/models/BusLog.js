const mongoose = require('mongoose');

const busLogSchema = new mongoose.Schema(
  {
    busId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Bus',
      required: true,
    },
    logDate: {
      type: Date,
      default: Date.now,
    },
    actualArrival: {
      type: Date,
    },
    actualDeparture: {
      type: Date,
    },
    // Delay in minutes (calculated)
    arrivalDelay: {
      type: Number,
      default: 0,
    },
    departureDelay: {
      type: Number,
      default: 0,
    },
    loggedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    notes: {
      type: String,
      trim: true,
    },
    passengerCount: {
      type: Number,
      default: 0,
    },
    isArrivalLate: {
      type: Boolean,
      default: false,
    },
    isEarlyDeparture: {
      type: Boolean,
      default: false,
    },
    earlyDepartureReason: {
      type: String,
      trim: true,
    },
  },
  { timestamps: true }
);

busLogSchema.index({ busId: 1, logDate: -1 });

module.exports = mongoose.model('BusLog', busLogSchema);
