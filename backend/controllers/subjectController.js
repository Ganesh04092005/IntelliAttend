const Subject = require("../models/Subject");

// Create Subject

const createSubject = async (req, res) => {
  try {
    const {
      subjectName,
      subjectCode,
      teacherId,
      sectionId,
    } = req.body;

    const subject = await Subject.create({
      subjectName,
      subjectCode,
      teacherId,
      sectionId,
    });

    res.status(201).json({
      success: true,
      subject,
    });

  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Server Error",
    });
  }
};

// Get All Subjects

const getSubjects = async (req, res) => {
  try {
    const subjects = await Subject.find()
      .populate(
        "teacherId",
        "-password"
      )
      .populate({
        path: "sectionId",
        populate: {
          path: "departmentId",
        },
      });

    res.status(200).json({
      success: true,
      subjects,
    });

  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Server Error",
    });
  }
};

module.exports = {
  createSubject,
  getSubjects,
};