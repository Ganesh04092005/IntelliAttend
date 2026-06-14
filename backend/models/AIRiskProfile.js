const mongoose =
require("mongoose");

const aiRiskProfileSchema =
new mongoose.Schema(
{
  studentId: {
    type:
      mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    unique: true,
  },

  totalAttendances: {
    type: Number,
    default: 0,
  },

  qrViolations: {
    type: Number,
    default: 0,
  },

  networkViolations: {
    type: Number,
    default: 0,
  },

  failedVerifications: {
    type: Number,
    default: 0,
  },

  proxyAttempts: {
    type: Number,
    default: 0,
  },

  cumulativeRiskScore: {
    type: Number,
    default: 0,
  },
},
{
  timestamps: true,
}
);

module.exports =
mongoose.model(
  "AIRiskProfile",
  aiRiskProfileSchema
);