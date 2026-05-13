// routes/ratingRoutes.js
// Purpose: Rating and review routes

const express = require("express");
const router = express.Router();
const {
  createRating,
  getAverageRating,
  getCourseReviews,
  getAllReviews,
  updateRating,
  deleteRating,
} = require("../controllers/ratingController");
const auth = require("../middleware/authMiddleware");
const { isStudent } = require("../middleware/roleMiddleware");

// Public routes
router.get("/average/:courseId", getAverageRating);
router.get("/course/:courseId", getCourseReviews);
router.get("/", getAllReviews);

// Student routes
router.post("/create", auth, isStudent, createRating);
router.put("/update", auth, isStudent, updateRating);
router.delete("/delete/:ratingId", auth, isStudent, deleteRating);

module.exports = router;