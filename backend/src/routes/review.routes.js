import { Router } from "express";
import {
  getProductReviews,
  upsertReview,
  getAllReviewsAdmin,
  toggleReviewApproval,
  deleteReview,
} from "../controllers/review.controller.js";
import { verifyJWT, authorizeRoles } from "../middlewares/auth.middleware.js";

const router = Router();

router.get("/product/:productId", getProductReviews);
router.post("/product/:productId", verifyJWT, upsertReview);
router.get("/admin/all", verifyJWT, authorizeRoles("admin", "staff"), getAllReviewsAdmin);
router.patch("/admin/:id/toggle", verifyJWT, authorizeRoles("admin", "staff"), toggleReviewApproval);
router.delete("/admin/:id", verifyJWT, authorizeRoles("admin", "staff"), deleteReview);

export default router;
