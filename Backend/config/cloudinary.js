// config/cloudinary.js
// Purpose: Configure Cloudinary for file uploads (images & videos)

const cloudinary = require("cloudinary").v2;
require("dotenv").config();

const connectCloudinary = () => {
  try {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
    });
    console.log("✅ Cloudinary Connected Successfully");
  } catch (error) {
    console.error("❌ Cloudinary Connection Failed:", error.message);
  }
};

module.exports = connectCloudinary;