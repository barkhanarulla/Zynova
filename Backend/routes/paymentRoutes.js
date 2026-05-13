// routes/paymentRoutes.js
// Purpose: Payment (Razorpay) routes

const express = require("express");
const router = express.Router();
const {
  createOrder,
  verifyPayment,
  directEnroll,
  getRazorpayKey,
} = require("../controllers/paymentController");
const auth = require("../middleware/authMiddleware");
const { isStudent } = require("../middleware/roleMiddleware");

// Get Razorpay key
router.get("/key", auth, getRazorpayKey);

// Student payment routes
router.post("/create-order", auth, isStudent, createOrder);
router.post("/verify", auth, isStudent, verifyPayment);

// Direct enrollment (for testing)
router.post("/enroll", auth, isStudent, directEnroll);

module.exports = router;