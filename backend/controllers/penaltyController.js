const Penalty = require(
  "../models/Penalty"
);

// Get All Penalties

const getPenalties = async (
  req,
  res
) => {
  try {

    const penalties =
      await Penalty.find()
        .populate(
          "studentId",
          "-password"
        )
        .populate(
          "attendanceRecordId"
        )
        .populate(
          "revokedBy",
          "-password"
        );

    res.status(200).json({
      success: true,
      count:
        penalties.length,
      penalties,
    });

  } catch (error) {

    console.log(error);

    res.status(500).json({
      message:
        "Server Error",
    });
  }
};

// Revoke Penalty

const revokePenalty = async (
  req,
  res
) => {
  try {

    const { id } =
      req.params;

    const penalty =
      await Penalty.findById(id);

    if (!penalty) {
      return res.status(404).json({
        message:
          "Penalty not found",
      });
    }

    penalty.status =
      "revoked";

    penalty.revokedAt =
      new Date();

    await penalty.save();

    res.status(200).json({
      success: true,
      message:
        "Penalty revoked successfully",
      penalty,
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
  getPenalties,
  revokePenalty,
};