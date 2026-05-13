// routes/profileRoutes.js
// Purpose: Profile management routes

const express = require("express");
const router = express.Router();
const {
  getProfile,
  updateProfile,
  updateProfilePicture,
  getEnrolledCourses,
  getInstructorDashboard,
  deleteProfile,
} = require("../controllers/profileController");
const auth = require("../middleware/authMiddleware");
const { isStudent, isInstructor } = require("../middleware/roleMiddleware");

// All routes require authentication
router.get("/", auth, getProfile);
router.put("/update", auth, updateProfile);
router.put("/update-picture", auth, updateProfilePicture);
router.delete("/delete", auth, deleteProfile);

// Student specific
router.get("/enrolled-courses", auth, isStudent, getEnrolledCourses);

// Instructor specific
router.get("/instructor-dashboard", auth, isInstructor, getInstructorDashboard);

module.exports = router;