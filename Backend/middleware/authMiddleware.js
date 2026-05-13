// middleware/authMiddleware.js
// Purpose: Verify JWT token and authenticate users

const jwt = require("jsonwebtoken");
require("dotenv").config();

// Middleware to verify if user is authenticated
const auth = async (req, res, next) => {
  try {
    // Get token from header, body, or cookies
    const token =
      req.header("Authorization")?.replace("Bearer ", "") ||
      req.body.token ||
      req.cookies?.token;

    // If no token found
    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Access denied. No token provided.",
      });
    }

    // Verify the token
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      // Add user info to request object
      req.user = decoded;
      next();
    } catch (error) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired token.",
      });
    }
  } catch (error) {
    console.error("Auth Middleware Error:", error);
    return res.status(500).json({
      success: false,
      message: "Authentication failed. Please try again.",
    });
  }
};

module.exports = auth;