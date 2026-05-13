// utils/fileUploader.js
// Purpose: Upload files (images/videos) to Cloudinary

const cloudinary = require("cloudinary").v2;

// Upload file to Cloudinary
const uploadToCloudinary = async (file, folder, quality) => {
  try {
    const options = {
      folder: folder, // Folder name in Cloudinary
      resource_type: "auto", // Automatically detect file type
    };

    // Add quality parameter for compression (optional)
    if (quality) {
      options.quality = quality;
    }

    // Upload the file
    const result = await cloudinary.uploader.upload(file.tempFilePath, options);
    return result;
  } catch (error) {
    console.error("Cloudinary Upload Error:", error);
    throw error;
  }
};

// Delete file from Cloudinary
const deleteFromCloudinary = async (publicId) => {
  try {
    const result = await cloudinary.uploader.destroy(publicId);
    return result;
  } catch (error) {
    console.error("Cloudinary Delete Error:", error);
    throw error;
  }
};

module.exports = { uploadToCloudinary, deleteFromCloudinary };