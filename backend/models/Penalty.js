const mongoose = require("mongoose");

const penaltySchema = new mongoose.Schema(
{
    studentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },

    attendanceRecordId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "AttendanceRecord",
        required: true,
    },

    reason: {
        type: String,
        default: "Proxy Attendance Detected",
    },

    startDate: {
        type: Date,
        default: Date.now,
    },

    endDate: {
        type: Date,
        required: true,
    },

    status: {
        type: String,
        enum: [
            "active",
            "revoked",
            "expired",
        ],
        default: "active",
    },

    revokedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
    },

    revokedAt: {
        type: Date,
    },
},
{
    timestamps: true,
}
);

module.exports = mongoose.model(
    "Penalty",
    penaltySchema
);