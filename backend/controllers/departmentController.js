const Department = require("../models/Department");

// Create Department

const createDepartment = async (req, res) => {
  try {
    const { name, code } = req.body;

    const department = await Department.create({
      name,
      code,
    });

    res.status(201).json({
      success: true,
      department,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Server Error",
    });
  }
};

// Get All Departments

const getDepartments = async (req, res) => {
  try {
    const departments = await Department.find();

    res.status(200).json({
      success: true,
      departments,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Server Error",
    });
  }
};

module.exports = {
  createDepartment,
  getDepartments,
};