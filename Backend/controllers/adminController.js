// controllers/adminController.js
// Purpose: Handle admin-specific operations

const User = require("../models/User");
const Course = require("../models/Course");
const Category = require("../models/Category");

// ==================== GET ALL USERS ====================
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find({})
      .populate("additionalDetails")
      .select("-password")
      .sort({ createdAt: -1 });

    // Get counts by role
    const students = users.filter((u) => u.accountType === "Student").length;
    const instructors = users.filter((u) => u.accountType === "Instructor").length;
    const admins = users.filter((u) => u.accountType === "Admin").length;

    return res.status(200).json({
      success: true,
      users,
      stats: {
        total: users.length,
        students,
        instructors,
        admins,
      },
    });
  } catch (error) {
    console.error("Get All Users Error:", error);
    return res.status(500).json({
      success: false,
      message: "Error fetching users",
    });
  }
};

// ==================== GET ALL COURSES (Admin View) ====================
const getAllCoursesAdmin = async (req, res) => {
  try {
    const courses = await Course.find({})
      .populate("instructor", "firstName lastName email")
      .populate("category", "name")
      .sort({ createdAt: -1 });

    // Get counts by status
    const published = courses.filter((c) => c.status === "Published").length;
    const pending = courses.filter((c) => c.status === "Pending").length;
    const draft = courses.filter((c) => c.status === "Draft").length;
    const rejected = courses.filter((c) => c.status === "Rejected").length;

    return res.status(200).json({
      success: true,
      courses,
      stats: {
        total: courses.length,
        published,
        pending,
        draft,
        rejected,
      },
    });
  } catch (error) {
    console.error("Get All Courses Admin Error:", error);
    return res.status(500).json({
      success: false,
      message: "Error fetching courses",
    });
  }
};

// ==================== APPROVE COURSE ====================
const approveCourse = async (req, res) => {
  try {
    const { courseId } = req.params;

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      });
    }

    // Approve and publish course
    course.isApproved = true;
    course.status = "Published";
    await course.save();

    return res.status(200).json({
      success: true,
      message: "Course approved and published successfully",
      course,
    });
  } catch (error) {
    console.error("Approve Course Error:", error);
    return res.status(500).json({
      success: false,
      message: "Error approving course",
    });
  }
};

// ==================== REJECT COURSE ====================
const rejectCourse = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { reason } = req.body;

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      });
    }

    // Reject course
    course.isApproved = false;
    course.status = "Rejected";
    await course.save();

    return res.status(200).json({
      success: true,
      message: "Course rejected",
      course,
    });
  } catch (error) {
    console.error("Reject Course Error:", error);
    return res.status(500).json({
      success: false,
      message: "Error rejecting course",
    });
  }
};

// ==================== TOGGLE USER STATUS (Activate/Deactivate) ====================
const toggleUserStatus = async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Toggle active status
    user.active = !user.active;
    await user.save();

    return res.status(200).json({
      success: true,
      message: `User ${user.active ? "activated" : "deactivated"} successfully`,
      user: {
        _id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        active: user.active,
      },
    });
  } catch (error) {
    console.error("Toggle User Status Error:", error);
    return res.status(500).json({
      success: false,
      message: "Error updating user status",
    });
  }
};

// ==================== GET ADMIN DASHBOARD STATS ====================
const getDashboardStats = async (req, res) => {
  try {
    // Count users
    const totalUsers = await User.countDocuments();
    const totalStudents = await User.countDocuments({ accountType: "Student" });
    const totalInstructors = await User.countDocuments({ accountType: "Instructor" });

    // Count courses
    const totalCourses = await Course.countDocuments();
    const publishedCourses = await Course.countDocuments({ status: "Published" });
    const pendingCourses = await Course.countDocuments({ status: "Pending" });

    // Count categories
    const totalCategories = await Category.countDocuments();

    // Calculate total revenue (sum of price * enrolled students for each course)
    const courses = await Course.find({ status: "Published" });
    const totalRevenue = courses.reduce((acc, course) => {
      return acc + course.price * course.studentsEnrolled.length;
    }, 0);

    // Get recent courses (pending approval)
    const recentPendingCourses = await Course.find({ status: "Pending" })
      .populate("instructor", "firstName lastName")
      .sort({ createdAt: -1 })
      .limit(5);

    // Get recent users
    const recentUsers = await User.find({})
      .select("firstName lastName email accountType createdAt")
      .sort({ createdAt: -1 })
      .limit(5);

    return res.status(200).json({
      success: true,
      stats: {
        totalUsers,
        totalStudents,
        totalInstructors,
        totalCourses,
        publishedCourses,
        pendingCourses,
        totalCategories,
        totalRevenue,
      },
      recentPendingCourses,
      recentUsers,
    });
  } catch (error) {
    console.error("Get Dashboard Stats Error:", error);
    return res.status(500).json({
      success: false,
      message: "Error fetching dashboard stats",
    });
  }
};

// ==================== DELETE USER (Admin only) ====================
const deleteUser = async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Don't allow deleting admins
    if (user.accountType === "Admin") {
      return res.status(403).json({
        success: false,
        message: "Cannot delete admin users",
      });
    }

    // Delete user
    await User.findByIdAndDelete(userId);

    return res.status(200).json({
      success: true,
      message: "User deleted successfully",
    });
  } catch (error) {
    console.error("Delete User Error:", error);
    return res.status(500).json({
      success: false,
      message: "Error deleting user",
    });
  }
};

module.exports = {
  getAllUsers,
  getAllCoursesAdmin,
  approveCourse,
  rejectCourse,
  toggleUserStatus,
  getDashboardStats,
  deleteUser,
};