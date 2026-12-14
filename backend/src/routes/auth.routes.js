import { Router } from "express";
import {
  registerUser,
  verifyEmailOTP,
  loginUser,
  logoutUser,
  getCurrentUser,
  forgotPassword,
  resetPassword,
  updateProfile,
  changePassword,
  getWishlist,
  toggleWishlist,
  getAllUsersAdmin,
  updateUserRoleAdmin,
  toggleUserActiveAdmin,
} from "../controllers/auth.controller.js";
import { verifyJWT, authorizeRoles } from "../middlewares/auth.middleware.js";

const router = Router();

router.post("/register", registerUser);
router.post("/verify-otp", verifyEmailOTP);
router.post("/login", loginUser);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);

router.post("/logout", verifyJWT, logoutUser);
router.get("/me", verifyJWT, getCurrentUser);
router.patch("/profile", verifyJWT, updateProfile);
router.patch("/change-password", verifyJWT, changePassword);

// Customer Wishlist
router.get("/wishlist", verifyJWT, getWishlist);
router.post("/wishlist/:productId", verifyJWT, toggleWishlist);

// Admin User Management
router.get("/admin/users", verifyJWT, authorizeRoles("admin"), getAllUsersAdmin);
router.patch("/admin/users/:id/role", verifyJWT, authorizeRoles("admin"), updateUserRoleAdmin);
router.patch("/admin/users/:id/toggle-active", verifyJWT, authorizeRoles("admin"), toggleUserActiveAdmin);

export default router;
