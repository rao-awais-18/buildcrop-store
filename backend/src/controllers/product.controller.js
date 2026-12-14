import mongoose from "mongoose";
import { Product } from "../models/product.model.js";
import { Category } from "../models/category.model.js";

const makeSlug = (text) =>
  String(text || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") +
  "-" +
  Math.floor(100 + Math.random() * 900);

export const getAllProducts = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 16));
    const skip = (page - 1) * limit;

    const filter = { isActive: { $ne: false } };
    if (req.query.category) filter.category = req.query.category;
    if (req.query.search) {
      const rx = new RegExp(req.query.search.trim(), "i");
      filter.$or = [{ title: rx }, { description: rx }, { sku: rx }];
    }

    let sortObj = { createdAt: -1 };
    if (req.query.sort === "price_asc") sortObj = { price: 1 };
    else if (req.query.sort === "price_desc") sortObj = { price: -1 };
    else if (req.query.sort === "rating") sortObj = { rating: -1, createdAt: -1 };

    const [products, total] = await Promise.all([
      Product.find(filter)
        .populate("category", "name slug")
        .sort(sortObj)
        .skip(skip)
        .limit(limit)
        .lean(),
      Product.countDocuments(filter),
    ]);

    const payload = {
      products,
      pagination: {
        total,
        page,
        limit,
        pages: Math.max(1, Math.ceil(total / limit)),
      },
    };

    return res.status(200).json({
      statusCode: 200,
      data: payload,
      products,
      pagination: payload.pagination,
      message: "Products fetched successfully",
      success: true,
    });
  } catch (err) {
    return res.status(500).json({ statusCode: 500, message: err.message, success: false });
  }
};

export const getSingleProduct = async (req, res) => {
  try {
    const param = decodeURIComponent(req.params.slug || req.params.id || "").trim();
    const conditions = [{ slug: param }];
    if (mongoose.isValidObjectId(param)) {
      conditions.push({ _id: param });
    }

    const product = await Product.findOne({ $or: conditions })
      .populate("category", "name slug")
      .lean();

    if (!product) {
      return res.status(404).json({ statusCode: 404, message: "Product not found", success: false });
    }

    return res.status(200).json({
      statusCode: 200,
      data: product,
      product,
      ...product,
      message: "Product fetched",
      success: true,
    });
  } catch (err) {
    return res.status(500).json({ statusCode: 500, message: err.message, success: false });
  }
};

export const createProduct = async (req, res) => {
  try {
    const { title, slug, sku, description, price, discountPrice, stock, unit, category, images, specifications } = req.body;
    const product = await Product.create({
      title,
      slug: slug || makeSlug(title),
      sku: sku || "BC-" + Date.now().toString().slice(-5),
      description,
      price: Number(price),
      discountPrice: discountPrice ? Number(discountPrice) : null,
      stock: Number(stock ?? 0),
      unit: unit || "piece",
      category,
      images: Array.isArray(images) && images.length ? images : [],
      specifications: specifications || {},
      isActive: true,
    });
    return res.status(201).json({ statusCode: 201, data: product, success: true });
  } catch (err) {
    return res.status(400).json({ statusCode: 400, message: err.message, success: false });
  }
};

export const updateProduct = async (req, res) => {
  try {
    const updated = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true }).lean();
    if (!updated) return res.status(404).json({ statusCode: 404, message: "Product not found", success: false });
    return res.status(200).json({ statusCode: 200, data: updated, success: true });
  } catch (err) {
    return res.status(400).json({ statusCode: 400, message: err.message, success: false });
  }
};

export const deleteProduct = async (req, res) => {
  try {
    const deleted = await Product.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ statusCode: 404, message: "Product not found", success: false });
    return res.status(200).json({ statusCode: 200, message: "Product deleted", success: true });
  } catch (err) {
    return res.status(400).json({ statusCode: 400, message: err.message, success: false });
  }
};