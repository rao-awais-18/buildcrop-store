import { Router } from "express";
import {
  createOrder,
  getMyOrders,
  getAllOrders,
  updateOrderStatus,
} from "../controllers/order.controller.js";
import { verifyJWT, authorizeRoles } from "../middlewares/auth.middleware.js";

const router = Router();

router.use(verifyJWT);

// Customer Routes
router.post("/", createOrder);
router.get("/my-orders", getMyOrders);

// Admin & Staff Routes
router.get("/", authorizeRoles("admin", "staff"), getAllOrders);
router.patch("/:id/status", authorizeRoles("admin", "staff"), updateOrderStatus);

export default router;
