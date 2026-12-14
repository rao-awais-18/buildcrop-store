import { Review } from "../models/Review.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const getProductReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find({ product: req.params.productId, isApproved: true })
    .populate("user", "fullName avatar")
    .sort("-createdAt");

  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : "0.0";

  return res.status(200).json(new ApiResponse(200, { reviews, avgRating, total: reviews.length }, "Reviews fetched"));
});

export const upsertReview = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const { rating, comment } = req.body;

  if (!rating || !comment) throw new ApiError(400, "Rating and comment are required");

  const review = await Review.findOneAndUpdate(
    { product: productId, user: req.user._id },
    { rating: Number(rating), comment, isApproved: true },
    { new: true, upsert: true, runValidators: true }
  ).populate("user", "fullName avatar");

  return res.status(201).json(new ApiResponse(201, review, "Review submitted successfully"));
});

export const getAllReviewsAdmin = asyncHandler(async (req, res) => {
  const reviews = await Review.find()
    .populate("user", "fullName email")
    .populate("product", "title slug")
    .sort("-createdAt");
  return res.status(200).json(new ApiResponse(200, reviews, "All reviews fetched"));
});

export const toggleReviewApproval = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) throw new ApiError(404, "Review not found");
  review.isApproved = !review.isApproved;
  await review.save();
  return res.status(200).json(new ApiResponse(200, review, "Review visibility updated"));
});

export const deleteReview = asyncHandler(async (req, res) => {
  await Review.findByIdAndDelete(req.params.id);
  return res.status(200).json(new ApiResponse(200, {}, "Review deleted"));
});
