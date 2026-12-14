import { Product } from "../models/product.model.js";
import { Order } from "../models/order.model.js";
import { Cart } from "../models/cart.model.js";
import { ApiError } from "../utils/ApiError.js";

/**
 * Industry-Standard Atomic Order Creation Service:
 * 1. Fresh DB prices fetch karta hai (frontend price manipulation se bachao).
 * 2. Atomic $inc + $gte query se stock deduct karta hai (Overselling se bachao).
 * 3. Agar koi item out-of-stock nikle to pehle deduct kiye gaye items ka stock rollback karta hai.
 */
export const placeOrderService = async ({
  userId,
  items,
  shippingAddress,
  paymentMethod = "COD",
  transactionId = "",
  shippingFee = 0,
  notes = "",
  clearUserCart = true,
}) => {
  if (!items || items.length === 0) {
    throw new ApiError(400, "Order items cannot be empty.");
  }

  const processedItems = [];
  const deductedStockTracker = []; // Rollback ke liye track rakhega
  let itemsTotal = 0;

  try {
    for (const item of items) {
      const qty = Number(item.quantity);
      if (!qty || qty < 1) {
        throw new ApiError(400, "Invalid item quantity.");
      }

      // Atomic Check & Deduct: Sirf tabhi stock kam hoga jab stock >= qty aur isActive: true ho
      const updatedProduct = await Product.findOneAndUpdate(
        {
          _id: item.product,
          isActive: true,
          stock: { $gte: qty },
        },
        {
          $inc: { stock: -qty },
        },
        { new: true }
      );

      if (!updatedProduct) {
        const existingProd = await Product.findById(item.product);
        const prodName = existingProd ? existingProd.title : "Selected product";
        throw new ApiError(
          400,
          `Insufficient stock or unavailable: ${prodName}`
        );
      }

      // Rollback list mein record karein
      deductedStockTracker.push({ productId: updatedProduct._id, qty });

      // Effective price (Discount price agar maujood ho to wo, warna regular price)
      const effectivePrice =
        updatedProduct.discountPrice !== null &&
        updatedProduct.discountPrice > 0
          ? updatedProduct.discountPrice
          : updatedProduct.price;

      const subtotal = effectivePrice * qty;
      itemsTotal += subtotal;

      processedItems.push({
        product: updatedProduct._id,
        title: updatedProduct.title,
        unit: updatedProduct.unit,
        priceAtPurchase: effectivePrice,
        quantity: qty,
        subtotal,
      });
    }

    // [CUSTOMIZE-ZONE]: Shipping fee calculation rule (e.g., Rs. 5000 se upar free delivery)
    const finalShippingFee = Number(shippingFee) || 0;
    const grandTotal = itemsTotal + finalShippingFee;

    const order = await Order.create({
      user: userId,
      items: processedItems,
      shippingAddress,
      paymentMethod,
      transactionId,
      itemsTotal,
      shippingFee: finalShippingFee,
      grandTotal,
    });

    // Order kamyab hone par user ki cart khali kar dein
    if (clearUserCart) {
      await Cart.findOneAndUpdate({ user: userId }, { $set: { items: [] } });
    }

    return order;
  } catch (error) {
    // ROLLBACK MECHANISM: Agar 3rd item out-of-stock ho gaya, to 1st aur 2nd item ka stock wapas add karein!
    for (const entry of deductedStockTracker) {
      await Product.findByIdAndUpdate(entry.productId, {
        $inc: { stock: entry.qty },
      });
    }
    throw error;
  }
};

// Order Cancel hone par stock wapas restore karne ki service
export const restoreOrderStockService = async (order) => {
  for (const item of order.items) {
    await Product.findByIdAndUpdate(item.product, {
      $inc: { stock: item.quantity },
    });
  }
};
