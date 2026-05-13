// models/Category.js
// Purpose: Store course categories (e.g., Web Development, Data Science)

const mongoose = require("mongoose");

const categorySchema = new mongoose.Schema({
  // Category name
  name: {
    type: String,
    required: true,
    unique: true,
    trim: true,
  },
  // Category description
  description: {
    type: String,
    trim: true,
  },
  // Courses under this category
  courses: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
    },
  ],
});

module.exports = mongoose.model("Category", categorySchema);