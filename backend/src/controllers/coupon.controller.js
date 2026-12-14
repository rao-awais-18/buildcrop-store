import { Coupon } from "../models/Coupon.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const calculateCouponDiscount = (coupon, itemsSubtotal) => {
  if (!coupon || !coupon.isActive) throw new ApiError(400, "Invalid or inactive promo code");
  if (new Date(coupon.expiresAt) < new Date()) throw new ApiError(400, "This promo code has expired");
  if (coupon.usageLimit > 0 && coupon.usedCount >= coupon.usageLimit) {
    throw new ApiError(400, "Promo code usage limit reached");
  }
  if (itemsSubtotal < coupon.minOrderAmount) {
    throw new ApiError(400, `Minimum order of ${coupon.minOrderAmount} required for this code`);
  }

  let discount = 0;
  if (coupon.discountType === "percentage") {
    discount = Math.round((itemsSubtotal * coupon.discountValue) / 100);
    if (coupon.maxDiscountAmount > 0 && discount > coupon.maxDiscountAmount) {
      discount = coupon.maxDiscountAmount;
    }
  } else {
    discount = coupon.discountValue;
  }

  return Math.min(discount, itemsSubtotal);
};

export const validateCoupon = asyncHandler(async (req, res) => {
  const { code, itemsSubtotal } = req.body;
  if (!code) throw new ApiError(400, "Please enter a promo code");

  const coupon = await Coupon.findOne({ code: code.toUpperCase().trim() });
  if (!coupon) throw new ApiError(404, "Promo code not found");

  const discountAmount = calculateCouponDiscount(coupon, Number(itemsSubtotal || 0));

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        code: coupon.code,
        discountType: coupon.discountType,
        discountValue: coupon.discountValue,
        discountAmount,
      },
      `Promo code ${coupon.code} applied!`
    )
  );
});

export const getAllCouponsAdmin = asyncHandler(async (req, res) => {
  const coupons = await Coupon.find().sort("-createdAt");
  return res.status(200).json(new ApiResponse(200, coupons, "Coupons fetched"));
});

export const createCoupon = asyncHandler(async (req, res) => {
  const { code, discountType, discountValue, minOrderAmount, maxDiscountAmount, expiresAt, usageLimit } = req.body;
  if (!code || !discountType || !discountValue || !expiresAt) {
    throw new ApiError(400, "Code, discount type, value, and expiry date are required");
  }

  const coupon = await Coupon.create({
    code: code.toUpperCase().trim(),
    discountType,
    discountValue: Number(discountValue),
    minOrderAmount: Number(minOrderAmount || 0),
    maxDiscountAmount: Number(maxDiscountAmount || 0),
    expiresAt,
    usageLimit: Number(usageLimit || 100),
  });

  return res.status(201).json(new ApiResponse(201, coupon, "Coupon created successfully"));
});

export const toggleCouponStatus = asyncHandler(async (req, res) => {
  const coupon = await Coupon.findById(req.params.id);
  if (!coupon) throw new ApiError(404, "Coupon not found");
  coupon.isActive = !coupon.isActive;
  await coupon.save();
  return res.status(200).json(new ApiResponse(200, coupon, "Coupon status updated"));
});

export const deleteCoupon = asyncHandler(async (req, res) => {
  await Coupon.findByIdAndDelete(req.params.id);
  return res.status(200).json(new ApiResponse(200, {}, "Coupon deleted"));
});
