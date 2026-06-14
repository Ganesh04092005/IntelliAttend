const mongoose = require("mongoose");

const attendanceRecordSchema =
  new mongoose.Schema(
    {
      sessionId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "AttendanceSession",
        required: true,
      },

      studentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
      },

      scanTime: {
        type: Date,
        default: Date.now,
      },

      deviceId: {
        type: String,
        default: "",
      },

      ipAddress: {
        type: String,
        default: "",
      },
     browserFingerprint: {
        type: String,
        default: "",
      },

      qrVersion: {
        type: Number,
        default: 1,
      },

      riskScore: {
        type: Number,
        default: 0,
      },

      selectedForVerification: {
        type: Boolean,
        default: false,
      },

      verificationStatus: {
        type: String,
        enum: [
          "pending",
          "verified",
          "failed",
        ],
        default: "pending",
      },

      attendanceStatus: {
        type: String,
        enum: [
          "temporary",
          "present",
          "absent",
        ],
        default: "temporary",
      },
    },
    {
      timestamps: true,
    }
  );

module.exports = mongoose.model(
  "AttendanceRecord",
  attendanceRecordSchema
);