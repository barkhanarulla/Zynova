// routes/adminRoutes.js
// Purpose: Admin-specific routes

const express = require("express");
const router = express.Router();
const {
  getAllUsers,
  getAllCoursesAdmin,
  approveCourse,
  rejectCourse,
  toggleUserStatus,
  getDashboardStats,
  deleteUser,
} = require("../controllers/adminController");
const auth = require("../middleware/authMiddleware");
const { isAdmin } = require("../middleware/roleMiddleware");

// All routes require admin role
router.get("/dashboard", auth, isAdmin, getDashboardStats);
router.get("/users", auth, isAdmin, getAllUsers);
router.get("/courses", auth, isAdmin, getAllCoursesAdmin);
router.put("/course/approve/:courseId", auth, isAdmin, approveCourse);
router.put("/course/reject/:courseId", auth, isAdmin, rejectCourse);
router.put("/user/toggle-status/:userId", auth, isAdmin, toggleUserStatus);
router.delete("/user/delete/:userId", auth, isAdmin, deleteUser);

module.exports = router;