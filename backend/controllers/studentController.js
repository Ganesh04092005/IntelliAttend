const User = require("../models/User");
const bcrypt = require("bcryptjs");

// Create Student

const createStudent = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      rollNumber,
      sectionId,
    } = req.body;

const emailExists = await User.findOne({
  email,
});

const rollNumberExists = await User.findOne({
  rollNumber,
});

if (emailExists && rollNumberExists) {
  return res.status(400).json({
    message:
      "Student already exists",
  });
}

if (emailExists) {
  return res.status(400).json({
    message:
      "Email already exists",
  });
}

if (rollNumberExists) {
  return res.status(400).json({
    message:
      "Roll Number already exists",
  });
}

    const hashedPassword =
      await bcrypt.hash(password, 10);

    const student = await User.create({
      name,
      email,
      password: hashedPassword,
      rollNumber,
      sectionId,
      role: "student",
    });

    res.status(201).json({
      success: true,
      student,
    });

  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Server Error",
    });
  }
};

// Get All Students

const getStudents = async (req, res) => {
  try {
    const students = await User.find({
      role: "student",
    })
      .select("-password")
      .populate({
        path: "sectionId",
        populate: {
          path: "departmentId",
        },
      });

    res.status(200).json({
      success: true,
      students,
    });

  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Server Error",
    });
  }
};

module.exports = {
  createStudent,
  getStudents,
};