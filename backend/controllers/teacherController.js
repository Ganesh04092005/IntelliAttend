const User = require("../models/User");
const bcrypt = require("bcryptjs");

// Create Teacher

const createTeacher = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      employeeId,
      departmentId,
    } = req.body;

    const teacherExists = await User.findOne({
      email,
    });

    if (teacherExists) {
      return res.status(400).json({
        message: "Teacher already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(
      password,
      10
    );

    const teacher = await User.create({
      name,
      email,
      password: hashedPassword,
      employeeId,
      departmentId,
      role: "teacher",
    });

    res.status(201).json({
      success: true,
      teacher,
    });

  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Server Error",
    });
  }
};

// Get All Teachers

const getTeachers = async (req, res) => {
  try {
    const teachers = await User.find({
      role: "teacher",
    })
      .select("-password")
      .populate("departmentId");

    res.status(200).json({
      success: true,
      teachers,
    });

  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Server Error",
    });
  }
};

module.exports = {
  createTeacher,
  getTeachers,
};