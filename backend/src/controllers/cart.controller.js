import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { Cart } from "../models/cart.model.js";
import { Product } from "../models/product.model.js";

// 1. GET MY CART
export const getMyCart = asyncHandler(async (req, res) => {
  let cart = await Cart.findOne({ user: req.user._id }).populate(
    "items.product",
    "title price discountPrice stock unit images slug isActive"
  );

  if (!cart) {
    cart = await Cart.create({ user: req.user._id, items: [] });
  }

  return res
    .status(200)
    .json(new ApiResponse(200, cart, "Cart fetched successfully"));
});

// 2. ADD OR UPDATE ITEM IN CART
export const addToCart = asyncHandler(async (req, res) => {
  const { productId, quantity = 1 } = req.body;
  const qty = Number(quantity);

  if (!productId || qty < 1) {
    throw new ApiError(400, "Valid productId and quantity (>= 1) are required.");
  }

  const product = await Product.findOne({ _id: productId, isActive: true });
  if (!product) {
    throw new ApiError(404, "Product not found.");
  }

  if (product.stock < qty) {
    throw new ApiError(400, `Only ${product.stock} ${product.unit}(s) available in stock.`);
  }

  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    cart = new Cart({ user: req.user._id, items: [] });
  }

  const existingIndex = cart.items.findIndex(
    (item) => item.product.toString() === productId
  );

  if (existingIndex > -1) {
    const newQty = cart.items[existingIndex].quantity + qty;
    if (newQty > product.stock) {
      throw new ApiError(400, `Cannot add more. Max available stock is ${product.stock}.`);
    }
    cart.items[existingIndex].quantity = newQty;
  } else {
    cart.items.push({ product: productId, quantity: qty });
  }

  await cart.save();
  await cart.populate(
    "items.product",
    "title price discountPrice stock unit images slug isActive"
  );

  return res
    .status(200)
    .json(new ApiResponse(200, cart, "Item added to cart"));
});

// 3. SET EXACT ITEM QUANTITY IN CART (e.g., + / - buttons in UI)
export const updateCartItemQty = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const { quantity } = req.body;
  const qty = Number(quantity);

  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) throw new ApiError(404, "Cart not found.");

  if (qty <= 0) {
    cart.items = cart.items.filter((i) => i.product.toString() !== productId);
  } else {
    const product = await Product.findById(productId);
    if (!product || product.stock < qty) {
      throw new ApiError(400, "Requested quantity exceeds available stock.");
    }
    const item = cart.items.find((i) => i.product.toString() === productId);
    if (!item) throw new ApiError(404, "Item not in cart.");
    item.quantity = qty;
  }

  await cart.save();
  await cart.populate(
    "items.product",
    "title price discountPrice stock unit images slug isActive"
  );

  return res
    .status(200)
    .json(new ApiResponse(200, cart, "Cart updated successfully"));
});

// 4. REMOVE SINGLE ITEM OR CLEAR CART
export const removeCartItem = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const cart = await Cart.findOneAndUpdate(
    { user: req.user._id },
    { $pull: { items: { product: productId } } },
    { new: true }
  ).populate("items.product", "title price discountPrice stock unit images slug");

  return res
    .status(200)
    .json(new ApiResponse(200, cart, "Item removed from cart"));
});
