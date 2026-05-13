// Backend/routes/progressRoutes.js
// FIX: Added GET /all route — StudentDashboard calls progressService.getAllProgress()
//      which needs a backend endpoint to return all progress for the logged-in user.

const express = require("express");
const router  = express.Router();
const {
  markLectureComplete,
  getCourseProgress,
  markLectureIncomplete,
  getAllProgress,          // FIX: new controller function
} = require("../controllers/progressController");
const auth            = require("../middleware/authMiddleware");
const { isStudent }   = require("../middleware/roleMiddleware");

// NOTE: static route /all must come BEFORE the dynamic /:courseId route
router.get("/all",              auth, isStudent, getAllProgress);       // FIX: new
router.post("/mark-complete",   auth, isStudent, markLectureComplete);
router.post("/mark-incomplete", auth, isStudent, markLectureIncomplete);
router.get("/:courseId",        auth, isStudent, getCourseProgress);

module.exports = router;
