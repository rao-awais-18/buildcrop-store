import { Router } from "express";
import {
  getMyCart,
  addToCart,
  updateCartItemQty,
  removeCartItem,
} from "../controllers/cart.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

// Cart ke saare routes ke liye user ka logged-in hona zaroori hai
router.use(verifyJWT);

router.get("/", getMyCart);
router.post("/add", addToCart);
router.patch("/item/:productId", updateCartItemQty);
router.delete("/item/:productId", removeCartItem);

export default router;
