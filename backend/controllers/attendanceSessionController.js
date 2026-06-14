const AttendanceSession = require(
  "../models/AttendanceSession"
);

// Start Attendance Session

const startSession = async (req, res) => {
  try {

    const {
      subjectId,
      teacherId,
      sessionStartTime,
      sessionEndTime,
    } = req.body;

    // Check Existing Active Session

    const existingSession =
      await AttendanceSession.findOne({
        subjectId,
        status: "active",
      });

    if (existingSession) {
      return res.status(400).json({
        message:
          "Active session already exists",
      });
    }

    const attendanceOpenTime =
      new Date(sessionStartTime);

    const attendanceCloseTime =
      new Date(
        attendanceOpenTime.getTime()
        + 5 * 60 * 1000
      );

    const verificationStartTime =
      new Date(
        new Date(sessionEndTime).getTime()
        - 10 * 60 * 1000
      );

    const verificationEndTime =
      new Date(sessionEndTime);

    const session =
      await AttendanceSession.create({

        subjectId,
        teacherId,

        sessionStartTime,
        sessionEndTime,

        attendanceOpenTime,
        attendanceCloseTime,

        verificationStartTime,
        verificationEndTime,

        qrRotationSeconds: 60,

        currentQrVersion: 1,

        isQrActive: true,

        status: "active",
      });

    res.status(201).json({
      success: true,
      session,
    });

  } catch (error) {

    console.log(error);

    res.status(500).json({
      message: "Server Error",
    });
  }
};

// Get Active Session

const getActiveSession = async (
  req,
  res
) => {
  try {

    const session =
      await AttendanceSession.findOne({
        status: "active",
        isQrActive: true,
      })
      .populate("subjectId")
      .populate(
        "teacherId",
        "-password"
      );

    if (!session) {
      return res.status(404).json({
        message:
          "No active session found",
      });
    }

    res.status(200).json({
      success: true,
      session,
    });

  } catch (error) {

    console.log(error);

    res.status(500).json({
      message:
        "Server Error",
    });
  }
};

// End Attendance Session

const endSession = async (
  req,
  res
) => {
  try {

    const { id } = req.params;

    const session =
      await AttendanceSession.findById(id);

    if (!session) {
      return res.status(404).json({
        message:
          "Session not found",
      });
    }

    session.isQrActive = false;

    session.status =
      "verification";

    await session.save();

    res.status(200).json({
      success: true,
      message:
        "Session ended successfully",
      session,
    });

  } catch (error) {

    console.log(error);

    res.status(500).json({
      message:
        "Server Error",
    });
  }
};

// Get All Sessions

const getSessions = async (
  req,
  res
) => {
  try {

    const sessions =
      await AttendanceSession.find()
        .populate("subjectId")
        .populate(
          "teacherId",
          "-password"
        );

    res.status(200).json({
      success: true,
      sessions,
    });

  } catch (error) {

    console.log(error);

    res.status(500).json({
      message:
        "Server Error",
    });
  }
};

// Dynamic QR Session

const getQrSession = async (
  req,
  res
) => {
  try {

    const { id } = req.params;

    const session =
      await AttendanceSession.findById(id);

    if (!session) {
      return res.status(404).json({
        message:
          "Session not found",
      });
    }

    // QR Active Check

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

    // Dynamic QR Version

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

    res.status(200).json({
      success: true,

      sessionId:
        session._id,

      qrVersion:
        currentQrVersion,

      payload: {
        sessionId:
          session._id,

        qrVersion:
          currentQrVersion,
      },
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
  startSession,
  getSessions,
  getActiveSession,
  endSession,
  getQrSession,
};