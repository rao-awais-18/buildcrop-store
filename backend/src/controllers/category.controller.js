import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { Category } from "../models/category.model.js";

// 1. CREATE CATEGORY (Admin Only)
export const createCategory = asyncHandler(async (req, res) => {
  const { name, description, image, parentCategory } = req.body;

  if (!name) {
    throw new ApiError(400, "Category name is required.");
  }

  const existing = await Category.findOne({ name: { $regex: new RegExp(`^${name}$`, "i") } });
  if (existing) {
    throw new ApiError(409, "Category with this name already exists.");
  }

  const category = await Category.create({
    name,
    description,
    image,
    parentCategory: parentCategory || null,
  });

  return res
    .status(201)
    .json(new ApiResponse(201, category, "Category created successfully"));
});

// 2. GET ALL CATEGORIES (Public)
export const getAllCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find({ isActive: true })
    .populate("parentCategory", "name slug")
    .sort({ name: 1 });

  return res
    .status(200)
    .json(new ApiResponse(200, categories, "Categories fetched successfully"));
});

// 3. UPDATE CATEGORY (Admin Only)
export const updateCategory = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { name, description, image, parentCategory, isActive } = req.body;

  const category = await Category.findById(id);
  if (!category) {
    throw new ApiError(404, "Category not found.");
  }

  if (name) category.name = name;
  if (description !== undefined) category.description = description;
  if (image !== undefined) category.image = image;
  if (parentCategory !== undefined) category.parentCategory = parentCategory;
  if (isActive !== undefined) category.isActive = isActive;

  await category.save(); // .save() use kiya taake pre-save slug hook chale

  return res
    .status(200)
    .json(new ApiResponse(200, category, "Category updated successfully"));
});

// 4. DELETE CATEGORY (Admin Only)
export const deleteCategory = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const category = await Category.findByIdAndDelete(id);

  if (!category) {
    throw new ApiError(404, "Category not found.");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Category deleted successfully"));
});
