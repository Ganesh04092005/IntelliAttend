const mongoose = require("mongoose");

const attendanceSessionSchema =
  new mongoose.Schema(
    {
      subjectId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Subject",
        required: true,
      },

      teacherId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
      },

      sessionDate: {
        type: Date,
        default: Date.now,
      },

      // Full Class Timing

      sessionStartTime: {
        type: Date,
        required: true,
      },

      sessionEndTime: {
        type: Date,
        required: true,
      },

      // Attendance Window

      attendanceOpenTime: {
        type: Date,
        required: true,
      },

      attendanceCloseTime: {
        type: Date,
        required: true,
      },

      // Verification Window

      verificationStartTime: {
        type: Date,
      },

      verificationEndTime: {
        type: Date,
      },

      // QR Settings

      qrRotationSeconds: {
        type: Number,
        default: 60,
      },
      // QR Version 
      currentQrVersion: {
        type: Number,
        default: 1,
      },
      // QR Control

      isQrActive: {
        type: Boolean,
        default: true,
        },

      // Session State

      status: {
        type: String,
        enum: [
          "active",
          "verification",
          "completed",
        ],
        default: "active",
      },

      // Analytics

      totalStudents: {
        type: Number,
        default: 0,
      },

      totalScanned: {
        type: Number,
        default: 0,
      },

      totalVerified: {
        type: Number,
        default: 0,
      },

      totalPresent: {
        type: Number,
        default: 0,
      },

      totalAbsent: {
        type: Number,
        default: 0,
      },
    },
    {
      timestamps: true,
    }
  );

module.exports = mongoose.model(
  "AttendanceSession",
  attendanceSessionSchema
);