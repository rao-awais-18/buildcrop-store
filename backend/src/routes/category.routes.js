import { Router } from "express";
import { createCategory, getAllCategories, deleteCategory } from "../controllers/category.controller.js";
import { verifyJWT, authorizeRoles } from "../middlewares/auth.middleware.js";
import { cacheResponse, invalidateCache } from "../middlewares/cache.middleware.js";

const router = Router();

const clearCategoryCache = async (_req, _res, next) => {
  await invalidateCache("categories");
  await invalidateCache("products");
  next();
};

router.get("/", cacheResponse("categories", 600), getAllCategories);
router.post("/", verifyJWT, authorizeRoles("admin", "staff"), clearCategoryCache, createCategory);
router.delete("/:id", verifyJWT, authorizeRoles("admin"), clearCategoryCache, deleteCategory);

export default router;
