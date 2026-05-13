// routes/categoryRoutes.js
// Purpose: Category management routes

const express = require("express");
const router = express.Router();
const {
  createCategory,
  getAllCategories,
  getCategoryPageDetails,
} = require("../controllers/categoryController");
const auth = require("../middleware/authMiddleware");
const { isAdmin } = require("../middleware/roleMiddleware");

// Public routes
router.get("/", getAllCategories);
router.get("/:categoryId", getCategoryPageDetails);

// Admin only
router.post("/create", auth, isAdmin, createCategory);

module.exports = router;