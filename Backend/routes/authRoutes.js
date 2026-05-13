// routes/authRoutes.js
// Purpose: Authentication routes

const express = require("express");
const router = express.Router();
const {
  signup,
  login,
  getCurrentUser,
  changePassword,
} = require("../controllers/authController");
const auth = require("../middleware/authMiddleware");

// Public routes
router.post("/signup", signup);
router.post("/login", login);

// Protected routes
router.get("/me", auth, getCurrentUser);
router.put("/change-password", auth, changePassword);

module.exports = router;