// controllers/ratingController.js
// Purpose: Handle course ratings and reviews

const RatingAndReview = require("../models/RatingAndReview");
const Course = require("../models/Course");

// ==================== CREATE RATING ====================
const createRating = async (req, res) => {
  try {
    const { courseId, rating, review } = req.body;
    const userId = req.user.id;

    // Validate
    if (!courseId || !rating) {
      return res.status(400).json({
        success: false,
        message: "Course ID and rating are required",
      });
    }

    // Validate rating value
    if (rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: "Rating must be between 1 and 5",
      });
    }

    // Check if course exists
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      });
    }

    // Check if user is enrolled in the course
    if (!course.studentsEnrolled.includes(userId)) {
      return res.status(403).json({
        success: false,
        message: "You can only review courses you are enrolled in",
      });
    }

    // Check if user has already reviewed this course
    const existingReview = await RatingAndReview.findOne({
      user: userId,
      course: courseId,
    });

    if (existingReview) {
      return res.status(400).json({
        success: false,
        message: "You have already reviewed this course",
      });
    }

    // Create rating
    const newRating = await RatingAndReview.create({
      user: userId,
      course: courseId,
      rating,
      review: review || "",
    });

    // Add rating to course
    await Course.findByIdAndUpdate(courseId, {
      $push: { ratingAndReviews: newRating._id },
    });

    // Populate user details
    const populatedRating = await RatingAndReview.findById(newRating._id).populate(
      "user",
      "firstName lastName image"
    );

    return res.status(201).json({
      success: true,
      message: "Rating added successfully",
      rating: populatedRating,
    });
  } catch (error) {
    console.error("Create Rating Error:", error);
    return res.status(500).json({
      success: false,
      message: "Error adding rating",
    });
  }
};

// ==================== GET AVERAGE RATING ====================
const getAverageRating = async (req, res) => {
  try {
    const { courseId } = req.params;

    // Get all ratings for this course
    const ratings = await RatingAndReview.find({ course: courseId });

    if (ratings.length === 0) {
      return res.status(200).json({
        success: true,
        averageRating: 0,
        totalRatings: 0,
      });
    }

    // Calculate average
    const sum = ratings.reduce((acc, curr) => acc + curr.rating, 0);
    const averageRating = (sum / ratings.length).toFixed(1);

    return res.status(200).json({
      success: true,
      averageRating: parseFloat(averageRating),
      totalRatings: ratings.length,
    });
  } catch (error) {
    console.error("Get Average Rating Error:", error);
    return res.status(500).json({
      success: false,
      message: "Error fetching average rating",
    });
  }
};

// ==================== GET COURSE REVIEWS ====================
const getCourseReviews = async (req, res) => {
  try {
    const { courseId } = req.params;

    const reviews = await RatingAndReview.find({ course: courseId })
      .populate("user", "firstName lastName image")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      reviews,
    });
  } catch (error) {
    console.error("Get Course Reviews Error:", error);
    return res.status(500).json({
      success: false,
      message: "Error fetching reviews",
    });
  }
};

// ==================== GET ALL REVIEWS (For Homepage) ====================
const getAllReviews = async (req, res) => {
  try {
    const reviews = await RatingAndReview.find({})
      .populate("user", "firstName lastName image")
      .populate("course", "courseName")
      .sort({ rating: -1 })
      .limit(10);

    return res.status(200).json({
      success: true,
      reviews,
    });
  } catch (error) {
    console.error("Get All Reviews Error:", error);
    return res.status(500).json({
      success: false,
      message: "Error fetching reviews",
    });
  }
};

// ==================== UPDATE RATING ====================
const updateRating = async (req, res) => {
  try {
    const { ratingId, rating, review } = req.body;
    const userId = req.user.id;

    // Find the rating
    const existingRating = await RatingAndReview.findById(ratingId);

    if (!existingRating) {
      return res.status(404).json({
        success: false,
        message: "Rating not found",
      });
    }

    // Check if user owns this rating
    if (existingRating.user.toString() !== userId) {
      return res.status(403).json({
        success: false,
        message: "You can only update your own ratings",
      });
    }

    // Update rating
    if (rating) existingRating.rating = rating;
    if (review !== undefined) existingRating.review = review;
    await existingRating.save();

    const updatedRating = await RatingAndReview.findById(ratingId).populate(
      "user",
      "firstName lastName image"
    );

    return res.status(200).json({
      success: true,
      message: "Rating updated successfully",
      rating: updatedRating,
    });
  } catch (error) {
    console.error("Update Rating Error:", error);
    return res.status(500).json({
      success: false,
      message: "Error updating rating",
    });
  }
};

// ==================== DELETE RATING ====================
const deleteRating = async (req, res) => {
  try {
    const { ratingId } = req.params;
    const userId = req.user.id;

    // Find the rating
    const rating = await RatingAndReview.findById(ratingId);

    if (!rating) {
      return res.status(404).json({
        success: false,
        message: "Rating not found",
      });
    }

    // Check if user owns this rating
    if (rating.user.toString() !== userId) {
      return res.status(403).json({
        success: false,
        message: "You can only delete your own ratings",
      });
    }

    // Remove rating from course
    await Course.findByIdAndUpdate(rating.course, {
      $pull: { ratingAndReviews: ratingId },
    });

    // Delete rating
    await RatingAndReview.findByIdAndDelete(ratingId);

    return res.status(200).json({
      success: true,
      message: "Rating deleted successfully",
    });
  } catch (error) {
    console.error("Delete Rating Error:", error);
    return res.status(500).json({
      success: false,
      message: "Error deleting rating",
    });
  }
};

module.exports = {
  createRating,
  getAverageRating,
  getCourseReviews,
  getAllReviews,
  updateRating,
  deleteRating,
};