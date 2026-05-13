// controllers/courseController.js
// Purpose: Handle course CRUD operations

const Course = require("../models/Course");
const Category = require("../models/Category");
const User = require("../models/User");
const Section = require("../models/Section");
const SubSection = require("../models/SubSection");
const { uploadToCloudinary } = require("../utils/fileUploader");

// ==================== CREATE COURSE (Instructor only) ====================
const createCourse = async (req, res) => {
  try {
    const instructorId = req.user.id;
    const { courseName, courseDescription, whatYouWillLearn, price, tag, instructions, categoryId } = req.body;

    // Validate required fields
    if (!courseName || !courseDescription || !price || !categoryId) {
      return res.status(400).json({
        success: false,
        message: "Course name, description, price, and category are required",
      });
    }

    // Check if category exists
    const category = await Category.findById(categoryId);
    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    // Handle thumbnail upload
    let thumbnailUrl = "";
    if (req.files && req.files.thumbnail) {
      const thumbnail = req.files.thumbnail;
      const uploadResult = await uploadToCloudinary(thumbnail, "zynova/thumbnails");
      thumbnailUrl = uploadResult.secure_url;
    }

    // Parse tags and instructions (they come as strings from form data)
    const parsedTag = tag ? (typeof tag === 'string' ? JSON.parse(tag) : tag) : [];
    const parsedInstructions = instructions ? (typeof instructions === 'string' ? JSON.parse(instructions) : instructions) : [];

    // Create course
    const course = await Course.create({
      courseName,
      courseDescription,
      instructor: instructorId,
      whatYouWillLearn,
      price,
      tag: parsedTag,
      instructions: parsedInstructions,
      category: categoryId,
      thumbnail: thumbnailUrl,
      status: "Draft",
    });

    // Add course to instructor's courses array
    await User.findByIdAndUpdate(instructorId, {
      $push: { courses: course._id },
    });

    // Add course to category
    await Category.findByIdAndUpdate(categoryId, {
      $push: { courses: course._id },
    });

    return res.status(201).json({
      success: true,
      message: "Course created successfully",
      course,
    });
  } catch (error) {
    console.error("Create Course Error:", error);
    return res.status(500).json({
      success: false,
      message: "Error creating course",
    });
  }
};

// ==================== GET ALL COURSES (Published & Approved) ====================
const getAllCourses = async (req, res) => {
  try {
    const courses = await Course.find({ status: "Published", isApproved: true })
      .populate("instructor", "firstName lastName image")
      .populate("category", "name")
      .populate("ratingAndReviews")
      .select("courseName courseDescription price thumbnail studentsEnrolled ratingAndReviews");

    // Add average rating to each course
    const coursesWithRating = courses.map((course) => {
      let avgRating = 0;
      if (course.ratingAndReviews.length > 0) {
        const sum = course.ratingAndReviews.reduce((acc, r) => acc + r.rating, 0);
        avgRating = (sum / course.ratingAndReviews.length).toFixed(1);
      }
      return {
        ...course.toObject(),
        avgRating,
        totalStudents: course.studentsEnrolled.length,
      };
    });

    return res.status(200).json({
      success: true,
      courses: coursesWithRating,
    });
  } catch (error) {
    console.error("Get All Courses Error:", error);
    return res.status(500).json({
      success: false,
      message: "Error fetching courses",
    });
  }
};

// ==================== GET COURSE DETAILS ====================
const getCourseDetails = async (req, res) => {
  try {
    const { courseId } = req.params;

    const course = await Course.findById(courseId)
      .populate("instructor", "firstName lastName image")
      .populate("category", "name")
      .populate({
        path: "courseContent",
        populate: {
          path: "subSection",
        },
      })
      .populate({
        path: "ratingAndReviews",
        populate: {
          path: "user",
          select: "firstName lastName image",
        },
      });

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      });
    }

    // Calculate total duration and lectures
    let totalDuration = 0;
    let totalLectures = 0;
    course.courseContent.forEach((section) => {
      section.subSection.forEach((sub) => {
        totalDuration += parseFloat(sub.timeDuration) || 0;
        totalLectures += 1;
      });
    });

    // Calculate average rating
    let avgRating = 0;
    if (course.ratingAndReviews.length > 0) {
      const sum = course.ratingAndReviews.reduce((acc, r) => acc + r.rating, 0);
      avgRating = (sum / course.ratingAndReviews.length).toFixed(1);
    }

    return res.status(200).json({
      success: true,
      course: {
        ...course.toObject(),
        totalDuration,
        totalLectures,
        avgRating,
        totalStudents: course.studentsEnrolled.length,
      },
    });
  } catch (error) {
    console.error("Get Course Details Error:", error);
    return res.status(500).json({
      success: false,
      message: "Error fetching course details",
    });
  }
};

// ==================== GET INSTRUCTOR COURSES ====================
const getInstructorCourses = async (req, res) => {
  try {
    const instructorId = req.user.id;

    const courses = await Course.find({ instructor: instructorId })
      .populate({
        path: "courseContent",
        populate: {
          path: "subSection",
        },
      })
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      courses,
    });
  } catch (error) {
    console.error("Get Instructor Courses Error:", error);
    return res.status(500).json({
      success: false,
      message: "Error fetching instructor courses",
    });
  }
};

// ==================== UPDATE COURSE ====================
const updateCourse = async (req, res) => {
  try {
    const { courseId } = req.params;
    const updates = req.body;

    // Find the course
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
        message: "You can only update your own courses",
      });
    }

    // Handle thumbnail update
    if (req.files && req.files.thumbnail) {
      const thumbnail = req.files.thumbnail;
      const uploadResult = await uploadToCloudinary(thumbnail, "zynova/thumbnails");
      course.thumbnail = uploadResult.secure_url;
    }

    // Update fields
    if (updates.courseName) course.courseName = updates.courseName;
    if (updates.courseDescription) course.courseDescription = updates.courseDescription;
    if (updates.whatYouWillLearn) course.whatYouWillLearn = updates.whatYouWillLearn;
    if (updates.price) course.price = updates.price;
    if (updates.tag) course.tag = typeof updates.tag === 'string' ? JSON.parse(updates.tag) : updates.tag;
    if (updates.instructions) course.instructions = typeof updates.instructions === 'string' ? JSON.parse(updates.instructions) : updates.instructions;

    await course.save();

    // Return updated course with populated fields
    const updatedCourse = await Course.findById(courseId)
      .populate("instructor", "firstName lastName")
      .populate("category", "name")
      .populate({
        path: "courseContent",
        populate: {
          path: "subSection",
        },
      });

    return res.status(200).json({
      success: true,
      message: "Course updated successfully",
      course: updatedCourse,
    });
  } catch (error) {
    console.error("Update Course Error:", error);
    return res.status(500).json({
      success: false,
      message: "Error updating course",
    });
  }
};

// ==================== PUBLISH COURSE ====================
const publishCourse = async (req, res) => {
  try {
    const { courseId } = req.params;

    // Find course
    const course = await Course.findById(courseId).populate({
      path: "courseContent",
      populate: {
        path: "subSection",
      },
    });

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
        message: "You can only publish your own courses",
      });
    }

    // Check if course has content
    if (course.courseContent.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please add at least one section before publishing",
      });
    }

    // Check if sections have subsections
    const hasContent = course.courseContent.some(
      (section) => section.subSection.length > 0
    );
    if (!hasContent) {
      return res.status(400).json({
        success: false,
        message: "Please add at least one lecture before publishing",
      });
    }

    // Update status to Pending (waiting for admin approval)
    course.status = "Pending";
    await course.save();

    return res.status(200).json({
      success: true,
      message: "Course submitted for approval",
      course,
    });
  } catch (error) {
    console.error("Publish Course Error:", error);
    return res.status(500).json({
      success: false,
      message: "Error publishing course",
    });
  }
};

// ==================== DELETE COURSE ====================
const deleteCourse = async (req, res) => {
  try {
    const { courseId } = req.params;
    const instructorId = req.user.id;

    // Find course
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      });
    }

    // Check ownership
    if (course.instructor.toString() !== instructorId) {
      return res.status(403).json({
        success: false,
        message: "You can only delete your own courses",
      });
    }

    // Delete all subsections and sections
    for (const sectionId of course.courseContent) {
      const section = await Section.findById(sectionId);
      if (section) {
        await SubSection.deleteMany({ _id: { $in: section.subSection } });
        await Section.findByIdAndDelete(sectionId);
      }
    }

    // Remove course from instructor's courses
    await User.findByIdAndUpdate(instructorId, {
      $pull: { courses: courseId },
    });

    // Remove course from category
    await Category.findByIdAndUpdate(course.category, {
      $pull: { courses: courseId },
    });

    // Delete the course
    await Course.findByIdAndDelete(courseId);

    return res.status(200).json({
      success: true,
      message: "Course deleted successfully",
    });
  } catch (error) {
    console.error("Delete Course Error:", error);
    return res.status(500).json({
      success: false,
      message: "Error deleting course",
    });
  }
};

// ==================== GET FULL COURSE DETAILS (For enrolled students) ====================
const getFullCourseDetails = async (req, res) => {
  try {
    const { courseId } = req.params;
    const userId = req.user.id;

    // Find course with all details
    const course = await Course.findById(courseId)
      .populate("instructor", "firstName lastName image")
      .populate({
        path: "courseContent",
        populate: {
          path: "subSection",
        },
      });

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      });
    }

    // Check if user is enrolled
    if (!course.studentsEnrolled.includes(userId)) {
      return res.status(403).json({
        success: false,
        message: "You are not enrolled in this course",
      });
    }

    return res.status(200).json({
      success: true,
      course,
    });
  } catch (error) {
    console.error("Get Full Course Details Error:", error);
    return res.status(500).json({
      success: false,
      message: "Error fetching course details",
    });
  }
};

module.exports = {
  createCourse,
  getAllCourses,
  getCourseDetails,
  getInstructorCourses,
  updateCourse,
  publishCourse,
  deleteCourse,
  getFullCourseDetails,
};