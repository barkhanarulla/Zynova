// models/User.js
// Purpose: Store user authentication and basic info

const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    // User's first name
    firstName: {
      type: String,
      required: true,
      trim: true,
    },
    // User's last name
    lastName: {
      type: String,
      required: true,
      trim: true,
    },
    // Unique email for login
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    // Hashed password (using bcrypt)
    password: {
      type: String,
      required: true,
    },
    // User role: Student, Instructor, or Admin
    accountType: {
      type: String,
      enum: ["Student", "Instructor", "Admin"],
      required: true,
    },
    // Profile picture URL (stored in Cloudinary)
    image: {
      type: String,
    },
    // Reference to additional profile details
    additionalDetails: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Profile",
    },
    // Courses created by instructor
    courses: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Course",
      },
    ],
    // Course progress for students
    courseProgress: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "CourseProgress",
      },
    ],
    // Token for password reset (optional feature)
    resetPasswordToken: {
      type: String,
    },
    resetPasswordExpires: {
      type: Date,
    },
    // Is account active?
    active: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true } // Adds createdAt and updatedAt automatically
);

module.exports = mongoose.model("User", userSchema);