// controllers/sectionController.js
// Purpose: Handle course section operations

const Section = require("../models/Section");
const Course = require("../models/Course");
const SubSection = require("../models/SubSection");

// ==================== CREATE SECTION ====================
const createSection = async (req, res) => {
  try {
    const { sectionName, courseId } = req.body;

    // Validate
    if (!sectionName || !courseId) {
      return res.status(400).json({
        success: false,
        message: "Section name and course ID are required",
      });
    }

    // Check if course exists
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      });
    }

    // Check if instructor owns this course
    if (course.instructor.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "You can only add sections to your own courses",
      });
    }

    // Create section
    const section = await Section.create({ sectionName });

    // Add section to course
    const updatedCourse = await Course.findByIdAndUpdate(
      courseId,
      { $push: { courseContent: section._id } },
      { new: true }
    ).populate({
      path: "courseContent",
      populate: {
        path: "subSection",
      },
    });

    return res.status(201).json({
      success: true,
      message: "Section created successfully",
      course: updatedCourse,
    });
  } catch (error) {
    console.error("Create Section Error:", error);
    return res.status(500).json({
      success: false,
      message: "Error creating section",
    });
  }
};

// ==================== UPDATE SECTION ====================
const updateSection = async (req, res) => {
  try {
    const { sectionId, sectionName, courseId } = req.body;

    // Validate
    if (!sectionId || !sectionName) {
      return res.status(400).json({
        success: false,
        message: "Section ID and name are required",
      });
    }

    // Update section
    await Section.findByIdAndUpdate(sectionId, { sectionName });

    // Get updated course
    const course = await Course.findById(courseId).populate({
      path: "courseContent",
      populate: {
        path: "subSection",
      },
    });

    return res.status(200).json({
      success: true,
      message: "Section updated successfully",
      course,
    });
  } catch (error) {
    console.error("Update Section Error:", error);
    return res.status(500).json({
      success: false,
      message: "Error updating section",
    });
  }
};

// ==================== DELETE SECTION ====================
const deleteSection = async (req, res) => {
  try {
    const { sectionId, courseId } = req.body;

    // Find section
    const section = await Section.findById(sectionId);
    if (!section) {
      return res.status(404).json({
        success: false,
        message: "Section not found",
      });
    }

    // Delete all subsections in this section
    await SubSection.deleteMany({ _id: { $in: section.subSection } });

    // Delete section
    await Section.findByIdAndDelete(sectionId);

    // Remove section from course
    const course = await Course.findByIdAndUpdate(
      courseId,
      { $pull: { courseContent: sectionId } },
      { new: true }
    ).populate({
      path: "courseContent",
      populate: {
        path: "subSection",
      },
    });

    return res.status(200).json({
      success: true,
      message: "Section deleted successfully",
      course,
    });
  } catch (error) {
    console.error("Delete Section Error:", error);
    return res.status(500).json({
      success: false,
      message: "Error deleting section",
    });
  }
};

module.exports = {
  createSection,
  updateSection,
  deleteSection,
};