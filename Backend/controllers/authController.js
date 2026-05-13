// controllers/authController.js
// FIX: signup now generates and returns a JWT token so the frontend can
//      immediately authenticate the user after registration.

const User = require("../models/User");
const Profile = require("../models/Profile");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
require("dotenv").config();

// ==================== SIGNUP ====================
const signup = async (req, res) => {
  try {
	const { firstName, lastName, email, password, confirmPassword, accountType } = req.body;

	if (!firstName || !lastName || !email || !password || !confirmPassword || !accountType) {
	  return res.status(400).json({ success: false, message: "All fields are required" });
	}

	if (password !== confirmPassword) {
	  return res.status(400).json({ success: false, message: "Passwords do not match" });
	}

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ success: false, message: "User already exists with this email" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const profileDetails = await Profile.create({
      gender: null,
      dateOfBirth: null,
      about: null,
      contactNumber: null,
    });

    const user = await User.create({
      firstName,
      lastName,
      email,
      password: hashedPassword,
      accountType,
      additionalDetails: profileDetails._id,
      image: `https://api.dicebear.com/5.x/initials/svg?seed=${firstName}%20${lastName}`,
    });

    // FIX: Generate a token on signup so the user is immediately logged in
    const payload = { id: user._id, email: user.email, accountType: user.accountType };
    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "24h" });

    user.password = undefined;

    return res.status(201).json({
      success: true,
      message: "User registered successfully",
      token,   // FIX: token is now included
      user,
    });
  } catch (error) {
    console.error("Signup Error:", error);
    return res.status(500).json({ success: false, message: "Error during signup. Please try again." });
  }
};

// ==================== LOGIN ====================
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: "Email and password are required" });
    }

    const user = await User.findOne({ email }).populate("additionalDetails");
    if (!user) {
      return res.status(401).json({ success: false, message: "Invalid email or password" });
    }

    if (!user.active) {
      return res.status(403).json({ success: false, message: "Your account has been deactivated" });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ success: false, message: "Invalid email or password" });
    }

    const payload = { id: user._id, email: user.email, accountType: user.accountType };
    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "24h" });

    user.password = undefined;

    return res.status(200).json({ success: true, message: "Login successful", token, user });
  } catch (error) {
    console.error("Login Error:", error);
    return res.status(500).json({ success: false, message: "Error during login. Please try again." });
  }
};

// ==================== GET CURRENT USER ====================
const getCurrentUser = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId)
      .populate("additionalDetails")
      .populate("courses")
      .populate("courseProgress");

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    user.password = undefined;

    return res.status(200).json({ success: true, user });
  } catch (error) {
    console.error("Get Current User Error:", error);
    return res.status(500).json({ success: false, message: "Error fetching user details" });
  }
};

// ==================== CHANGE PASSWORD ====================
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const userId = req.user.id;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, message: "All fields are required" });
    }

    const user = await User.findById(userId);
    const isCurrentPasswordValid = await bcrypt.compare(currentPassword, user.password);
    if (!isCurrentPasswordValid) {
      return res.status(401).json({ success: false, message: "Current password is incorrect" });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await User.findByIdAndUpdate(userId, { password: hashedPassword });

    return res.status(200).json({ success: true, message: "Password changed successfully" });
  } catch (error) {
    console.error("Change Password Error:", error);
    return res.status(500).json({ success: false, message: "Error changing password" });
  }
};

module.exports = { signup, login, getCurrentUser, changePassword };
