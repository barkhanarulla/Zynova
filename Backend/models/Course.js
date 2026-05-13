// models/Course.js
// Purpose: Store course information created by instructors

const mongoose = require("mongoose");

const courseSchema = new mongoose.Schema(
  {
    // Course title
    courseName: {
      type: String,
      required: true,
      trim: true,
    },
    // Course description
    courseDescription: {
      type: String,
      required: true,
      trim: true,
    },
    // Instructor who created the course
    instructor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    // What students will learn
    whatYouWillLearn: {
      type: String,
      trim: true,
    },
    // Course content - array of sections
    courseContent: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Section",
      },
    ],
    // Course price in INR
    price: {
      type: Number,
      required: true,
    },
    // Course thumbnail image URL
    thumbnail: {
      type: String,
    },
    // Course category
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
    },
    // Tags for searching
    tag: [
      {
        type: String,
      },
    ],
    // Students enrolled in this course
    studentsEnrolled: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
    // Course requirements/prerequisites
    instructions: [
      {
        type: String,
      },
    ],
    // Course status
    status: {
      type: String,
      enum: ["Draft", "Published", "Pending", "Rejected"],
      default: "Draft",
    },
    // Admin approval status
    isApproved: {
      type: Boolean,
      default: false,
    },
    // Ratings and reviews
    ratingAndReviews: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "RatingAndReview",
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Course", courseSchema);