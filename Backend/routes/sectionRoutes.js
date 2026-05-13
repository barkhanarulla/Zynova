// routes/sectionRoutes.js
// Purpose: Section management routes

const express = require("express");
const router = express.Router();
const {
  createSection,
  updateSection,
  deleteSection,
} = require("../controllers/sectionController");
const auth = require("../middleware/authMiddleware");
const { isInstructor } = require("../middleware/roleMiddleware");

// All routes require instructor role
router.post("/create", auth, isInstructor, createSection);
router.put("/update", auth, isInstructor, updateSection);
router.delete("/delete", auth, isInstructor, deleteSection);

module.exports = router;