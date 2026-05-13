// controllers/paymentController.js
// FIX: Removed the entire duplicate copy of this file that was embedded inside it.
// FIX: Fixed the truncated error message string in verifyPayment.

const razorpayInstance = require("../config/razorpay");
const Course = require("../models/Course");
const User = require("../models/User");
const CourseProgress = require("../models/CourseProgress");
const crypto = require("crypto");

// ==================== CREATE ORDER ====================
const createOrder = async (req, res) => {
  try {
    const { courseId } = req.body;
    const userId = req.user.id;

    if (!courseId) {
      return res.status(400).json({ success: false, message: "Course ID is required" });
    }

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ success: false, message: "Course not found" });
    }

    if (course.studentsEnrolled.includes(userId)) {
      return res.status(400).json({ success: false, message: "You are already enrolled in this course" });
    }

    const options = {
      amount: course.price * 100, // paise
      currency: "INR",
      receipt: `receipt_${Date.now()}`,
      notes: { courseId, userId },
    };

    const order = await razorpayInstance.orders.create(options);

    return res.status(200).json({
      success: true,
      message: "Order created successfully",
      order,
      courseName: course.courseName,
      thumbnail: course.thumbnail,
    });
  } catch (error) {
    console.error("Create Order Error:", error);
    return res.status(500).json({ success: false, message: "Error creating order" });
  }
};

// ==================== VERIFY PAYMENT ====================
const verifyPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, courseId } = req.body;
    const userId = req.user.id;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ success: false, message: "Payment details are missing" });
    }

    // Verify HMAC signature
    const body = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_SECRET)
      .update(body.toString())
      .digest("hex");

    if (expectedSignature !== razorpay_signature) {
      return res.status(400).json({ success: false, message: "Payment verification failed" });
    }

    await enrollStudent(courseId, userId);

    return res.status(200).json({ success: true, message: "Payment verified and enrollment successful" });
  } catch (error) {
    console.error("Verify Payment Error:", error);
    // FIX: The original file had the message string truncated ("Error\n// controllers/paymentController.js ...")
    return res.status(500).json({ success: false, message: "Error verifying payment" });
  }
};

// ==================== HELPER: ENROLL STUDENT ====================
const enrollStudent = async (courseId, userId) => {
  try {
    await Course.findByIdAndUpdate(courseId, {
      $push: { studentsEnrolled: userId },
    });

    const courseProgress = await CourseProgress.create({
      courseId,
      userId,
      completedVideos: [],
    });

    await User.findByIdAndUpdate(userId, {
      $push: { courseProgress: courseProgress._id },
    });

    return true;
  } catch (error) {
    console.error("Enroll Student Error:", error);
    throw error;
  }
};

// ==================== DIRECT ENROLLMENT (For Testing/Free Courses) ====================
const directEnroll = async (req, res) => {
  try {
    const { courseId } = req.body;
    const userId = req.user.id;

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ success: false, message: "Course not found" });
    }

    if (course.studentsEnrolled.includes(userId)) {
      return res.status(400).json({ success: false, message: "You are already enrolled in this course" });
    }

    await enrollStudent(courseId, userId);

    return res.status(200).json({ success: true, message: "Enrolled successfully" });
  } catch (error) {
    console.error("Direct Enroll Error:", error);
    return res.status(500).json({ success: false, message: "Error enrolling in course" });
  }
};

// ==================== GET RAZORPAY KEY ====================
const getRazorpayKey = async (req, res) => {
  try {
    return res.status(200).json({ success: true, key: process.env.RAZORPAY_KEY_ID });
  } catch (error) {
    console.error("Get Razorpay Key Error:", error);
    return res.status(500).json({ success: false, message: "Error fetching key" });
  }
};

module.exports = { createOrder, verifyPayment, directEnroll, getRazorpayKey };
