const Section = require("../models/Section");

// Create Section

const createSection = async (req, res) => {
  try {
    const { departmentId, year, section } = req.body;

    const newSection = await Section.create({
      departmentId,
      year,
      section,
    });

    res.status(201).json({
      success: true,
      section: newSection,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Server Error",
    });
  }
};

// Get All Sections

const getSections = async (req, res) => {
  try {
    const sections = await Section.find()
      .populate("departmentId");

    res.status(200).json({
      success: true,
      sections,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Server Error",
    });
  }
};

module.exports = {
  createSection,
  getSections,
};