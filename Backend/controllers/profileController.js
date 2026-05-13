// controllers/profileController.js
// Purpose: Handle user profile operations

const User = require("../models/User");
const Profile = require("../models/Profile");
const Course = require("../models/Course");
const CourseProgress = require("../models/CourseProgress");
const { uploadToCloudinary } = require("../utils/fileUploader");

// ==================== GET PROFILE ====================
const getProfile = async (req, res) => {
  try {
    const userId = req.user.id;

    // Find user and populate profile details
    const user = await User.findById(userId)
      .populate("additionalDetails")
      .select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    console.error("Get Profile Error:", error);
    return res.status(500).json({
      success: false,
      message: "Error fetching profile",
    });
  }
};

// ==================== UPDATE PROFILE ====================
const updateProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const { firstName, lastName, gender, dateOfBirth, about, contactNumber } = req.body;

    // Find user
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Update user fields
    if (firstName) user.firstName = firstName;
    if (lastName) user.lastName = lastName;
    await user.save();

    // Update profile (additional details)
    const profile = await Profile.findById(user.additionalDetails);
    if (profile) {
      if (gender !== undefined) profile.gender = gender;
      if (dateOfBirth !== undefined) profile.dateOfBirth = dateOfBirth;
      if (about !== undefined) profile.about = about;
      if (contactNumber !== undefined) profile.contactNumber = contactNumber;
      await profile.save();
    }

    // Get updated user with populated data
    const updatedUser = await User.findById(userId)
      .populate("additionalDetails")
      .select("-password");

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user: updatedUser,
    });
  } catch (error) {
    console.error("Update Profile Error:", error);
    return res.status(500).json({
      success: false,
      message: "Error updating profile",
    });
  }
};

// ==================== UPDATE PROFILE PICTURE ====================
const updateProfilePicture = async (req, res) => {
  try {
    const userId = req.user.id;

    // Check if file is uploaded
    if (!req.files || !req.files.image) {
      return res.status(400).json({
        success: false,
        message: "Please upload an image",
      });
    }

    const image = req.files.image;

    // Upload to Cloudinary
    const uploadResult = await uploadToCloudinary(
      image,
      "zynova/profile-pictures",
      80 // Quality
    );

    // Update user's image URL
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { image: uploadResult.secure_url },
      { new: true }
    )
      .populate("additionalDetails")
      .select("-password");

    return res.status(200).json({
      success: true,
      message: "Profile picture updated successfully",
      user: updatedUser,
    });
  } catch (error) {
    console.error("Update Profile Picture Error:", error);
    return res.status(500).json({
      success: false,
      message: "Error updating profile picture",
    });
  }
};

// ==================== GET ENROLLED COURSES (For Students) ====================
const getEnrolledCourses = async (req, res) => {
  try {
    const userId = req.user.id;

    // Find all courses where student is enrolled
    const enrolledCourses = await Course.find({ studentsEnrolled: userId })
      .populate("instructor", "firstName lastName")
      .populate({
        path: "courseContent",
        populate: {
          path: "subSection",
        },
      });

    // Get progress for each course
    const coursesWithProgress = await Promise.all(
      enrolledCourses.map(async (course) => {
        const progress = await CourseProgress.findOne({
          courseId: course._id,
          userId: userId,
        });

        // Calculate total lectures
        let totalLectures = 0;
        course.courseContent.forEach((section) => {
          totalLectures += section.subSection.length;
        });

        // Calculate progress percentage
        const completedLectures = progress ? progress.completedVideos.length : 0;
        const progressPercentage = totalLectures > 0 
          ? Math.round((completedLectures / totalLectures) * 100) 
          : 0;

        return {
          ...course.toObject(),
          totalLectures,
          completedLectures,
          progressPercentage,
        };
      })
    );

    return res.status(200).json({
      success: true,
      courses: coursesWithProgress,
    });
  } catch (error) {
    console.error("Get Enrolled Courses Error:", error);
    return res.status(500).json({
      success: false,
      message: "Error fetching enrolled courses",
    });
  }
};

// ==================== GET INSTRUCTOR DASHBOARD ====================
const getInstructorDashboard = async (req, res) => {
  try {
    const instructorId = req.user.id;

    // Get all courses by this instructor
    const courses = await Course.find({ instructor: instructorId })
      .populate("studentsEnrolled", "firstName lastName email")
      .populate("ratingAndReviews");

    // Calculate stats
    let totalStudents = 0;
    let totalRevenue = 0;

    const courseStats = courses.map((course) => {
      const students = course.studentsEnrolled.length;
      const revenue = course.price * students;
      totalStudents += students;
      totalRevenue += revenue;

      // Calculate average rating
      let avgRating = 0;
      if (course.ratingAndReviews.length > 0) {
        const sum = course.ratingAndReviews.reduce((acc, r) => acc + r.rating, 0);
        avgRating = (sum / course.ratingAndReviews.length).toFixed(1);
      }

      return {
        _id: course._id,
        courseName: course.courseName,
        price: course.price,
        students,
        revenue,
        avgRating,
        status: course.status,
      };
    });

    return res.status(200).json({
      success: true,
      courses: courseStats,
      totalCourses: courses.length,
      totalStudents,
      totalRevenue,
    });
  } catch (error) {
    console.error("Get Instructor Dashboard Error:", error);
    return res.status(500).json({
      success: false,
      message: "Error fetching instructor dashboard",
    });
  }
};

// ==================== DELETE ACCOUNT ====================
const deleteProfile = async (req, res) => {
  try {
    const userId = req.user.id;

    // Find user
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Delete user's profile (additionalDetails)
    if (user.additionalDetails) {
      await Profile.findByIdAndDelete(user.additionalDetails);
    }

    // Remove user from all enrolled courses
    await Course.updateMany(
      { studentsEnrolled: userId },
      { $pull: { studentsEnrolled: userId } }
    );

    // If user is instructor, delete their courses
    await Course.deleteMany({ instructor: userId });

    // Delete course progress records for this user
    await CourseProgress.deleteMany({ userId: userId });

    // Delete user
    await User.findByIdAndDelete(userId);

    return res.status(200).json({
      success: true,
      message: "Account deleted successfully",
    });
  } catch (error) {
    console.error("Delete Account Error:", error);
    return res.status(500).json({
      success: false,
      message: "Error deleting account",
    });
  }
};

module.exports = {
  getProfile,
  updateProfile,
  updateProfilePicture,
  getEnrolledCourses,
  getInstructorDashboard,
  deleteProfile,
};