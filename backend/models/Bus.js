const mongoose = require('mongoose');

const busSchema = new mongoose.Schema(
  {
    busNo: {
      type: String,
      required: [true, 'Bus number is required'],
      unique: true,
      uppercase: true,
      trim: true,
    },
    driverName: {
      type: String,
      required: [true, 'Driver name is required'],
      trim: true,
    },
    driverPhone: {
      type: String,
      required: [true, 'Driver phone is required'],
      trim: true,
    },
    route: {
      type: String,
      required: [true, 'Route is required'],
      trim: true,
    },
    stops: [
      {
        stopName: String,
        stopOrder: Number,
      },
    ],
    capacity: {
      type: Number,
      default: 50,
    },
    scheduledArrival: {
      type: String, // "HH:MM" format
      required: [true, 'Scheduled arrival time is required'],
    },
    scheduledDeparture: {
      type: String, // "HH:MM" format
      required: [true, 'Scheduled departure time is required'],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Bus', busSchema);
