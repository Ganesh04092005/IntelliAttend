const express = require("express");

const router = express.Router();

const {
  startSession,
  getSessions,
  getActiveSession,
  endSession,
  getQrSession,
} = require(
  "../controllers/attendanceSessionController"
);

router.post("/start", startSession);

router.get("/", getSessions);

router.get("/active", getActiveSession);
router.post("/end/:id",  endSession);
router.get("/qr/:id", getQrSession);

module.exports = router;