// models/Profile.js
// Purpose: Store additional user profile information

const mongoose = require("mongoose");

const profileSchema = new mongoose.Schema({
  // Gender of user
  gender: {
    type: String,
    enum: ["Male", "Female", "Other", "Prefer not to say"],
  },
  // Date of birth
  dateOfBirth: {
    type: Date,
  },
  // Short bio/about
  about: {
    type: String,
    trim: true,
    maxLength: 500,
  },
  // Contact number
  contactNumber: {
    type: String,
    trim: true,
  },
});

module.exports = mongoose.model("Profile", profileSchema);