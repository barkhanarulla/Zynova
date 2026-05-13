// config/razorpay.js
// Purpose: Configure Razorpay for payment processing (Test Mode)

const Razorpay = require("razorpay");
require("dotenv").config();

// Create Razorpay instance with test keys
const razorpayInstance = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_SECRET,
});

module.exports = razorpayInstance;