const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    registerNo: {
      type: String,
      required: [true, 'Register number is required'],
      unique: true,
      uppercase: true,
      trim: true,
    },
    department: {
      type: String,
      required: [true, 'Department is required'],
      trim: true,
    },
    year: {
      type: Number,
      enum: [1, 2, 3, 4],
      required: true,
    },
    section: {
      type: String,
      trim: true,
    },
    type: {
      type: String,
      enum: ['hosteller', 'dayScholar'],
      required: [true, 'Student type is required'],
    },
    parentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      unique: true,   // one parent account → one student only
      sparse: true,   // allow null (unlinked students don't conflict)
    },
    hostelRoom: {
      type: String,
      trim: true,
    },
    bloodGroup: {
      type: String,
      trim: true,
    },
    address: {
      type: String,
      trim: true,
    },
    // Track current outside status
    isCurrentlyOutside: {
      type: Boolean,
      default: false,
    },
    activeRequestId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Request',
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Student', studentSchema);
