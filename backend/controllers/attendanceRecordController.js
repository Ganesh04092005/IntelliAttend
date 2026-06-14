const AttendanceRecord = require(
  "../models/AttendanceRecord"
);

const AttendanceSession = require(
  "../models/AttendanceSession"
);

const Penalty = require(
  "../models/Penalty"
);

const AIRiskProfile = require(
  "../models/AIRiskProfile"
);

// Mark Attendance

const markAttendance = async (
  req,
  res
) => {
  try {

    const {
      sessionId,
      studentId,
      deviceId,
      ipAddress,
      browserFingerprint,
      qrVersion,
    } = req.body;

    // Session Exists?

    const session =
      await AttendanceSession.findById(
        sessionId
      );

    if (!session) {
      return res.status(404).json({
        message:
          "Session not found",
      });
    }
    // Active Penalty Check

const activePenalty =
  await Penalty.findOne({
    studentId,
    status: "active",
    endDate: {
      $gte: new Date(),
    },
  });

if (activePenalty) {
  return res.status(403).json({
    success: false,
    message:
      "Attendance blocked due to active penalty.",
    penaltyEndDate:
      activePenalty.endDate,
  });
}

    // QR Active?

    if (!session.isQrActive) {
      return res.status(400).json({
        message:
          "Attendance closed",
      });
    }

    // Attendance Window Check

    const now = new Date();

    if (
      now < session.attendanceOpenTime ||
      now > session.attendanceCloseTime
    ) {
      return res.status(400).json({
        message:
          "Attendance window closed",
      });
    }

    // Student Already Marked?

    const existingRecord =
      await AttendanceRecord.findOne({
        sessionId,
        studentId,
      });

    if (existingRecord) {
      return res.status(400).json({
        message:
          "Attendance already marked",
      });
    }

    // Device Already Used?

    const deviceRecord =
      await AttendanceRecord.findOne({
        sessionId,
        deviceId,
      });

    if (
  deviceRecord &&
  deviceRecord.studentId.toString() !==
    studentId
) {

  // Update AI Profile

  let profile =
    await AIRiskProfile.findOne({
      studentId,
    });

  if (!profile) {
    profile =
      await AIRiskProfile.create({
        studentId,
      });
  }

  profile.proxyAttempts += 1;

  profile.cumulativeRiskScore +=
    100;

  await profile.save();

  return res.status(400).json({
    success: false,

    riskScore: 100,

    message:
      "Proxy attempt detected. Device already used by another student.",
  });
}

    // Save Attendance

    // AI Risk Scoring V1

let riskScore = 0;

let selectedForVerification =
  false;
  // Historical Risk Check

const existingProfile =
  await AIRiskProfile.findOne({
    studentId,
  });

if (
  existingProfile &&
  existingProfile.cumulativeRiskScore >= 100
) {

  selectedForVerification =
    true;

  riskScore += 25;
}

// Calculate Current QR Version

const secondsPassed =
  Math.floor(
    (
      now -
      session.attendanceOpenTime
    ) / 1000
  );

const currentQrVersion =
  Math.floor(
    secondsPassed /
    session.qrRotationSeconds
  ) + 1;

// Wrong QR Version?

if (
  qrVersion !== currentQrVersion
) {

  riskScore += 20;

  selectedForVerification =
    true;
}
// Campus Network Validation

if (
  !ipAddress.startsWith(
    "192.168."
  )
) {

  riskScore += 50;

  selectedForVerification =
    true;
}

// Save Attendance

const attendance =
  await AttendanceRecord.create({

    sessionId,
    studentId,

    deviceId,
    ipAddress,
    browserFingerprint,

    qrVersion,

    riskScore,

    selectedForVerification,

    verificationStatus:
      "pending",

    attendanceStatus:
      "temporary",
  });

  // Update AI Risk Profile

let profile =
  await AIRiskProfile.findOne({
    studentId,
  });

if (!profile) {

  profile =
    await AIRiskProfile.create({
      studentId,
    });
}

profile.totalAttendances += 1;

if (
  qrVersion !== currentQrVersion
) {
  profile.qrViolations += 1;
}

if (
  !ipAddress.startsWith(
    "192.168."
  )
) {
  profile.networkViolations += 1;
}

profile.cumulativeRiskScore +=
  riskScore;

await profile.save();

    res.status(201).json({
  success: true,

  riskScore,

  selectedForVerification,

  attendance,
});

  } catch (error) {

    console.log(error);

    res.status(500).json({
      message:
        "Server Error",
    });
  }
};

// Get All Attendance Records

const getAttendanceRecords =
  async (req, res) => {
    try {

      const records =
        await AttendanceRecord.find()
          .populate(
            "studentId",
            "-password"
          )
          .populate("sessionId");

      res.status(200).json({
        success: true,
        records,
      });

    } catch (error) {

      console.log(error);

      res.status(500).json({
        message:
          "Server Error",
      });
    }
};
// Get Verification Candidates

const getVerificationCandidates =
  async (req, res) => {
    try {

      const { sessionId } =
        req.params;

      const students =
        await AttendanceRecord.find({
          sessionId,

          selectedForVerification:
            true,
        })
          .populate(
            "studentId",
            "-password"
          );

      res.status(200).json({
        success: true,

        count:
          students.length,

        students,
      });

    } catch (error) {

      console.log(error);

      res.status(500).json({
        message:
          "Server Error",
      });
    }
};
// Verify Attendance

const verifyAttendance = async (
  req,
  res
) => {
  try {

    const { attendanceRecordId } =
      req.params;

    const { status } =
      req.body;

    const attendance =
      await AttendanceRecord.findById(
        attendanceRecordId
      );

    if (!attendance) {
      return res.status(404).json({
        message:
          "Attendance record not found",
      });
    }

    // VERIFIED

    if (status === "verified") {

      attendance.verificationStatus =
        "verified";

      attendance.attendanceStatus =
        "present";

      await attendance.save();

      return res.status(200).json({
        success: true,
        message:
          "Student verified successfully",
        attendance,
      });
    }

    // FAILED

    if (status === "failed") {

      attendance.verificationStatus =
        "failed";

      attendance.attendanceStatus =
        "absent";
        const profile =
  await AIRiskProfile.findOne({
    studentId:
      attendance.studentId,
  });

if (profile) {

  profile.failedVerifications += 1;

  profile.cumulativeRiskScore +=
    30;

  await profile.save();
}

      await attendance.save();

      // Check Existing Penalty

      let penalty =
        await Penalty.findOne({
          attendanceRecordId:
            attendance._id,
        });

      // Create Penalty Only If Not Exists

      if (!penalty) {

        const endDate =
          new Date();

        endDate.setDate(
          endDate.getDate() + 7
        );

        penalty =
          await Penalty.create({

            studentId:
              attendance.studentId,

            attendanceRecordId:
              attendance._id,

            reason:
              "Failed Attendance Verification",

            endDate,

            status:
              "active",
          });
      }

      return res.status(200).json({
        success: true,

        message:
          "Verification failed. Penalty applied.",

        attendance,

        penalty,
      });
    }

    return res.status(400).json({
      message:
        "Invalid status",
    });

  } catch (error) {

    console.log(error);

    res.status(500).json({
      message:
        "Server Error",
    });
  }
};

module.exports = {
  markAttendance,
  getAttendanceRecords,
  getVerificationCandidates,
  verifyAttendance,
};