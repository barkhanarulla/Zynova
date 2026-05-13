// controllers/progressController.js
// Purpose: Track student's course progress

const CourseProgress = require("../models/CourseProgress");
const Course = require("../models/Course");
const SubSection = require("../models/SubSection");

// ==================== MARK LECTURE AS COMPLETE ====================
const markLectureComplete = async (req, res) => {
  try {
    const { courseId, subSectionId } = req.body;
    const userId = req.user.id;

    if (!courseId || !subSectionId) {
      return res.status(400).json({
        success: false,
        message: "Course ID and Lecture ID are required",
      });
    }

    let courseProgress = await CourseProgress.findOne({
      courseId,
      userId,
    });

    if (!courseProgress) {
      courseProgress = await CourseProgress.create({
        courseId,
        userId,
        completedVideos: [],
      });
    }

    if (courseProgress.completedVideos.includes(subSectionId)) {
      return res.status(400).json({
        success: false,
        message: "Lecture already marked as complete",
      });
    }

    courseProgress.completedVideos.push(subSectionId);
    await courseProgress.save();

    const course = await Course.findById(courseId).populate({
      path: "courseContent",
      populate: { path: "subSection" },
    });

    let totalLectures = 0;
    course.courseContent.forEach((section) => {
      totalLectures += section.subSection.length;
    });

    const progressPercentage = Math.round(
      (courseProgress.completedVideos.length / totalLectures) * 100
    );

    return res.status(200).json({
      success: true,
      message: "Lecture marked as complete",
      completedVideos: courseProgress.completedVideos,
      progressPercentage,
    });
  } catch (error) {
    console.error("Mark Lecture Complete Error:", error);
    return res.status(500).json({
      success: false,
      message: "Error marking lecture as complete",
    });
  }
};

// ==================== GET COURSE PROGRESS ====================
const getCourseProgress = async (req, res) => {
  try {
    const { courseId } = req.params;
    const userId = req.user.id;

    const courseProgress = await CourseProgress.findOne({
      courseId,
      userId,
    });

    const course = await Course.findById(courseId).populate({
      path: "courseContent",
      populate: { path: "subSection" },
    });

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      });
    }

    let totalLectures = 0;
    course.courseContent.forEach((section) => {
      totalLectures += section.subSection.length;
    });

    const completedVideos = courseProgress ? courseProgress.completedVideos : [];
    const progressPercentage =
      totalLectures > 0
        ? Math.round((completedVideos.length / totalLectures) * 100)
        : 0;

    return res.status(200).json({
      success: true,
      completedVideos,
      totalLectures,
      progressPercentage,
    });
  } catch (error) {
    console.error("Get Course Progress Error:", error);
    return res.status(500).json({
      success: false,
      message: "Error fetching course progress",
    });
  }
};

// ==================== MARK LECTURE AS INCOMPLETE ====================
const markLectureIncomplete = async (req, res) => {
  try {
    const { courseId, subSectionId } = req.body;
    const userId = req.user.id;

    const courseProgress = await CourseProgress.findOne({
      courseId,
      userId,
    });

    if (!courseProgress) {
      return res.status(404).json({
        success: false,
        message: "Progress not found",
      });
    }

    courseProgress.completedVideos = courseProgress.completedVideos.filter(
      (id) => id.toString() !== subSectionId
    );

    await courseProgress.save();

    const course = await Course.findById(courseId).populate({
      path: "courseContent",
      populate: { path: "subSection" },
    });

    let totalLectures = 0;
    course.courseContent.forEach((section) => {
      totalLectures += section.subSection.length;
    });

    const progressPercentage = Math.round(
      (courseProgress.completedVideos.length / totalLectures) * 100
    );

    return res.status(200).json({
      success: true,
      message: "Lecture marked as incomplete",
      completedVideos: courseProgress.completedVideos,
      progressPercentage,
    });
  } catch (error) {
    console.error("Mark Lecture Incomplete Error:", error);
    return res.status(500).json({
      success: false,
      message: "Error marking lecture as incomplete",
    });
  }
};

// ==================== GET ALL PROGRESS (🔥 FIX ADDED) ====================
const getAllProgress = async (req, res) => {
  try {
    const userId = req.user.id;

    const progress = await CourseProgress.find({ userId })
      .populate("courseId", "courseName thumbnail");

    return res.status(200).json({
      success: true,
      data: progress,
    });
  } catch (error) {
    console.error("Get All Progress Error:", error);
    return res.status(500).json({
      success: false,
      message: "Error fetching all progress",
    });
  }
};

module.exports = {
  markLectureComplete,
  getCourseProgress,
  markLectureIncomplete,
  getAllProgress, // ✅ IMPORTANT FIX
};