// models/Section.js
// Purpose: Store course sections (e.g., "Introduction", "Advanced Topics")

const mongoose = require("mongoose");

const sectionSchema = new mongoose.Schema({
  // Section title
  sectionName: {
    type: String,
    required: true,
    trim: true,
  },
  // Subsections (lectures/videos) in this section
  subSection: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "SubSection",
    },
  ],
});

module.exports = mongoose.model("Section", sectionSchema);