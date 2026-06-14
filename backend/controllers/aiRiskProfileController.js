const AIRiskProfile = require(
  "../models/AIRiskProfile"
);

const getRiskProfile = async (
  req,
  res
) => {
  try {

    const { studentId } =
      req.params;

    const profile =
      await AIRiskProfile.findOne({
        studentId,
      }).populate(
        "studentId",
        "-password"
      );

    if (!profile) {
      return res.status(404).json({
        message:
          "Risk profile not found",
      });
    }

    res.status(200).json({
      success: true,
      profile,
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
  getRiskProfile,
};