// models/RatingAndReview.js
// Purpose: Store ratings and reviews for courses

const mongoose = require("mongoose");

const ratingAndReviewSchema = new mongoose.Schema(
  {
    // User who gave the review
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    // Course being reviewed
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      required: true,
    },
    // Rating out of 5
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    // Written review
    review: {
      type: String,
      trim: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("RatingAndReview", ratingAndReviewSchema);