import { Router } from "express";
import {
  validateCoupon,
  getAllCouponsAdmin,
  createCoupon,
  toggleCouponStatus,
  deleteCoupon,
} from "../controllers/coupon.controller.js";
import { verifyJWT, authorizeRoles } from "../middlewares/auth.middleware.js";

const router = Router();

router.post("/validate", verifyJWT, validateCoupon);
router.get("/admin/all", verifyJWT, authorizeRoles("admin"), getAllCouponsAdmin);
router.post("/admin", verifyJWT, authorizeRoles("admin"), createCoupon);
router.patch("/admin/:id/toggle", verifyJWT, authorizeRoles("admin"), toggleCouponStatus);
router.delete("/admin/:id", verifyJWT, authorizeRoles("admin"), deleteCoupon);

export default router;

