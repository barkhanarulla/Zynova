// models/CourseProgress.js
// Purpose: Track student's progress in a course

const mongoose = require("mongoose");

const courseProgressSchema = new mongoose.Schema({
  // Which course this progress belongs to
  courseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Course",
    required: true,
  },
  // Which user (student) this progress belongs to
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  // Array of completed subsection (lecture) IDs
  completedVideos: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "SubSection",
    },
  ],
});

// FIX #10: Add index on userId so getAllProgress queries don't full-scan.
// Without this, any query filtering by userId does a O(n) collection scan.
// Compound index on (userId, courseId) also supports the common "fetch one
// user's progress for a specific course" lookup.
courseProgressSchema.index({ userId: 1 });
courseProgressSchema.index({ userId: 1, courseId: 1 });

module.exports = mongoose.model("CourseProgress", courseProgressSchema);
