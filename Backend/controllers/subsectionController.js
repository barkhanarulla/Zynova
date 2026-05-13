// controllers/subSectionController.js
// Purpose: Handle subsection (lecture/video) operations

const SubSection = require("../models/SubSection");
const Section = require("../models/Section");
const Course = require("../models/Course");
const { uploadToCloudinary } = require("../utils/fileUploader");

// ==================== CREATE SUBSECTION (Add Video) ====================
const createSubSection = async (req, res) => {
  try {
    const { title, description, sectionId, courseId } = req.body;

    // Validate
    if (!title || !sectionId) {
      return res.status(400).json({
        success: false,
        message: "Title and section ID are required",
      });
    }

    // Check if video file is uploaded
    if (!req.files || !req.files.video) {
      return res.status(400).json({
        success: false,
        message: "Video file is required",
      });
    }

    const video = req.files.video;

    // Upload video to Cloudinary
    const uploadResult = await uploadToCloudinary(video, "zynova/videos");

    // Create subsection
    const subSection = await SubSection.create({
      title,
      description,
      videoUrl: uploadResult.secure_url,
      timeDuration: uploadResult.duration || "0", // Cloudinary provides duration for videos
    });

    // Add subsection to section
    await Section.findByIdAndUpdate(sectionId, {
      $push: { subSection: subSection._id },
    });

    // Get updated course
    const course = await Course.findById(courseId).populate({
      path: "courseContent",
      populate: {
        path: "subSection",
      },
    });

    return res.status(201).json({
      success: true,
      message: "Lecture added successfully",
      course,
    });
  } catch (error) {
    console.error("Create SubSection Error:", error);
    return res.status(500).json({
      success: false,
      message: "Error adding lecture",
    });
  }
};

// ==================== UPDATE SUBSECTION ====================
const updateSubSection = async (req, res) => {
  try {
    const { subSectionId, title, description, courseId } = req.body;

    // Find subsection
    const subSection = await SubSection.findById(subSectionId);
    if (!subSection) {
      return res.status(404).json({
        success: false,
        message: "Lecture not found",
      });
    }

    // Update fields
    if (title) subSection.title = title;
    if (description) subSection.description = description;

    // Handle video update if new video is uploaded
    if (req.files && req.files.video) {
      const video = req.files.video;
      const uploadResult = await uploadToCloudinary(video, "zynova/videos");
      subSection.videoUrl = uploadResult.secure_url;
      subSection.timeDuration = uploadResult.duration || subSection.timeDuration;
    }

    await subSection.save();

    // Get updated course
    const course = await Course.findById(courseId).populate({
      path: "courseContent",
      populate: {
        path: "subSection",
      },
    });

    return res.status(200).json({
      success: true,
      message: "Lecture updated successfully",
      course,
    });
  } catch (error) {
    console.error("Update SubSection Error:", error);
    return res.status(500).json({
      success: false,
      message: "Error updating lecture",
    });
  }
};

// ==================== DELETE SUBSECTION ====================
const deleteSubSection = async (req, res) => {
  try {
    const { subSectionId, sectionId, courseId } = req.body;

    // Remove subsection from section
    await Section.findByIdAndUpdate(sectionId, {
      $pull: { subSection: subSectionId },
    });

    // Delete subsection
    await SubSection.findByIdAndDelete(subSectionId);

    // Get updated course
    const course = await Course.findById(courseId).populate({
      path: "courseContent",
      populate: {
        path: "subSection",
      },
    });

    return res.status(200).json({
      success: true,
      message: "Lecture deleted successfully",
      course,
    });
  } catch (error) {
    console.error("Delete SubSection Error:", error);
    return res.status(500).json({
      success: false,
      message: "Error deleting lecture",
    });
  }
};

module.exports = {
  createSubSection,
  updateSubSection,
  deleteSubSection,
};