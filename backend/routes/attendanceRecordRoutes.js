const express = require("express");

const router = express.Router();

const {
  markAttendance,
  getAttendanceRecords,
  getVerificationCandidates,
  verifyAttendance,
} = require("../controllers/attendanceRecordController");

router.post("/mark", markAttendance);

router.get("/", getAttendanceRecords);

router.get("/verification/:sessionId", getVerificationCandidates);

router.post("/verify/:attendanceRecordId",verifyAttendance);

module.exports = router;