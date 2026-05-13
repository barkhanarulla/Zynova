// routes/subSectionRoutes.js
// Purpose: SubSection (lecture/video) management routes

const express = require("express");
const router = express.Router();
const {
  createSubSection,
  updateSubSection,
  deleteSubSection,
} = require("../controllers/subSectionController");
const auth = require("../middleware/authMiddleware");
const { isInstructor } = require("../middleware/roleMiddleware");

// All routes require instructor role
router.post("/create", auth, isInstructor, createSubSection);
router.put("/update", auth, isInstructor, updateSubSection);
router.delete("/delete", auth, isInstructor, deleteSubSection);

module.exports = router;