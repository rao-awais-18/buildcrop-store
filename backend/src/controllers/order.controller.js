import { Order } from "../models/Order.model.js";
import { Product } from "../models/Product.model.js";
import { Cart } from "../models/Cart.model.js";
import { Coupon } from "../models/Coupon.model.js";
import { calculateCouponDiscount } from "./coupon.controller.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const createOrder = asyncHandler(async (req, res) => {
  const { items, shippingAddress, paymentMethod, transactionId, shippingFee = 0, couponCode = "", notes } = req.body;

  if (!items || !Array.isArray(items) || items.length === 0) {
    throw new ApiError(400, "Order must contain at least one item");
  }
  if (!shippingAddress || !shippingAddress.fullName || !shippingAddress.phone || !shippingAddress.street || !shippingAddress.city) {
    throw new ApiError(400, "Complete shipping address is required");
  }

  let itemsSubtotal = 0;
  const orderItems = [];

  for (const item of items) {
    const product = await Product.findById(item.product);
    if (!product || !product.isActive) {
      throw new ApiError(404, `Product not found: ${item.product}`);
    }
    if (product.stock < item.quantity) {
      throw new ApiError(400, `Insufficient stock for "${product.title}". Available: ${product.stock}`);
    }

    const effectivePrice = product.discountPrice && product.discountPrice > 0 ? product.discountPrice : product.price;
    const subtotal = effectivePrice * item.quantity;
    itemsSubtotal += subtotal;

    orderItems.push({
      product: product._id,
      title: product.title,
      priceAtPurchase: effectivePrice,
      quantity: item.quantity,
      unit: product.unit,
      subtotal,
    });
  }

  let appliedCode = "";
  let discountAmount = 0;
  let couponDoc = null;

  if (couponCode && couponCode.trim()) {
    couponDoc = await Coupon.findOne({ code: couponCode.toUpperCase().trim() });
    if (!couponDoc) throw new ApiError(404, "Invalid promo code");
    discountAmount = calculateCouponDiscount(couponDoc, itemsSubtotal);
    appliedCode = couponDoc.code;
  }

  for (const item of items) {
    await Product.findByIdAndUpdate(item.product, { $inc: { stock: -item.quantity } });
  }

  if (couponDoc) {
    await Coupon.findByIdAndUpdate(couponDoc._id, { $inc: { usedCount: 1 } });
  }

  const grandTotal = Math.max(0, itemsSubtotal - discountAmount + Number(shippingFee));

  const order = await Order.create({
    user: req.user._id,
    items: orderItems,
    shippingAddress,
    paymentMethod: paymentMethod || "COD",
    transactionId: transactionId || "",
    itemsTotal: itemsSubtotal,
    shippingFee: Number(shippingFee),
    couponCode: appliedCode,
    discountAmount,
    grandTotal,
    notes,
  });

  const orderedProductIds = items.map((i) => i.product.toString()); await Cart.findOneAndUpdate({ user: req.user._id }, { $pull: { items: { product: { $in: orderedProductIds } } } });

  return res.status(201).json(new ApiResponse(201, order, "Order placed successfully"));
});

export const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort("-createdAt");
  return res.status(200).json(new ApiResponse(200, orders, "User orders fetched"));
});

export const getAllOrders = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 20 } = req.query;
  const filter = {};
  if (status) filter.orderStatus = status;

  const skip = (Number(page) - 1) * Number(limit);
  const [orders, totalOrders] = await Promise.all([
    Order.find(filter).populate("user", "fullName email phone").sort("-createdAt").skip(skip).limit(Number(limit)),
    Order.countDocuments(filter),
  ]);

  return res.status(200).json(
    new ApiResponse(200, { orders, totalOrders, currentPage: Number(page) }, "All orders fetched")
  );
});

export const updateOrderStatus = asyncHandler(async (req, res) => {
  const { orderStatus, paymentStatus } = req.body;
  const order = await Order.findById(req.params.id);
  if (!order) throw new ApiError(404, "Order not found");

  if (orderStatus === "cancelled" && order.orderStatus !== "cancelled") {
    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.product, { $inc: { stock: item.quantity } });
    }
  }

  if (orderStatus) order.orderStatus = orderStatus;
  if (paymentStatus) order.paymentStatus = paymentStatus;
  await order.save();

  return res.status(200).json(new ApiResponse(200, order, "Order status updated"));
});


