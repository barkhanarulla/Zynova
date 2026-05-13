// controllers/categoryController.js
// Purpose: Handle course category operations

const Category = require("../models/Category");

// ==================== CREATE CATEGORY (Admin only) ====================
const createCategory = async (req, res) => {
  try {
    const { name, description } = req.body;

    // Validate
    if (!name) {
      return res.status(400).json({
        success: false,
        message: "Category name is required",
      });
    }

    // Check if category already exists
    const existingCategory = await Category.findOne({ name });
    if (existingCategory) {
      return res.status(400).json({
        success: false,
        message: "Category already exists",
      });
    }

    // Create category
    const category = await Category.create({ name, description });

    return res.status(201).json({
      success: true,
      message: "Category created successfully",
      category,
    });
  } catch (error) {
    console.error("Create Category Error:", error);
    return res.status(500).json({
      success: false,
      message: "Error creating category",
    });
  }
};

// ==================== GET ALL CATEGORIES ====================
const getAllCategories = async (req, res) => {
  try {
    const categories = await Category.find({}).select("name description");

    return res.status(200).json({
      success: true,
      categories,
    });
  } catch (error) {
    console.error("Get All Categories Error:", error);
    return res.status(500).json({
      success: false,
      message: "Error fetching categories",
    });
  }
};

// ==================== GET CATEGORY PAGE DETAILS ====================
const getCategoryPageDetails = async (req, res) => {
  try {
    const { categoryId } = req.params;

    // Get courses in this category
    const category = await Category.findById(categoryId).populate({
      path: "courses",
      match: { status: "Published", isApproved: true },
      populate: [
        { path: "instructor", select: "firstName lastName" },
        { path: "ratingAndReviews" },
      ],
    });

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    // Get courses from other categories
    const otherCategories = await Category.find({
      _id: { $ne: categoryId },
    }).populate({
      path: "courses",
      match: { status: "Published", isApproved: true },
      populate: { path: "instructor", select: "firstName lastName" },
      options: { limit: 5 },
    });

    return res.status(200).json({
      success: true,
      category,
      otherCategories,
    });
  } catch (error) {
    console.error("Get Category Page Details Error:", error);
    return res.status(500).json({
      success: false,
      message: "Error fetching category details",
    });
  }
};

module.exports = {
  createCategory,
  getAllCategories,
  getCategoryPageDetails,
};