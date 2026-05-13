// routes/courseRoutes.js
// FIX: Moved static routes (/instructor/my-courses, /enrolled/:courseId)
//      BEFORE the dynamic /:courseId route.
//      Express matches routes top-to-bottom. If /:courseId came first,
//      it would match "instructor" as a courseId and never reach the
//      /instructor/my-courses route.

const express = require("express");
const router = express.Router();
const {
  createCourse,
  getAllCourses,
  getCourseDetails,
  getInstructorCourses,
  updateCourse,
  publishCourse,
  deleteCourse,
  getFullCourseDetails,
} = require("../controllers/courseController");
const auth = require("../middleware/authMiddleware");
const { isInstructor, isStudent } = require("../middleware/roleMiddleware");

// Public routes — static paths first
router.get("/", getAllCourses);

// Instructor routes — must come before /:courseId
router.post("/create", auth, isInstructor, createCourse);
router.get("/instructor/my-courses", auth, isInstructor, getInstructorCourses); // FIX: moved up
router.put("/update/:courseId", auth, isInstructor, updateCourse);
router.put("/publish/:courseId", auth, isInstructor, publishCourse);
router.delete("/delete/:courseId", auth, isInstructor, deleteCourse);

// Student routes — static path before dynamic
router.get("/enrolled/:courseId", auth, isStudent, getFullCourseDetails); // FIX: moved up

// Dynamic route — must be LAST among GET routes
router.get("/:courseId", getCourseDetails);

module.exports = router;
