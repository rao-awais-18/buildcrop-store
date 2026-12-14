import { Router } from "express";
import {
  createProduct,
  getAllProducts,
  getSingleProduct,
  updateProduct,
  deleteProduct,
} from "../controllers/product.controller.js";
import { verifyJWT, authorizeRoles } from "../middlewares/auth.middleware.js";
import { cacheResponse, invalidateCache } from "../middlewares/cache.middleware.js";

const router = Router();

const clearProductCache = (_req, res, next) => {
  res.on("finish", () => {
    if (res.statusCode >= 200 && res.statusCode < 300) {
      invalidateCache("products");
    }
  });
  next();
};

router.get("/", cacheResponse("products", 300), getAllProducts);
router.get("/:slug", cacheResponse("products", 300), getSingleProduct);

router.post("/", verifyJWT, authorizeRoles("admin", "staff"), clearProductCache, createProduct);
router.patch("/:id", verifyJWT, authorizeRoles("admin", "staff"), clearProductCache, updateProduct);
router.delete("/:id", verifyJWT, authorizeRoles("admin"), clearProductCache, deleteProduct);

export default router;