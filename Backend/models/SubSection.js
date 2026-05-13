// models/SubSection.js
// Purpose: Store individual lectures/videos within a section

const mongoose = require("mongoose");

const subSectionSchema = new mongoose.Schema({
  // Lecture/Video title
  title: {
    type: String,
    required: true,
    trim: true,
  },
  // Video duration in seconds
  timeDuration: {
    type: String,
  },
  // Description of this lecture
  description: {
    type: String,
    trim: true,
  },
  // Video URL (stored in Cloudinary)
  videoUrl: {
    type: String,
    required: true,
  },
});

module.exports = mongoose.model("SubSection", subSectionSchema);